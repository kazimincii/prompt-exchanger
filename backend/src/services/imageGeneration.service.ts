import { PrismaClient } from '@prisma/client';
import axios from 'axios';
import * as fs from 'fs/promises';
import * as path from 'path';
import { createJobWithCreditDeduction, failJobWithRefund } from '../utils/prismaTransaction';
import { addImageGenerationJob } from '../queues/image.queue';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

// ============================================
// TYPES
// ============================================

export interface GenerateImageInput {
  userId: string;
  prompt: string;
  provider: 'FLUX' | 'MIDJOURNEY' | 'GEMINI' | 'KLING';
  width?: number;
  height?: number;
  aspectRatio?: string;
  quality?: string;
  promptConfig?: any; // Original prompt config for reference
}

export interface ImageGenerationJob {
  id: string;
  userId: string;
  prompt: string;
  provider: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  imageUrl?: string;
  error?: string;
}

// ============================================
// IMAGE GENERATION SERVICE
// ============================================

export class ImageGenerationService {
  private uploadsDir: string;

  constructor() {
    // Images will be stored in backend/uploads/images
    this.uploadsDir = path.join(process.cwd(), 'uploads', 'images');
    this.ensureUploadDir();
  }

  /**
   * Ensure upload directory exists
   */
  private async ensureUploadDir() {
    try {
      await fs.mkdir(this.uploadsDir, { recursive: true });
    } catch (error) {
      logger.error('Failed to create upload directory:', error);
    }
  }

  /**
   * Generate image from prompt
   */
  async generateImage(input: GenerateImageInput) {
    const { userId, prompt, provider, width = 1024, height = 1024, aspectRatio, quality, promptConfig: _promptConfig } = input;

    // Calculate credit cost (can be adjusted based on provider and quality)
    const creditCost = this.calculateCreditCost(provider, width, height, quality);

    // Create job and deduct credits in a single transaction
    const { jobId, balanceAfter } = await createJobWithCreditDeduction(
      userId,
      {
        type: 'IMAGE_GENERATION',
        prompt,
        provider,
        creditCost,
        requestId: `img-${Date.now()}`
      }
    );

    // Process image generation (in real implementation, this would be queued)
    try {
      // Update job status to processing
      await prisma.job.update({
        where: { id: jobId },
        data: { status: 'PROCESSING' },
      });

      // Generate image based on provider
      const imageResult = await this.callProviderAPI(provider, {
        prompt,
        width,
        height,
        aspectRatio,
        quality,
      });

      // Save image to database
      const image = await prisma.image.create({
        data: {
          userId,
          jobId: jobId,
          prompt,
          model: provider,
          aspectRatio: aspectRatio || `${width}x${height}`,
          url: imageResult.url,
          width: imageResult.width || width,
          height: imageResult.height || height,
        },
      });

      // Update job status to completed
      await prisma.job.update({
        where: { id: jobId },
        data: {
          status: 'COMPLETED',
          imageId: image.id,
          imageUrl: image.url,
          completedAt: new Date(),
        },
      });

      return {
        job: { id: jobId },
        image,
        creditsUsed: creditCost,
        remainingCredits: balanceAfter,
      };
    } catch (error) {
      // Fail job and refund credits in a single transaction
      await failJobWithRefund(
        jobId,
        userId,
        creditCost,
        error instanceof Error ? error.message : 'Unknown error'
      );

      throw error;
    }
  }

  /**
   * Create job, deduct credits, enqueue for async processing
   */
  async enqueueImageGeneration(input: GenerateImageInput) {
    const { userId, prompt, provider, width = 1024, height = 1024, aspectRatio, quality, promptConfig } = input;

    const creditCost = this.calculateCreditCost(provider, width, height, quality);

    const { jobId, balanceAfter } = await createJobWithCreditDeduction(
      userId,
      {
        type: 'IMAGE_GENERATION',
        prompt,
        provider,
        creditCost,
        requestId: `img-${Date.now()}`
      }
    );

    await addImageGenerationJob({
      userId,
      prompt,
      provider,
      width,
      height,
      aspectRatio: aspectRatio || `${width}x${height}`,
      quality,
      promptConfig,
      jobId: jobId,
    });

    return { jobId: jobId, remainingCredits: balanceAfter, creditsUsed: creditCost };
  }

  /**
   * Process an existing job (used by queue worker)
   */
  async processExistingJob(jobId: string, input: GenerateImageInput) {
    const { userId, prompt, provider, width = 1024, height = 1024, aspectRatio, quality, promptConfig: _promptConfig } = input;
    const creditCost = this.calculateCreditCost(provider, width, height, quality);

    try {
      await prisma.job.update({
        where: { id: jobId },
        data: { status: 'PROCESSING', updatedAt: new Date() },
      });

      const imageResult = await this.callProviderAPI(provider, {
        prompt,
        width,
        height,
        aspectRatio,
        quality,
      });

      const image = await prisma.image.create({
        data: {
          userId,
          jobId,
          prompt,
          model: provider,
          aspectRatio: aspectRatio || `${width}x${height}`,
          url: imageResult.url,
          width: imageResult.width || width,
          height: imageResult.height || height,
        },
      });

      await prisma.job.update({
        where: { id: jobId },
        data: {
          status: 'COMPLETED',
          imageId: image.id,
          imageUrl: image.url,
          completedAt: new Date(),
        },
      });

      return {
        jobId,
        image,
        creditsUsed: creditCost,
      };
    } catch (error) {
      await failJobWithRefund(
        jobId,
        userId,
        creditCost,
        error instanceof Error ? error.message : 'Unknown error'
      );
      throw error;
    }
  }

