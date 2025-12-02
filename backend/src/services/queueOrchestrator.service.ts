import { Queue, Worker, Job, QueueEvents } from 'bullmq';
import { EventEmitter } from 'events';
import { logger } from '../utils/logger';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ============================================
// QUEUE ORCHESTRATOR
// ============================================

export interface QueueConfig {
  name: string;
  concurrency: number;
  priority?: number;
  retryAttempts?: number;
  retryDelay?: number;
}

export interface JobEventData {
  jobId: string;
  queueName: string;
  status: 'waiting' | 'active' | 'completed' | 'failed' | 'delayed' | 'stalled';
  progress?: number;
  result?: unknown;
  error?: string;
  timestamp: Date;
}

// Redis connection config
const redisConnection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  maxRetriesPerRequest: null,
};

// ============================================
// QUEUE ORCHESTRATOR CLASS
// ============================================

export class QueueOrchestrator extends EventEmitter {
  private queues: Map<string, Queue> = new Map();
  private workers: Map<string, Worker> = new Map();
  private queueEvents: Map<string, QueueEvents> = new Map();
  private static instance: QueueOrchestrator;

  private constructor() {
    super();
    this.setupDefaultQueues();
  }

  static getInstance(): QueueOrchestrator {
    if (!QueueOrchestrator.instance) {
      QueueOrchestrator.instance = new QueueOrchestrator();
    }
    return QueueOrchestrator.instance;
  }

  // ============================================
  // QUEUE SETUP
  // ============================================

  private setupDefaultQueues(): void {
    // Image generation queue
    this.createQueue({
      name: 'image-generation',
      concurrency: 5,
      priority: 1,
      retryAttempts: 3,
      retryDelay: 5000,
    });

    // Video generation queue
    this.createQueue({
      name: 'video-generation',
      concurrency: 2,
      priority: 2,
      retryAttempts: 2,
      retryDelay: 10000,
    });

    // Enhancement queue (upscale, background removal)
    this.createQueue({
      name: 'enhancement',
      concurrency: 3,
      priority: 3,
      retryAttempts: 2,
      retryDelay: 3000,
    });

    // Webhook/notification queue
    this.createQueue({
      name: 'notifications',
      concurrency: 10,
      priority: 5,
      retryAttempts: 5,
      retryDelay: 1000,
    });

    logger.info('Queue orchestrator initialized with default queues');
  }

  createQueue(config: QueueConfig): Queue {
    const { name, concurrency, retryAttempts = 3, retryDelay = 5000 } = config;

    // Create queue
    const queue = new Queue(name, {
      connection: redisConnection,
      defaultJobOptions: {
        attempts: retryAttempts,
        backoff: {
          type: 'exponential',
          delay: retryDelay,
        },
        removeOnComplete: {
          age: 24 * 3600, // 24 hours
          count: 1000,
        },
        removeOnFail: {
          age: 7 * 24 * 3600, // 7 days
        },
      },
    });

    // Create queue events for monitoring
    const events = new QueueEvents(name, { connection: redisConnection });

    // Setup event listeners
    events.on('completed', async ({ jobId, returnvalue }) => {
      this.emitJobEvent({
        jobId,
        queueName: name,
        status: 'completed',
        result: returnvalue,
        timestamp: new Date(),
      });
      await this.triggerWebhook(jobId, name, 'completed', returnvalue);
    });

    events.on('failed', async ({ jobId, failedReason }) => {
      this.emitJobEvent({
        jobId,
        queueName: name,
        status: 'failed',
        error: failedReason,
        timestamp: new Date(),
      });
      await this.triggerWebhook(jobId, name, 'failed', { error: failedReason });
    });

    events.on('progress', ({ jobId, data }) => {
      this.emitJobEvent({
        jobId,
        queueName: name,
        status: 'active',
        progress: typeof data === 'number' ? data : (data as { progress: number })?.progress,
        timestamp: new Date(),
      });
    });

    events.on('stalled', ({ jobId }) => {
      logger.warn(`Job ${jobId} in queue ${name} has stalled`);
      this.emitJobEvent({
        jobId,
        queueName: name,
        status: 'stalled',
        timestamp: new Date(),
      });
    });

    this.queues.set(name, queue);
    this.queueEvents.set(name, events);

    logger.info(`Queue created: ${name} (concurrency: ${concurrency})`);

    return queue;
  }

  // ============================================
  // JOB MANAGEMENT
  // ============================================

  async addJob<T>(
    queueName: string,
    jobName: string,
    data: T,
    options?: {
      priority?: number;
      delay?: number;
      jobId?: string;
      clientRequestId?: string; // For idempotency
    }
  ): Promise<Job<T>> {
    const queue = this.queues.get(queueName);
    if (!queue) {
      throw new Error(`Queue ${queueName} not found`);
    }

    // Idempotency check
    if (options?.clientRequestId) {
      const existingJob = await this.findJobByClientRequestId(queueName, options.clientRequestId);
      if (existingJob) {
        logger.info(`Duplicate job detected for clientRequestId: ${options.clientRequestId}`);
        return existingJob as Job<T>;
      }
    }

    const job = await queue.add(jobName, data, {
      priority: options?.priority,
      delay: options?.delay,
      jobId: options?.jobId || options?.clientRequestId,
    });

    logger.info(`Job added to queue ${queueName}:`, {
      jobId: job.id,
      name: jobName,
      clientRequestId: options?.clientRequestId,
    });

    return job;
  }

