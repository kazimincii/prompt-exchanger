import { Worker, Job } from 'bullmq';
import Redis from 'ioredis';
import { PrismaClient } from '@prisma/client';
import { logger } from '../../utils/logger';
import { QUEUE_NAMES, VideoGenerationJobData } from '../index';

const prisma = new PrismaClient();

const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

// Video status enum
export enum VideoStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

// Mock video generation providers
const mockGenerateVideo = async (
  prompt: string,
  provider: string,
  settings?: Record<string, unknown>
): Promise<{ url: string; thumbnailUrl: string; duration: number; metadata: Record<string, unknown> }> => {
  // Video generation takes longer
  await new Promise((resolve) => setTimeout(resolve, 10000 + Math.random() * 5000));

  const duration = settings?.duration as number || 4;

  return {
    url: `https://placeholder.com/video/${Date.now()}.mp4`,
    thumbnailUrl: `https://placeholder.com/thumb/${Date.now()}.jpg`,
    duration,
    metadata: {
      provider,
      prompt,
      settings,
      generatedAt: new Date().toISOString(),
      resolution: settings?.resolution || '1080p',
      fps: settings?.fps || 24,
    },
  };
};

// Credit costs per provider
const videoCreditCosts: Record<string, number> = {
  'runway': 50,
  'pika': 40,
  'sora': 100,
};

// Video generation worker
export const videoGenerationWorker = new Worker<VideoGenerationJobData>(
  QUEUE_NAMES.VIDEO_GENERATION,
  async (job: Job<VideoGenerationJobData>) => {
    const { userId, prompt, provider, settings } = job.data;

    logger.info('Processing video generation job', {
      jobId: job.id,
      userId,
      provider,
    });

    try {
      await job.updateProgress(5);

      // Check user exists
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new Error('User not found');
      }

      const creditCost = videoCreditCosts[provider] || 50;

      // Check credits
      if (user.credits < creditCost) {
        throw new Error(`Insufficient credits. Required: ${creditCost}, Available: ${user.credits}`);
      }

      await job.updateProgress(10);

      // Create video record
      const video = await prisma.video.create({
        data: {
          userId,
          prompt,
          url: '', // Will be updated after generation
          type: 'TEXT_TO_VIDEO',
        },
      });

      await job.updateProgress(15);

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
            reason: `Video generation (${provider})`,
            balanceAfter: user.credits - creditCost,
          },
        });
      });

      await job.updateProgress(20);

      // Generate video
      logger.info('Starting video generation', {
        videoId: video.id,
        provider,
        prompt: prompt.slice(0, 50),
      });

      // Simulate progress updates during generation
      const progressInterval = setInterval(() => {
        const currentProgress = (job.progress as number) || 20;
        if (currentProgress < 80) {
          job.updateProgress(currentProgress + 10);
        }
      }, 2000);

      try {
        const result = await mockGenerateVideo(prompt, provider, settings);
        clearInterval(progressInterval);

        await job.updateProgress(90);

        // Update video record
        await prisma.video.update({
          where: { id: video.id },
          data: {
            url: result.url,
            thumbnailUrl: result.thumbnailUrl,
            duration: result.duration,
          },
        });

        await job.updateProgress(100);

        logger.info('Video generation completed', {
          jobId: job.id,
          videoId: video.id,
          duration: result.duration,
        });

        return {
          success: true,
          videoId: video.id,
          url: result.url,
          thumbnailUrl: result.thumbnailUrl,
          duration: result.duration,
        };
      } catch (genError) {
        clearInterval(progressInterval);
        throw genError;
      }
    } catch (error) {
      logger.error('Video generation failed', {
        jobId: job.id,
        error: error instanceof Error ? error.message : 'Unknown error',
      });

      // Update video record if it exists
      const existingVideo = await prisma.video.findFirst({
        where: {
          userId,
          prompt,
        },
        orderBy: { createdAt: 'desc' },
      });

      if (existingVideo) {
        // Video failed - we can't update status since there's no status field
        // Just log the error
        logger.error('Video generation failed for video', {
          videoId: existingVideo.id,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }

      throw error;
    }
  },
  {
    connection,
    concurrency: 2, // Video processing is resource intensive
    limiter: {
      max: 5,
      duration: 60000, // Max 5 jobs per minute
    },
  }
);

// Worker event handlers
videoGenerationWorker.on('completed', (job, result) => {
  logger.info(`Video job ${job.id} completed`, { result });
});

videoGenerationWorker.on('failed', (job, error) => {
  logger.error(`Video job ${job?.id} failed`, { error: error.message });
});

videoGenerationWorker.on('error', (error) => {
  logger.error('Video worker error', { error: error.message });
});

videoGenerationWorker.on('progress', (job, progress) => {
  logger.debug(`Video job ${job.id} progress: ${progress}%`);
});

videoGenerationWorker.on('stalled', (jobId) => {
  logger.warn(`Video job ${jobId} stalled`);
});

// Graceful shutdown
export async function closeVideoWorker(): Promise<void> {
  await videoGenerationWorker.close();
  await connection.quit();
  logger.info('Video generation worker closed');
}

export default videoGenerationWorker;
