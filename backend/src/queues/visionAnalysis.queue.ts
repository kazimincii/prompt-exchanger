/**
 * Vision Analysis Queue
 * BullMQ-based queue for batch image analysis processing
 */

import { Queue, Worker, Job, QueueEvents } from 'bullmq';
import { Redis } from 'ioredis';
import { logger } from '../utils/logger';
import { imageAnalysisServiceV2 } from '../services/imageAnalysis.service.v2';
import {
  AnalyzeImageRequest,
  // VisionAnalysisResponse is used for type documentation only
} from '../types/vision.types';

// ============================================
// QUEUE CONFIGURATION
// ============================================

interface VisionAnalysisJobData {
  userId: string;
  imageUrl?: string;
  imageBuffer?: Buffer;
  filename: string;
  options?: {
    includeSegmentation?: boolean;
    includeTags?: boolean;
    includeDescription?: boolean;
    includeColorPalette?: boolean;
  };
  callbackUrl?: string; // Webhook URL for completion notification
}

interface VisionAnalysisJobResult {
  success: boolean;
  analysisId?: string;
  error?: string;
  processingTime: number;
}

// Redis connection
const redisConnection = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  maxRetriesPerRequest: null, // Required for BullMQ
});

// Queue options
const queueOptions = {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential' as const,
      delay: 2000,
    },
    removeOnComplete: {
      age: 3600, // Keep completed jobs for 1 hour
      count: 100, // Keep max 100 completed jobs
    },
    removeOnFail: {
      age: 86400, // Keep failed jobs for 24 hours
    },
  },
};

// ============================================
// QUEUE INSTANCE
// ============================================

export const visionAnalysisQueue = new Queue<
  VisionAnalysisJobData,
  VisionAnalysisJobResult
>('vision-analysis', queueOptions);

// ============================================
// QUEUE EVENTS
// ============================================

const queueEvents = new QueueEvents('vision-analysis', {
  connection: redisConnection,
});

queueEvents.on('completed', ({ jobId, returnvalue }) => {
  const result = returnvalue as unknown as VisionAnalysisJobResult;
  logger.info('Vision analysis job completed', {
    jobId,
    success: result.success,
    processingTime: result.processingTime,
  });
});

queueEvents.on('failed', ({ jobId, failedReason }) => {
  logger.error('Vision analysis job failed', {
    jobId,
    reason: failedReason,
  });
});

queueEvents.on('progress', ({ jobId, data }) => {
  logger.debug('Vision analysis job progress', {
    jobId,
    progress: data,
  });
});

// ============================================
// WORKER
// ============================================

const worker = new Worker<VisionAnalysisJobData, VisionAnalysisJobResult>(
  'vision-analysis',
  async (job: Job<VisionAnalysisJobData>) => {
    const startTime = Date.now();

    logger.info('Processing vision analysis job', {
      jobId: job.id,
      userId: job.data.userId,
      filename: job.data.filename,
    });

    try {
      // Update progress
      await job.updateProgress(10);

      // Prepare analysis request
      const request: AnalyzeImageRequest = {
        userId: job.data.userId,
        imageUrl: job.data.imageUrl,
        options: job.data.options,
      };

      // Handle image buffer if provided
      if (job.data.imageBuffer) {
        // Save buffer to temporary file for processing
        // In production, this would use a proper file handling strategy
      }

      await job.updateProgress(30);

      // Run analysis
      const result = await imageAnalysisServiceV2.analyzeImage(request);

      await job.updateProgress(90);

      // Send webhook if callback URL provided
      if (job.data.callbackUrl) {
        await sendWebhook(job.data.callbackUrl, {
          jobId: job.id,
          userId: job.data.userId,
          analysisId: result.id,
          status: 'completed',
        });
      }

      await job.updateProgress(100);

      const processingTime = Date.now() - startTime;

      return {
        success: true,
        analysisId: result.id,
        processingTime,
      };
    } catch (error: any) {
      const processingTime = Date.now() - startTime;

      logger.error('Vision analysis job error', {
        jobId: job.id,
        error: error.message,
        stack: error.stack,
      });

      // Send failure webhook
      if (job.data.callbackUrl) {
        await sendWebhook(job.data.callbackUrl, {
          jobId: job.id,
          userId: job.data.userId,
          status: 'failed',
          error: error.message,
        });
      }

      return {
        success: false,
        error: error.message,
        processingTime,
      };
    }
  },
  {
    connection: redisConnection,
    concurrency: parseInt(process.env.VISION_QUEUE_CONCURRENCY || '5'),
  }
);

