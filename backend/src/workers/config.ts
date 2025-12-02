/**
 * Worker Configuration
 * 
 * Defines configuration for image and video generation workers.
 * 
 * @module workers/config
 */

// ============================================
// TYPES
// ============================================

export interface WorkerConfig {
  name: string;
  queueName: string;
  concurrency: number;
  maxRetries: number;
  retryDelay: number;
  backoffType: 'exponential' | 'fixed';
  timeout: number;
  removeOnComplete: {
    age: number;
    count: number;
  };
  removeOnFail: {
    age: number;
  };
}

// ============================================
// REDIS CONNECTION
// ============================================

export const redisConnection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  maxRetriesPerRequest: null,
};

// ============================================
// WORKER CONFIGURATIONS
// ============================================

/**
 * Image generation worker configuration.
 * - Concurrency: 5 parallel jobs
 * - Retries: 3 with exponential backoff
 * - Timeout: 5 minutes per job
 */
export const imageWorkerConfig: WorkerConfig = {
  name: 'image-worker',
  queueName: 'image-generation',
  concurrency: 5,
  maxRetries: 3,
  retryDelay: 5000, // 5 seconds initial delay
  backoffType: 'exponential',
  timeout: 5 * 60 * 1000, // 5 minutes
  removeOnComplete: {
    age: 24 * 60 * 60, // 24 hours
    count: 1000
  },
  removeOnFail: {
    age: 7 * 24 * 60 * 60 // 7 days
  }
};

/**
 * Video generation worker configuration.
 * - Concurrency: 2 parallel jobs (video is resource-intensive)
 * - Retries: 3 with exponential backoff
 * - Timeout: 15 minutes per job
 */
export const videoWorkerConfig: WorkerConfig = {
  name: 'video-worker',
  queueName: 'video-generation',
  concurrency: 2,
  maxRetries: 3,
  retryDelay: 10000, // 10 seconds initial delay
  backoffType: 'exponential',
  timeout: 15 * 60 * 1000, // 15 minutes
  removeOnComplete: {
    age: 24 * 60 * 60, // 24 hours
    count: 500
  },
  removeOnFail: {
    age: 7 * 24 * 60 * 60 // 7 days
  }
};

/**
 * Enhancement worker configuration (upscale, background removal).
 */
export const enhancementWorkerConfig: WorkerConfig = {
  name: 'enhancement-worker',
  queueName: 'enhancement',
  concurrency: 3,
  maxRetries: 2,
  retryDelay: 3000,
  backoffType: 'exponential',
  timeout: 3 * 60 * 1000, // 3 minutes
  removeOnComplete: {
    age: 24 * 60 * 60,
    count: 1000
  },
  removeOnFail: {
    age: 3 * 24 * 60 * 60 // 3 days
  }
};

/**
 * Notification worker configuration.
 */
export const notificationWorkerConfig: WorkerConfig = {
  name: 'notification-worker',
  queueName: 'notifications',
  concurrency: 10,
  maxRetries: 5,
  retryDelay: 1000,
  backoffType: 'exponential',
  timeout: 30 * 1000, // 30 seconds
  removeOnComplete: {
    age: 1 * 60 * 60, // 1 hour
    count: 5000
  },
  removeOnFail: {
    age: 24 * 60 * 60 // 1 day
  }
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Gets BullMQ job options from worker config.
 */
export function getJobOptions(config: WorkerConfig) {
  return {
    attempts: config.maxRetries,
    backoff: {
      type: config.backoffType,
      delay: config.retryDelay
    },
    removeOnComplete: config.removeOnComplete,
    removeOnFail: config.removeOnFail
  };
}

/**
 * Gets BullMQ worker options from worker config.
 */
export function getWorkerOptions(config: WorkerConfig) {
  return {
    connection: redisConnection,
    concurrency: config.concurrency,
    lockDuration: config.timeout
  };
}

export default {
  image: imageWorkerConfig,
  video: videoWorkerConfig,
  enhancement: enhancementWorkerConfig,
  notification: notificationWorkerConfig
};
