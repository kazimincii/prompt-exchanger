/**
 * Image Generation Worker
 * 
 * Processes image generation jobs from the queue.
 * Implements retry logic with exponential backoff.
 * 
 * @module workers/imageGeneration
 */

import { Worker, Job } from 'bullmq';
import { PrismaClient } from '@prisma/client';
import { imageWorkerConfig, getWorkerOptions } from './config';
import { logger } from '../utils/logger';
import { ImageJobData } from '../services/queue.service';
import { queueJobs, queueJobDuration, imageGenerationsTotal, imageGenerationDuration } from '../monitoring/metrics';

const prisma = new PrismaClient();

// ============================================
// TYPES
// ============================================

interface ImageGenerationResult {
  imageUrl: string;
  thumbnailUrl?: string;
  width: number;
  height: number;
  seed: number;
  provider: string;
  model: string;
  generationTime: number;
}

// ============================================
// WORKER PROCESSOR
// ============================================

/**
 * Processes an image generation job.
 */
async function processImageJob(job: Job<ImageJobData>): Promise<ImageGenerationResult> {
  const { userId, provider, requestId } = job.data;
  const startTime = Date.now();

  logger.info('Processing image generation job', {
    jobId: job.id,
    userId,
    provider,
    requestId,
    attempt: job.attemptsMade + 1
  });

  try {
    // Update job progress
    await job.updateProgress(10);

    // TODO: Call actual provider API based on job.data.provider
    // This is a placeholder for the actual implementation
    const result = await generateImage(job.data);

    await job.updateProgress(90);

    // Store result in database
    await storeImageResult(job.id!, userId, result, job.data);

    await job.updateProgress(100);

    const generationTime = Date.now() - startTime;
    
    logger.info('Image generation completed', {
      jobId: job.id,
      userId,
      generationTime,
      provider
    });

    return {
      ...result,
      generationTime
    };

  } catch (error) {
    logger.error('Image generation failed', {
      jobId: job.id,
      userId,
      error: error instanceof Error ? error.message : 'Unknown error',
      attempt: job.attemptsMade + 1,
      maxAttempts: imageWorkerConfig.maxRetries
    });

    throw error;
  }
}


// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Generates an image using the specified provider.
 * This is a placeholder - actual implementation would call provider APIs.
 */
async function generateImage(data: ImageJobData): Promise<Omit<ImageGenerationResult, 'generationTime'>> {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Placeholder result
  return {
    imageUrl: `https://storage.example.com/images/${Date.now()}.png`,
    thumbnailUrl: `https://storage.example.com/thumbnails/${Date.now()}.png`,
    width: data.width || 1024,
    height: data.height || 1024,
    seed: data.seed || Math.floor(Math.random() * 1000000),
    provider: data.provider,
    model: data.model || 'default'
  };
}

/**
 * Stores the generated image result in the database.
 */
async function storeImageResult(
  jobId: string,
  userId: string,
  result: Omit<ImageGenerationResult, 'generationTime'>,
  jobData: ImageJobData
): Promise<void> {
  try {
    await prisma.image.create({
      data: {
        userId,
        url: result.imageUrl,
        thumbnailUrl: result.thumbnailUrl,
        prompt: jobData.prompt,
        negativePrompt: jobData.negativePrompt,
        model: result.model,
        aspectRatio: `${result.width}:${result.height}`,
        width: result.width,
        height: result.height,
        seed: result.seed,
        jobId
      }
    });

    // Update job status
    await prisma.job.update({
      where: { id: jobId },
      data: {
        status: 'COMPLETED',
        completedAt: new Date()
      }
    });
  } catch (error) {
    logger.error('Failed to store image result', { jobId, error });
    // Don't throw - the image was generated successfully
  }
}

/**
 * Handles job failure after max retries.
 * Refunds credits to the user.
 */
async function handleJobFailure(job: Job<ImageJobData>, error: Error): Promise<void> {
  const { userId, requestId } = job.data;

  logger.error('Image generation job failed permanently', {
    jobId: job.id,
    userId,
    requestId,
    error: error.message,
    attempts: job.attemptsMade
  });

  try {
    // Refund credits
    await prisma.$transaction(async (tx) => {
      // Get credit cost for this job type
      const creditCost = 1; // TODO: Get from pricing config

      // Refund credits
      const user = await tx.user.update({
        where: { id: userId },
        data: {
          credits: { increment: creditCost }
        }
      });

      // Record transaction
      await tx.creditTransaction.create({
        data: {
          userId,
          amount: creditCost,
          type: 'refund',
          status: 'completed',
          metadata: {
            reason: `Image generation failed: ${error.message}`,
            balanceAfter: user.credits,
            jobId: job.id
          }
        }
      });

      // Update job status
      await tx.job.update({
        where: { id: job.id! },
        data: {
          status: 'FAILED',
          error: error.message,
          completedAt: new Date()
        }
      });
    });

    logger.info('Credits refunded for failed job', {
      jobId: job.id,
      userId
    });
  } catch (refundError) {
    logger.error('Failed to refund credits', {
      jobId: job.id,
      userId,
      error: refundError
    });
  }
}

// ============================================
// WORKER INITIALIZATION
// ============================================

/**
 * Creates and starts the image generation worker.
 */
export function createImageWorker(): Worker<ImageJobData, ImageGenerationResult> {
  const worker = new Worker<ImageJobData, ImageGenerationResult>(
    imageWorkerConfig.queueName,
    processImageJob,
    getWorkerOptions(imageWorkerConfig)
  );

  // Event handlers
  worker.on('completed', (job, result) => {
    logger.info(`Image job ${job.id} completed`, { result });
    
    // Record metrics
    queueJobs.inc({ queue: 'imageGeneration', status: 'completed' });
    imageGenerationsTotal.inc({ provider: job.data.provider, status: 'success' });
    
    if (result.generationTime) {
      queueJobDuration.observe({ queue: 'imageGeneration' }, result.generationTime / 1000);
      imageGenerationDuration.observe({ provider: job.data.provider }, result.generationTime / 1000);
    }
  });

  worker.on('failed', (job, error) => {
    // Record failure metrics
    queueJobs.inc({ queue: 'imageGeneration', status: 'failed' });
    if (job) {
      imageGenerationsTotal.inc({ provider: job.data.provider, status: 'failed' });
    }
    
    if (job && job.attemptsMade >= imageWorkerConfig.maxRetries) {
      handleJobFailure(job, error);
    }
  });

  worker.on('error', (error) => {
    logger.error('Image worker error', { error });
    queueJobs.inc({ queue: 'imageGeneration', status: 'error' });
  });

  logger.info('Image generation worker started', {
    concurrency: imageWorkerConfig.concurrency,
    maxRetries: imageWorkerConfig.maxRetries
  });

  return worker;
}

export default createImageWorker;