// Worker event handlers
worker.on('completed', (job) => {
  logger.info('Worker completed job', { jobId: job.id });
});

worker.on('failed', (job, err) => {
  logger.error('Worker failed job', {
    jobId: job?.id,
    error: err.message,
  });
});

// ============================================
// QUEUE HELPERS
// ============================================

/**
 * Add single image analysis job to queue
 */
export async function queueImageAnalysis(
  data: VisionAnalysisJobData,
  priority?: number
): Promise<Job<VisionAnalysisJobData>> {
  const job = await visionAnalysisQueue.add('analyze', data, {
    priority: priority || 0,
  });

  logger.info('Image analysis job queued', {
    jobId: job.id,
    userId: data.userId,
    filename: data.filename,
  });

  return job;
}

/**
 * Add batch of image analysis jobs
 */
export async function queueBatchAnalysis(
  images: VisionAnalysisJobData[],
  batchId?: string
): Promise<Job<VisionAnalysisJobData>[]> {
  const jobs = await visionAnalysisQueue.addBulk(
    images.map((data, index) => ({
      name: 'analyze',
      data,
      opts: {
        jobId: batchId ? `${batchId}-${index}` : undefined,
      },
    }))
  );

  logger.info('Batch analysis jobs queued', {
    batchId,
    count: jobs.length,
  });

  return jobs;
}

/**
 * Get job status
 */
export async function getJobStatus(jobId: string) {
  const job = await visionAnalysisQueue.getJob(jobId);

  if (!job) {
    return null;
  }

  const state = await job.getState();
  const progress = job.progress;
  const result = job.returnvalue;

  return {
    id: job.id,
    state,
    progress,
    result,
    attemptsMade: job.attemptsMade,
    timestamp: job.timestamp,
    processedOn: job.processedOn,
    finishedOn: job.finishedOn,
  };
}

/**
 * Get queue statistics
 */
export async function getQueueStats() {
  const [waiting, active, completed, failed, delayed] = await Promise.all([
    visionAnalysisQueue.getWaitingCount(),
    visionAnalysisQueue.getActiveCount(),
    visionAnalysisQueue.getCompletedCount(),
    visionAnalysisQueue.getFailedCount(),
    visionAnalysisQueue.getDelayedCount(),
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

/**
 * Send webhook notification
 */
async function sendWebhook(url: string, payload: any): Promise<void> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      logger.warn('Webhook delivery failed', {
        url,
        status: response.status,
      });
    } else {
      logger.info('Webhook delivered successfully', { url });
    }
  } catch (error: any) {
    logger.error('Webhook delivery error', {
      url,
      error: error.message,
    });
  }
}

/**
 * Cleanup old jobs
 */
export async function cleanupOldJobs() {
  await visionAnalysisQueue.clean(3600000, 100, 'completed'); // 1 hour
  await visionAnalysisQueue.clean(86400000, 50, 'failed'); // 24 hours

  logger.info('Old queue jobs cleaned up');
}

// Schedule cleanup every hour
setInterval(cleanupOldJobs, 3600000);

// ============================================
// GRACEFUL SHUTDOWN
// ============================================

async function gracefulShutdown() {
  logger.info('Shutting down vision analysis queue...');

  await worker.close();
  await visionAnalysisQueue.close();
  await queueEvents.close();
  await redisConnection.quit();

  logger.info('Vision analysis queue shut down gracefully');
}

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
