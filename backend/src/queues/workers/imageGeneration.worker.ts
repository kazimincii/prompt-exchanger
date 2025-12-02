import { Worker, Job } from 'bullmq';
import Redis from 'ioredis';
import { PrismaClient } from '@prisma/client';
import { logger } from '../../utils/logger';
import { QUEUE_NAMES, ImageGenerationJobData } from '../index';

const prisma = new PrismaClient();

const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

// Mock AI providers (gerçek implementasyonda gerçek API çağrıları yapılacak)
const mockGenerateImage = async (
  prompt: string,
  provider: string,
  settings?: Record<string, unknown>
): Promise<{ url: string; metadata: Record<string, unknown> }> => {
  // Simüle edilmiş API gecikmesi
  await new Promise((resolve) => setTimeout(resolve, 3000 + Math.random() * 2000));

  // Mock URL
  const url = `https://placeholder.com/generated/${Date.now()}.png`;

  return {
    url,
    metadata: {
      provider,
      prompt,
      settings,
      generatedAt: new Date().toISOString(),
    },
  };
};

// Image generation worker
export const imageGenerationWorker = new Worker<ImageGenerationJobData>(
  QUEUE_NAMES.IMAGE_GENERATION,
  async (job: Job<ImageGenerationJobData>) => {
    const { userId, prompt, provider, settings } = job.data;

    logger.info('Processing image generation job', {
      jobId: job.id,
      userId,
      provider,
    });

    try {
      // Update progress
      await job.updateProgress(10);

      // Check user credits
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Determine credit cost based on provider
      const creditCostMap: Record<string, number> = {
        'midjourney': 10,
        'dalle': 8,
        'stable-diffusion': 5,
        'flux': 6,
      };
      const creditCost = creditCostMap[provider] || 5;

      if (user.credits < creditCost) {
        throw new Error('Insufficient credits');
      }

      await job.updateProgress(20);

      // Deduct credits
      await prisma.$transaction(async (tx) => {
        await tx.user.update({
          where: { id: userId },
          data: { credits: { decrement: creditCost } },
        });

        await tx.transaction.create({
          data: {
            userId,
            type: 'DEBIT',
            amount: creditCost,
            reason: `Image generation (${provider})`,
            balanceAfter: user.credits - creditCost,
          },
        });
      });

      await job.updateProgress(30);

      // Generate image
      logger.info('Calling AI provider', { provider, prompt: prompt.slice(0, 50) });
      
      const result = await mockGenerateImage(prompt, provider, settings);

      await job.updateProgress(80);

      // Save image to database
      const image = await prisma.image.create({
        data: {
          userId,
          prompt,
          url: result.url,
          thumbnailUrl: result.url, // In production, generate actual thumbnail
          model: provider,
          aspectRatio: settings?.width && settings?.height ? `${settings.width}:${settings.height}` : '1:1',
          width: settings?.width,
          height: settings?.height,
          seed: settings?.seed,
          isPublic: false,
        },
      });

      await job.updateProgress(100);

      logger.info('Image generation completed', {
        jobId: job.id,
        imageId: image.id,
      });

      return {
        success: true,
        imageId: image.id,
        url: result.url,
      };
    } catch (error) {
      logger.error('Image generation failed', {
        jobId: job.id,
        error: error instanceof Error ? error.message : 'Unknown error',
      });

      // Create failed image record
      await prisma.image.create({
        data: {
          userId,
          prompt,
          url: '',
          model: provider,
          aspectRatio: '1:1',
        },
      });

      throw error;
    }
  },
  {
    connection,
    concurrency: 5, // Process 5 jobs concurrently
    limiter: {
      max: 10,
      duration: 1000, // Max 10 jobs per second
    },
  }
);

// Worker event handlers
imageGenerationWorker.on('completed', (job, result) => {
  logger.info(`Image job ${job.id} completed`, { result });
});

imageGenerationWorker.on('failed', (job, error) => {
  logger.error(`Image job ${job?.id} failed`, { error: error.message });
});

imageGenerationWorker.on('error', (error) => {
  logger.error('Image worker error', { error: error.message });
});

imageGenerationWorker.on('stalled', (jobId) => {
  logger.warn(`Image job ${jobId} stalled`);
});

// Graceful shutdown
export async function closeImageWorker(): Promise<void> {
  await imageGenerationWorker.close();
  await connection.quit();
  logger.info('Image generation worker closed');
}

export default imageGenerationWorker;
