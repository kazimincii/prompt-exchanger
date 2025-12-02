import { Queue, Worker, Job } from 'bullmq';
import { imageGenerationService } from '../services/imageGeneration.service';
import { logger } from '../utils/logger';
import { imageGenerationDuration, imageGenerationTotal } from '../middleware/metrics.middleware';

// ============================================
// IMAGE GENERATION QUEUE
// ============================================

const redisConnection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
};

// Queue for image generation jobs
export const imageQueue = new Queue('image-generation', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000, // 5 seconds base delay
    },
    removeOnComplete: {
      age: 24 * 3600, // Keep completed jobs for 24 hours
      count: 1000, // Keep last 1000 completed jobs
    },
    removeOnFail: {
      age: 7 * 24 * 3600, // Keep failed jobs for 7 days
    },
  },
});

// Job data interface
export interface ImageGenerationJobData {
  userId: string;
  prompt: string;
  provider: string;
  width?: number;
  height?: number;
  aspectRatio?: string;
  quality?: string;
  promptConfig?: any;
  jobId: string; // Prisma Job ID
  idempotencyKey?: string; // For preventing duplicate jobs
}

// Worker to process image generation jobs
export const imageWorker = new Worker<ImageGenerationJobData>(
  'image-generation',
  async (job: Job<ImageGenerationJobData>) => {
    logger.info(`Processing image generation job ${job.id}`, {
      userId: job.data.userId,
      provider: job.data.provider,
      jobId: job.data.jobId,
    });

    const startedAt = Date.now();
    try {
      await job.updateProgress(10);
      const result = await imageGenerationService.processExistingJob(job.data.jobId, {
        userId: job.data.userId,
        prompt: job.data.prompt,
        provider: job.data.provider as any,
        width: job.data.width,
        height: job.data.height,
        aspectRatio: job.data.aspectRatio,
        quality: job.data.quality,
        promptConfig: job.data.promptConfig,
      });
      await job.updateProgress(100);
      imageGenerationTotal.labels(job.data.provider, 'success').inc();
      imageGenerationDuration.labels(job.data.provider).observe((Date.now() - startedAt) / 1000);
      logger.info(`Image generation job ${job.id} completed`, {
        imageId: result.image.id,
        creditsUsed: result.creditsUsed,
      });
      return result;
    } catch (error) {
      imageGenerationTotal.labels(job.data.provider, 'failed').inc();
      logger.error(`Image generation job ${job.id} failed:`, error);
      throw error;
    }
  },
  {
    connection: redisConnection,
    concurrency: 5, // Process up to 5 jobs concurrently
  }
);

// Event listeners
imageWorker.on('completed', (job) => {
  logger.info(`Job ${job.id} completed successfully`);
});

imageWorker.on('failed', (job, err) => {
  logger.error(`Job ${job?.id} failed:`, err);
});

imageWorker.on('error', (err) => {
  logger.error('Worker error:', err);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, closing image worker...');
  await imageWorker.close();
  await imageQueue.close();
});

/**
 * Add image generation job to queue
 */
export async function addImageGenerationJob(data: ImageGenerationJobData) {
  // Check for duplicate jobs using idempotency key
  if (data.idempotencyKey) {
    const existingJob = await imageQueue.getJob(data.idempotencyKey);
    if (existingJob) {
      const state = await existingJob.getState();
      // If job is still active (not completed or failed), return existing job
      if (state === 'active' || state === 'waiting' || state === 'delayed') {
        logger.info(`Duplicate job detected, returning existing job`, {
          jobId: existingJob.id,
          idempotencyKey: data.idempotencyKey,
          state,
        });
        return existingJob;
      }
    }
  }

  const job = await imageQueue.add('generate', data, {
    jobId: data.idempotencyKey || data.jobId, // Use idempotency key or Prisma Job ID
  });

  logger.info(`Added image generation job to queue`, {
    jobId: job.id,
    userId: data.userId,
    provider: data.provider,
    idempotencyKey: data.idempotencyKey,
  });

  return job;
}

/**
 * Get job status
 */
export async function getJobStatus(jobId: string) {
  const job = await imageQueue.getJob(jobId);

  if (!job) {
    return null;
  }

  const state = await job.getState();
  const progress = job.progress;

  return {
    id: job.id,
    state,
    progress,
    data: job.data,
    returnvalue: job.returnvalue,
    failedReason: job.failedReason,
    attemptsMade: job.attemptsMade,
  };
}

/**
 * Get queue statistics
 */
export async function getQueueStats() {
  const [waiting, active, completed, failed, delayed] = await Promise.all([
    imageQueue.getWaitingCount(),
    imageQueue.getActiveCount(),
    imageQueue.getCompletedCount(),
    imageQueue.getFailedCount(),
    imageQueue.getDelayedCount(),
  ]);

  return {
    waiting,
    active,
    completed,
    failed,
    delayed,
    total: waiting + active + completed + failed + delayed,
  };
}
