import { Queue, Worker, Job } from 'bullmq';
import { videoGenerationService } from '../services/videoGeneration.service';
import { logger } from '../utils/logger';

// ============================================
// VIDEO GENERATION QUEUE
// ============================================

const redisConnection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
};

// Queue for video generation jobs
export const videoQueue = new Queue('video-generation', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 2, // Videos are expensive, limit retries
    backoff: {
      type: 'exponential',
      delay: 10000, // 10 seconds base delay
    },
    removeOnComplete: {
      age: 48 * 3600, // Keep completed jobs for 48 hours (longer than images)
      count: 500,
    },
    removeOnFail: {
      age: 14 * 24 * 3600, // Keep failed jobs for 14 days
    },
  },
});

// Job data interface
export interface VideoGenerationJobData {
  userId: string;
  prompt: string;
  provider: string;
  duration?: number;
  fps?: number;
  resolution?: string;
  aspectRatio?: string;
  promptConfig?: any;
  jobId: string; // Prisma Job ID
}

// Worker to process video generation jobs
export const videoWorker = new Worker<VideoGenerationJobData>(
  'video-generation',
  async (job: Job<VideoGenerationJobData>) => {
    logger.info(`Processing video generation job ${job.id}`, {
      userId: job.data.userId,
      provider: job.data.provider,
      duration: job.data.duration,
      jobId: job.data.jobId,
    });

    try {
      // Update job progress
      await job.updateProgress(10);

      // Generate video using the service
      const result = await videoGenerationService.generateVideo({
        userId: job.data.userId,
        prompt: job.data.prompt,
        provider: job.data.provider as any,
        duration: job.data.duration,
        fps: job.data.fps,
        resolution: job.data.resolution,
        aspectRatio: job.data.aspectRatio,
        promptConfig: job.data.promptConfig,
      });

      await job.updateProgress(100);

      logger.info(`Video generation job ${job.id} completed`, {
        videoId: result.video?.id,
        creditsUsed: result.creditsUsed,
      });

      return result;
    } catch (error) {
      logger.error(`Video generation job ${job.id} failed:`, error);
      throw error; // BullMQ will handle retries
    }
  },
  {
    connection: redisConnection,
    concurrency: 2, // Lower concurrency for video (more resource-intensive)
  }
);

// Event listeners
videoWorker.on('completed', (job) => {
  logger.info(`Video job ${job.id} completed successfully`);
});

videoWorker.on('failed', (job, err) => {
  logger.error(`Video job ${job?.id} failed:`, err);
});

videoWorker.on('error', (err) => {
  logger.error('Video worker error:', err);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, closing video worker...');
  await videoWorker.close();
  await videoQueue.close();
});

/**
 * Add video generation job to queue
 */
export async function addVideoGenerationJob(data: VideoGenerationJobData) {
  const job = await videoQueue.add('generate', data, {
    jobId: data.jobId,
  });

  logger.info(`Added video generation job to queue`, {
    jobId: job.id,
    userId: data.userId,
    provider: data.provider,
    duration: data.duration,
  });

  return job;
}

/**
 * Get job status
 */
export async function getVideoJobStatus(jobId: string) {
  const job = await videoQueue.getJob(jobId);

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
export async function getVideoQueueStats() {
  const [waiting, active, completed, failed, delayed] = await Promise.all([
    videoQueue.getWaitingCount(),
    videoQueue.getActiveCount(),
    videoQueue.getCompletedCount(),
    videoQueue.getFailedCount(),
    videoQueue.getDelayedCount(),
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