  /**
   * Call provider API for image generation
   */
  private async callProviderAPI(provider: string, params: any) {
    switch (provider) {
      case 'FLUX':
        return this.generateWithFlux(params);
      case 'MIDJOURNEY':
        return this.generateWithMidjourney(params);
      case 'GEMINI':
        return this.generateWithGemini(params);
      case 'KLING':
        return this.generateWithKling(params);
      default:
        throw new Error(`Unsupported provider: ${provider}`);
    }
  }

  /**
   * Generate with FLUX AI
   */
  private async generateWithFlux(params: any) {
    const apiKey = process.env.FLUX_API_KEY;

    if (!apiKey) {
      // For MVP, return mock data
      return this.generateMockImage(params);
    }

    // Real FLUX API implementation
    try {
      const response = await axios.post(
        'https://api.bfl.ml/v1/flux-pro-1.1',
        {
          prompt: params.prompt,
          width: params.width,
          height: params.height,
        },
        {
          headers: {
            'X-Key': apiKey,
            'Content-Type': 'application/json',
          },
        }
      );

      // Download and save image
      const imageUrl = await this.downloadAndSaveImage(response.data.result.sample, 'flux');

      return {
        url: imageUrl,
        width: params.width,
        height: params.height,
        format: 'png',
        size: 0,
        metadata: response.data,
      };
    } catch (error) {
      logger.error('FLUX API error:', error);
      throw new Error('Failed to generate image with FLUX');
    }
  }

  /**
   * Generate with Midjourney (placeholder)
   */
  private async generateWithMidjourney(params: any) {
    // Midjourney doesn't have official API yet
    // This would integrate with unofficial APIs or Discord bot
    return this.generateMockImage(params);
  }

  /**
   * Generate with Gemini (placeholder)
   */
  private async generateWithGemini(params: any) {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return this.generateMockImage(params);
    }

    // Gemini Imagen API implementation would go here
    return this.generateMockImage(params);
  }

  /**
   * Generate with Kling (placeholder)
   */
  private async generateWithKling(params: any) {
    const apiKey = process.env.KLING_API_KEY;

    if (!apiKey) {
      return this.generateMockImage(params);
    }

    // Kling API implementation would go here
    return this.generateMockImage(params);
  }

  /**
   * Generate mock image for testing (returns placeholder)
   */
  private async generateMockImage(params: any) {
    // Use placeholder image service
    const placeholderUrl = `https://placehold.co/${params.width}x${params.height}/png?text=Generated+Image`;

    // Download and save locally
    const localUrl = await this.downloadAndSaveImage(placeholderUrl, 'mock');

    return {
      url: localUrl,
      width: params.width,
      height: params.height,
      format: 'png',
      size: 0,
      metadata: {
        mock: true,
        prompt: params.prompt,
      },
    };
  }

  /**
   * Download image from URL and save locally
   */
  private async downloadAndSaveImage(imageUrl: string, prefix: string): Promise<string> {
    try {
      const response = await axios.get(imageUrl, {
        responseType: 'arraybuffer',
        timeout: 30000,
      });

      const filename = `${prefix}_${Date.now()}_${Math.random().toString(36).substring(7)}.png`;
      const filepath = path.join(this.uploadsDir, filename);

      await fs.writeFile(filepath, response.data);

      // Return relative URL for serving
      return `/uploads/images/${filename}`;
    } catch (error) {
      logger.error('Failed to download image:', error);
      // Return original URL as fallback
      return imageUrl;
    }
  }

  /**
   * Calculate credit cost based on provider and params
   */
  private calculateCreditCost(
    provider: string,
    width: number,
    height: number,
    quality?: string
  ): number {
    // Base cost
    let cost = 1;

    // Provider multiplier
    const providerCosts: Record<string, number> = {
      FLUX: 2,
      MIDJOURNEY: 3,
      GEMINI: 2,
      KLING: 5, // Video is more expensive
    };

    cost *= providerCosts[provider] || 1;

    // Resolution multiplier
    const pixels = width * height;
    if (pixels > 1024 * 1024) {
      cost *= 2;
    } else if (pixels > 512 * 512) {
      cost *= 1.5;
    }

    // Quality multiplier
    if (quality === 'high' || quality === 'ultra') {
      cost *= 1.5;
    }

    return Math.ceil(cost);
  }

  /**
   * Get user's generated images
   */
  async getUserImages(userId: string, limit = 20, offset = 0) {
    const images = await prisma.image.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
      include: {
        job: {
          select: {
            id: true,
            status: true,
            createdAt: true,
            completedAt: true,
          },
        },
      },
    });

    const total = await prisma.image.count({ where: { userId } });

    return {
      data: images,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  /**
   * Get image by ID
   */
  async getImage(imageId: string, userId?: string) {
    const image = await prisma.image.findUnique({
      where: { id: imageId },
      include: {
        job: true,
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!image) {
      throw new Error('Image not found');
    }

    // Check access (if userId provided)
    if (!image.isPublic) {
      if (!userId) {
        throw new Error('Access denied');
      }
      if (image.userId !== userId) {
        throw new Error('Access denied');
      }
    }

    return image;
  }

  /**
   * Delete image
   */
  async deleteImage(imageId: string, userId: string) {
    const image = await prisma.image.findUnique({
      where: { id: imageId },
    });

    if (!image || image.userId !== userId) {
      throw new Error('Access denied');
    }

    // Delete file if stored locally
    if (image.url.startsWith('/uploads/')) {
      const filepath = path.join(process.cwd(), image.url);
      try {
        await fs.unlink(filepath);
      } catch (error) {
        logger.error('Failed to delete file:', error);
      }
    }

    // Delete from database
    await prisma.image.delete({
      where: { id: imageId },
    });

    return { success: true };
  }
}

export const imageGenerationService = new ImageGenerationService();
