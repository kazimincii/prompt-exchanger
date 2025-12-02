import { Queue, Job, QueueEvents } from 'bullmq';
import Redis from 'ioredis';
import { logger } from '../utils/logger';

// Redis connection
const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

// Queue names
export const QUEUE_NAMES = {
  IMAGE_GENERATION: 'image-generation',
  VIDEO_GENERATION: 'video-generation',
  EMAIL: 'email',
  NOTIFICATION: 'notification',
  ANALYTICS: 'analytics',
} as const;

// Job types
export enum JobType {
  GENERATE_IMAGE = 'GENERATE_IMAGE',
  GENERATE_VIDEO = 'GENERATE_VIDEO',
  SEND_EMAIL = 'SEND_EMAIL',
  SEND_NOTIFICATION = 'SEND_NOTIFICATION',
  TRACK_ANALYTICS = 'TRACK_ANALYTICS',
}

// Job status
export enum JobStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  RETRYING = 'RETRYING',
}

// Job data interfaces
export interface ImageGenerationJobData {
  userId: string;
  prompt: string;
  provider: 'midjourney' | 'dalle' | 'stable-diffusion' | 'flux';
  settings?: {
    width?: number;
    height?: number;
    steps?: number;
    cfgScale?: number;
    seed?: number;
    negativePrompt?: string;
    style?: string;
  };
  priority?: number;
}

export interface VideoGenerationJobData {
  userId: string;
  prompt: string;
  provider: 'runway' | 'pika' | 'sora';
  settings?: {
    duration?: number;
    fps?: number;
    resolution?: string;
    style?: string;
  };
}

export interface EmailJobData {
  to: string;
  subject: string;
  template: string;
  data: Record<string, unknown>;
}

export interface NotificationJobData {
  userId: string;
  type: 'push' | 'in-app';
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

// Default job options
const defaultJobOptions = {
  attempts: 3,
  backoff: {
    type: 'exponential' as const,
    delay: 1000,
  },
  removeOnComplete: {
    age: 24 * 60 * 60, // 24 hours
    count: 1000,
  },
  removeOnFail: {
    age: 7 * 24 * 60 * 60, // 7 days
  },
};

// Create queues
export const imageGenerationQueue = new Queue<ImageGenerationJobData>(
  QUEUE_NAMES.IMAGE_GENERATION,
  {
    connection,
    defaultJobOptions: {
      ...defaultJobOptions,
      attempts: 5,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
    },
  }
);

export const videoGenerationQueue = new Queue<VideoGenerationJobData>(
  QUEUE_NAMES.VIDEO_GENERATION,
  {
    connection,
    defaultJobOptions: {
      ...defaultJobOptions,
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000,
      },
    },
  }
);

export const emailQueue = new Queue<EmailJobData>(QUEUE_NAMES.EMAIL, {
  connection,
  defaultJobOptions,
});

export const notificationQueue = new Queue<NotificationJobData>(
  QUEUE_NAMES.NOTIFICATION,
  {
    connection,
    defaultJobOptions,
  }
);

// Queue events for monitoring
export const imageQueueEvents = new QueueEvents(QUEUE_NAMES.IMAGE_GENERATION, {
  connection,
});

imageQueueEvents.on('completed', ({ jobId, returnvalue }) => {
  logger.info(`Image generation job ${jobId} completed`, { result: returnvalue });
});

imageQueueEvents.on('failed', ({ jobId, failedReason }) => {
  logger.error(`Image generation job ${jobId} failed`, { reason: failedReason });
});

imageQueueEvents.on('progress', ({ jobId, data }) => {
  logger.debug(`Image generation job ${jobId} progress`, { data });
});

// Helper functions
export async function addImageGenerationJob(
  data: ImageGenerationJobData,
  options?: { priority?: number; delay?: number }
): Promise<Job<ImageGenerationJobData>> {
  const job = await imageGenerationQueue.add(JobType.GENERATE_IMAGE, data, {
    priority: options?.priority || data.priority || 10,
    delay: options?.delay,
  });

  logger.info('Image generation job added', {
    jobId: job.id,
    userId: data.userId,
    provider: data.provider,
  });

  return job;
}

export async function addVideoGenerationJob(
  data: VideoGenerationJobData,
  options?: { priority?: number; delay?: number }
): Promise<Job<VideoGenerationJobData>> {
  const job = await videoGenerationQueue.add(JobType.GENERATE_VIDEO, data, {
    priority: options?.priority || 10,
    delay: options?.delay,
  });

  logger.info('Video generation job added', {
    jobId: job.id,
    userId: data.userId,
    provider: data.provider,
  });

  return job;
}

export async function addEmailJob(data: EmailJobData): Promise<Job<EmailJobData>> {
  const job = await emailQueue.add(JobType.SEND_EMAIL, data);
  logger.info('Email job added', { jobId: job.id, to: data.to });
  return job;
}

export async function addNotificationJob(
  data: NotificationJobData
): Promise<Job<NotificationJobData>> {
  const job = await notificationQueue.add(JobType.SEND_NOTIFICATION, data);
  logger.info('Notification job added', { jobId: job.id, userId: data.userId });
  return job;
}

