/**
 * ===================================
 * BATCH GENERATION SERVICE
 * ===================================
 * Generate images across multiple providers for comparison
 */

import { logger } from '../utils/logger';
import { providerRegistry, GenerationParams } from './providerAdapter.service';
import { queueOrchestrator } from './queueOrchestrator.service';
import { PrismaClient, BatchStatus, JobStatus } from '@prisma/client';

const prisma = new PrismaClient();

// ============================================
// TYPES
// ============================================

export interface BatchVariation {
  provider: 'flux' | 'midjourney' | 'gemini' | 'kling';
  aspectRatio?: string;
  quality?: 'standard' | 'hd' | 'ultra';
  seed?: number;
  width?: number;
  height?: number;
}

export interface BatchGenerationRequest {
  userId: string;
  prompt: string;
  negativePrompt?: string;
  variations: BatchVariation[];
  webhookUrl?: string;
}

export interface BatchGenerationResult {
  batchId: string;
  totalJobs: number;
  jobs: Array<{
    jobId: string;
    provider: string;
    status: 'queued' | 'processing' | 'completed' | 'failed';
  }>;
  estimatedCost: number;
  estimatedTime: number; // in seconds
}

export interface BatchJobResult {
  jobId: string;
  provider: string;
  status: 'completed' | 'failed';
  imageUrl?: string;
  error?: string;
  width?: number;
  height?: number;
  seed?: number;
  generationTime?: number; // in seconds
  cost?: number;
}

export interface BatchComparisonData {
  batchId: string;
  prompt: string;
  negativePrompt?: string;
  results: BatchJobResult[];
  completedAt?: Date;
  totalCost: number;
  totalTime: number;
}

// ============================================
// BATCH GENERATION SERVICE
// ============================================

export class BatchGenerationService {
  /**
   * Submit batch generation request
   */
  async submitBatch(request: BatchGenerationRequest): Promise<BatchGenerationResult> {
    const { userId, prompt, negativePrompt, variations } = request;

    // Validate variations
    if (!variations || variations.length === 0) {
      throw new Error('At least one variation required');
    }

    if (variations.length > 10) {
      throw new Error('Maximum 10 variations allowed');
    }

    // Create batch record
    const batch = await prisma.batch.create({
      data: {
        userId,
        prompt,
        negativePrompt,
        totalJobs: variations.length,
        status: BatchStatus.QUEUED,
      },
    });

    const jobs: Array<{
      jobId: string;
      provider: string;
      status: 'queued' | 'processing' | 'completed' | 'failed';
    }> = [];

    let totalEstimatedCost = 0;
    const estimatedTimePerJob = 30; // seconds

    // Submit each variation as a job
    for (const variation of variations) {
      const provider = providerRegistry.get(variation.provider);

      if (!provider) {
        logger.warn(`Provider ${variation.provider} not found, skipping`);
        continue;
      }

      // Calculate aspect ratio to dimensions
      const dimensions = this.calculateDimensions(
        variation.aspectRatio,
        variation.width,
        variation.height
      );

      const params: GenerationParams = {
        prompt,
        negativePrompt,
        width: dimensions.width,
        height: dimensions.height,
        aspectRatio: variation.aspectRatio,
        quality: variation.quality || 'standard',
        seed: variation.seed,
        steps: 50,
        guidanceScale: 7.5,
      };

      // Estimate cost
      const cost = provider.estimateCost(params);
      totalEstimatedCost += cost;

      // Create job in database
      const job = await prisma.job.create({
        data: {
          userId,
          type: 'IMAGE_GENERATION',
          prompt,
          model: variation.provider,
          inputData: params as any,
          status: JobStatus.PENDING,
        },
      });

      // Add to image generation queue
      await queueOrchestrator.addJob(
        'image-generation',
        'generate-image',
        {
          jobId: job.id,
          userId,
          provider: variation.provider,
          params,
        },
        {
          priority: 3, // Lower priority for batch jobs
          clientRequestId: job.id,
        }
      );

      jobs.push({
        jobId: job.id,
        provider: variation.provider,
        status: 'queued',
      });

      logger.info(`Batch job queued: ${job.id} (Provider: ${variation.provider})`);
    }

    // Update batch with estimated cost
    await prisma.batch.update({
      where: { id: batch.id },
      data: {
        totalCost: totalEstimatedCost,
      },
    });

    return {
      batchId: batch.id,
      totalJobs: jobs.length,
      jobs,
      estimatedCost: totalEstimatedCost,
      estimatedTime: jobs.length * estimatedTimePerJob,
    };
  }

  /**
   * Get batch status and results
   */
  async getBatchStatus(batchId: string, userId: string): Promise<BatchComparisonData> {
    const batch = await prisma.batch.findUnique({
      where: { id: batchId, userId },
    });

    if (!batch) {
      throw new Error('Batch not found');
    }

    // Parse results from batch
    const results: BatchJobResult[] = (batch.results as any[]) || [];

    const totalCost = batch.totalCost || 0;
    const totalTime = batch.totalTime || 0;

    return {
      batchId: batch.id,
      prompt: batch.prompt,
      negativePrompt: batch.negativePrompt || undefined,
      results,
      completedAt: batch.status === BatchStatus.COMPLETED ? batch.updatedAt : undefined,
      totalCost,
      totalTime,
    };
  }

  /**
   * Cancel batch
   */
  async cancelBatch(batchId: string, userId: string): Promise<void> {
    const batch = await prisma.batch.findUnique({
      where: { id: batchId, userId },
    });

    if (!batch) {
      throw new Error('Batch not found');
    }

    await prisma.batch.update({
      where: { id: batchId },
      data: { status: BatchStatus.FAILED },
    });

    logger.info(`Batch cancelled: ${batchId}`);
  }

  /**
   * List user batches
   */
  async listBatches(userId: string, params: { limit?: number; offset?: number }) {
    const { limit = 20, offset = 0 } = params;

    const [batches, total] = await Promise.all([
      prisma.batch.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.batch.count({ where: { userId } }),
    ]);

    return {
      batches: batches.map(b => ({
        id: b.id,
        prompt: b.prompt,
        totalJobs: b.totalJobs,
        completedJobs: b.completedJobs || 0,
        status: b.status,
        createdAt: b.createdAt,
        completedAt: b.status === BatchStatus.COMPLETED ? b.updatedAt : null,
      })),
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  /**
   * Calculate dimensions from aspect ratio
   */
  private calculateDimensions(
    aspectRatio?: string,
    width?: number,
    height?: number
  ): { width: number; height: number } {
    // If explicit dimensions provided, use them
    if (width && height) {
      return { width, height };
    }

    // Calculate from aspect ratio
    const ratios: Record<string, { width: number; height: number }> = {
      '1:1': { width: 1024, height: 1024 },
      '16:9': { width: 1344, height: 768 },
      '9:16': { width: 768, height: 1344 },
      '4:3': { width: 1152, height: 896 },
      '3:4': { width: 896, height: 1152 },
      '21:9': { width: 1536, height: 640 },
    };

    if (aspectRatio && ratios[aspectRatio]) {
      return ratios[aspectRatio];
    }

    // Default
    return { width: 1024, height: 1024 };
  }
}

// Export singleton
export const batchGenerationService = new BatchGenerationService();