  private async findJobByClientRequestId(queueName: string, clientRequestId: string): Promise<Job | null> {
    const queue = this.queues.get(queueName);
    if (!queue) return null;

    try {
      const job = await queue.getJob(clientRequestId);
      return job || null;
    } catch {
      return null;
    }
  }

  async getJobStatus(queueName: string, jobId: string): Promise<{
    id: string;
    state: string;
    progress: number;
    data: unknown;
    result: unknown;
    error?: string;
    attempts: number;
  } | null> {
    const queue = this.queues.get(queueName);
    if (!queue) return null;

    const job = await queue.getJob(jobId);
    if (!job) return null;

    const state = await job.getState();

    return {
      id: job.id!,
      state,
      progress: typeof job.progress === 'number' ? job.progress : 0,
      data: job.data,
      result: job.returnvalue,
      error: job.failedReason,
      attempts: job.attemptsMade,
    };
  }

  async cancelJob(queueName: string, jobId: string): Promise<boolean> {
    const queue = this.queues.get(queueName);
    if (!queue) return false;

    const job = await queue.getJob(jobId);
    if (!job) return false;

    await job.remove();
    logger.info(`Job ${jobId} cancelled from queue ${queueName}`);

    return true;
  }

  // ============================================
  // QUEUE STATISTICS
  // ============================================

  async getQueueStats(queueName?: string): Promise<Record<string, {
    waiting: number;
    active: number;
    completed: number;
    failed: number;
    delayed: number;
    paused: boolean;
  }>> {
    const stats: Record<string, {
      waiting: number;
      active: number;
      completed: number;
      failed: number;
      delayed: number;
      paused: boolean;
    }> = {};

    const queuesToCheck = queueName
      ? [this.queues.get(queueName)!].filter(Boolean)
      : Array.from(this.queues.values());

    for (const queue of queuesToCheck) {
      const [waiting, active, completed, failed, delayed, paused] = await Promise.all([
        queue.getWaitingCount(),
        queue.getActiveCount(),
        queue.getCompletedCount(),
        queue.getFailedCount(),
        queue.getDelayedCount(),
        queue.isPaused(),
      ]);

      stats[queue.name] = { waiting, active, completed, failed, delayed, paused };
    }

    return stats;
  }

  // ============================================
  // WEBHOOKS
  // ============================================

  private async triggerWebhook(
    jobId: string,
    queueName: string,
    event: string,
    data: unknown
  ): Promise<void> {
    try {
      // Get job's webhook URL from database if exists
      const job = await prisma.job.findUnique({
        where: { id: jobId },
        select: { 
          userId: true,
          // webhookUrl: true // Add this field to schema if needed
        },
      });

      if (!job) return;

      // Add to notification queue
      const notificationQueue = this.queues.get('notifications');
      if (notificationQueue) {
        await notificationQueue.add('job-event', {
          jobId,
          queueName,
          event,
          data,
          userId: job.userId,
          timestamp: new Date().toISOString(),
        });
      }
    } catch (error) {
      logger.error('Failed to trigger webhook:', error);
    }
  }

  // ============================================
  // EVENT EMISSION
  // ============================================

  private emitJobEvent(event: JobEventData): void {
    this.emit('job-event', event);
    this.emit(`job:${event.jobId}`, event);
    this.emit(`queue:${event.queueName}:${event.status}`, event);
  }

  // ============================================
  // WORKER MANAGEMENT
  // ============================================

  registerWorker<T, R>(
    queueName: string,
    processor: (job: Job<T>) => Promise<R>,
    options?: { concurrency?: number }
  ): Worker<T, R> {
    const worker = new Worker<T, R>(
      queueName,
      processor,
      {
        connection: redisConnection,
        concurrency: options?.concurrency || 5,
      }
    );

    worker.on('completed', (job) => {
      logger.info(`Worker completed job ${job.id} in ${queueName}`);
    });

    worker.on('failed', (job, err) => {
      logger.error(`Worker failed job ${job?.id} in ${queueName}:`, err);
    });

    this.workers.set(queueName, worker);
    logger.info(`Worker registered for queue: ${queueName}`);

    return worker;
  }

  // ============================================
  // CLEANUP
  // ============================================

  async close(): Promise<void> {
    logger.info('Shutting down queue orchestrator...');

    // Close workers
    for (const [name, worker] of this.workers) {
      await worker.close();
      logger.info(`Worker closed: ${name}`);
    }

    // Close queue events
    for (const [name, events] of this.queueEvents) {
      await events.close();
      logger.info(`Queue events closed: ${name}`);
    }

    // Close queues
    for (const [name, queue] of this.queues) {
      await queue.close();
      logger.info(`Queue closed: ${name}`);
    }

    logger.info('Queue orchestrator shutdown complete');
  }
}

// Export singleton
export const queueOrchestrator = QueueOrchestrator.getInstance();

// Graceful shutdown
process.on('SIGTERM', async () => {
  await queueOrchestrator.close();
});