// Get job status
export async function getJobStatus(
  queueName: string,
  jobId: string
): Promise<{
  status: JobStatus;
  progress?: number;
  result?: unknown;
  error?: string;
  attempts?: number;
  processedOn?: Date;
  finishedOn?: Date;
} | null> {
  let queue: Queue;

  switch (queueName) {
    case QUEUE_NAMES.IMAGE_GENERATION:
      queue = imageGenerationQueue;
      break;
    case QUEUE_NAMES.VIDEO_GENERATION:
      queue = videoGenerationQueue;
      break;
    case QUEUE_NAMES.EMAIL:
      queue = emailQueue;
      break;
    case QUEUE_NAMES.NOTIFICATION:
      queue = notificationQueue;
      break;
    default:
      return null;
  }

  const job = await queue.getJob(jobId);
  if (!job) return null;

  const state = await job.getState();
  const progress = job.progress as number | undefined;

  let status: JobStatus;
  switch (state) {
    case 'waiting':
    case 'delayed':
      status = JobStatus.PENDING;
      break;
    case 'active':
      status = JobStatus.PROCESSING;
      break;
    case 'completed':
      status = JobStatus.COMPLETED;
      break;
    case 'failed':
      status = job.attemptsMade < (job.opts.attempts || 3)
        ? JobStatus.RETRYING
        : JobStatus.FAILED;
      break;
    default:
      status = JobStatus.PENDING;
  }

  return {
    status,
    progress,
    result: job.returnvalue,
    error: job.failedReason,
    attempts: job.attemptsMade,
    processedOn: job.processedOn ? new Date(job.processedOn) : undefined,
    finishedOn: job.finishedOn ? new Date(job.finishedOn) : undefined,
  };
}

// Get queue stats
export async function getQueueStats(queueName: string) {
  let queue: Queue;

  switch (queueName) {
    case QUEUE_NAMES.IMAGE_GENERATION:
      queue = imageGenerationQueue;
      break;
    case QUEUE_NAMES.VIDEO_GENERATION:
      queue = videoGenerationQueue;
      break;
    case QUEUE_NAMES.EMAIL:
      queue = emailQueue;
      break;
    case QUEUE_NAMES.NOTIFICATION:
      queue = notificationQueue;
      break;
    default:
      return null;
  }

  const [waiting, active, completed, failed, delayed] = await Promise.all([
    queue.getWaitingCount(),
    queue.getActiveCount(),
    queue.getCompletedCount(),
    queue.getFailedCount(),
    queue.getDelayedCount(),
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

// Pause/Resume queues
export async function pauseQueue(queueName: string): Promise<void> {
  let queue: Queue;

  switch (queueName) {
    case QUEUE_NAMES.IMAGE_GENERATION:
      queue = imageGenerationQueue;
      break;
    case QUEUE_NAMES.VIDEO_GENERATION:
      queue = videoGenerationQueue;
      break;
    default:
      throw new Error(`Unknown queue: ${queueName}`);
  }

  await queue.pause();
  logger.info(`Queue ${queueName} paused`);
}

export async function resumeQueue(queueName: string): Promise<void> {
  let queue: Queue;

  switch (queueName) {
    case QUEUE_NAMES.IMAGE_GENERATION:
      queue = imageGenerationQueue;
      break;
    case QUEUE_NAMES.VIDEO_GENERATION:
      queue = videoGenerationQueue;
      break;
    default:
      throw new Error(`Unknown queue: ${queueName}`);
  }

  await queue.resume();
  logger.info(`Queue ${queueName} resumed`);
}

// Clean up old jobs
export async function cleanupQueues(): Promise<void> {
  const limit = 1000; // Max jobs to remove at once

  await Promise.all([
    imageGenerationQueue.clean(7 * 24 * 60 * 60 * 1000, limit, 'completed'),
    imageGenerationQueue.clean(30 * 24 * 60 * 60 * 1000, limit, 'failed'),
    videoGenerationQueue.clean(7 * 24 * 60 * 60 * 1000, limit, 'completed'),
    videoGenerationQueue.clean(30 * 24 * 60 * 60 * 1000, limit, 'failed'),
    emailQueue.clean(24 * 60 * 60 * 1000, limit, 'completed'),
    notificationQueue.clean(24 * 60 * 60 * 1000, limit, 'completed'),
  ]);

  logger.info('Queue cleanup completed');
}

// Graceful shutdown
export async function closeQueues(): Promise<void> {
  await Promise.all([
    imageGenerationQueue.close(),
    videoGenerationQueue.close(),
    emailQueue.close(),
    notificationQueue.close(),
    imageQueueEvents.close(),
    connection.quit(),
  ]);

  logger.info('All queues closed');
}

export default {
  imageGenerationQueue,
  videoGenerationQueue,
  emailQueue,
  notificationQueue,
  addImageGenerationJob,
  addVideoGenerationJob,
  addEmailJob,
  addNotificationJob,
  getJobStatus,
  getQueueStats,
  pauseQueue,
  resumeQueue,
  cleanupQueues,
  closeQueues,
  QUEUE_NAMES,
  JobType,
  JobStatus,
};
