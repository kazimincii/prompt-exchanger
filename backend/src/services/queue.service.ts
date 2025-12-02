/**
 * Queue Service
 * 
 * High-level interface for job queue operations.
 * Wraps QueueOrchestrator with typed methods for image/video generation.
 * 
 * @module services/queue
 */

import { queueOrchestrator } from './queueOrchestrator.service';
import { logger } from '../utils/logger';

// ============================================
// TYPES
// ============================================

export interface ImageJobData {
  userId: string;
  prompt: string;
  negativePrompt?: string;
  provider: string;
  model?: string;
  width?: number;
  height?: number;
  steps?: number;
  seed?: number;
  requestId?: string;
  webhookUrl?: string;
}

export interface VideoJobData {
  userId: string;
  prompt: string;
  negativePrompt?: string;
  provider: string;
  model?: string;
  duration?: number;
  fps?: number;
  width?: number;
  height?: number;
  requestId?: string;
  webhookUrl?: string;
}

export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'delayed';

export interface JobStatusResult {
  id: string;
  status: JobStatus;
  progress: number;
  data?: unknown;
  result?: unknown;
  error?: string;
  attempts: number;
  createdAt?: Date;
}

// ============================================
// QUEUE SERVICE
// ============================================

class QueueService {
  private readonly IMAGE_QUEUE = 'image-generation';
  private readonly VIDEO_QUEUE = 'video-generation';


  /**
   * Adds an image generation job to the queue.
   * 
   * @param data - Image job data
   * @returns Job ID for status tracking
   */
  async addImageJob(data: ImageJobData): Promise<string> {
    const job = await queueOrchestrator.addJob<ImageJobData>(
      this.IMAGE_QUEUE,
      'generate-image',
      data,
      {
        clientRequestId: data.requestId,
        priority: 1
      }
    );

    logger.info('Image job added to queue', {
      jobId: job.id,
      userId: data.userId,
      provider: data.provider,
      requestId: data.requestId
    });

    return job.id!;
  }

  /**
   * Adds a video generation job to the queue.
   * 
   * @param data - Video job data
   * @returns Job ID for status tracking
   */
  async addVideoJob(data: VideoJobData): Promise<string> {
    const job = await queueOrchestrator.addJob<VideoJobData>(
      this.VIDEO_QUEUE,
      'generate-video',
      data,
      {
        clientRequestId: data.requestId,
        priority: 2
      }
    );

    logger.info('Video job added to queue', {
      jobId: job.id,
      userId: data.userId,
      provider: data.provider,
      requestId: data.requestId
    });

    return job.id!;
  }

  /**
   * Gets the current status of a job.
   * 
   * @param jobId - The job ID
   * @param queueName - Optional queue name (defaults to image-generation)
   * @returns Job status or null if not found
   */
  async getJobStatus(jobId: string, queueName?: string): Promise<JobStatusResult | null> {
    // Try image queue first, then video queue
    const queues = queueName 
      ? [queueName] 
      : [this.IMAGE_QUEUE, this.VIDEO_QUEUE];

    for (const queue of queues) {
      const status = await queueOrchestrator.getJobStatus(queue, jobId);
      
      if (status) {
        return {
          id: status.id,
          status: this.mapState(status.state),
          progress: status.progress,
          data: status.data,
          result: status.result,
          error: status.error,
          attempts: status.attempts
        };
      }
    }

    return null;
  }

  /**
   * Maps BullMQ state to our JobStatus type.
   */
  private mapState(state: string): JobStatus {
    switch (state) {
      case 'waiting':
      case 'prioritized':
        return 'pending';
      case 'active':
        return 'processing';
      case 'completed':
        return 'completed';
      case 'failed':
        return 'failed';
      case 'delayed':
        return 'delayed';
      default:
        return 'pending';
    }
  }

  /**
   * Cancels a job if it hasn't started processing.
   * 
   * @param jobId - The job ID
   * @param queueName - Optional queue name
   * @returns True if cancelled successfully
   */
  async cancelJob(jobId: string, queueName?: string): Promise<boolean> {
    const queues = queueName 
      ? [queueName] 
      : [this.IMAGE_QUEUE, this.VIDEO_QUEUE];

    for (const queue of queues) {
      const cancelled = await queueOrchestrator.cancelJob(queue, jobId);
      if (cancelled) {
        logger.info('Job cancelled', { jobId, queue });
        return true;
      }
    }

    return false;
  }

  /**
   * Gets queue statistics.
   */
  async getQueueStats() {
    return queueOrchestrator.getQueueStats();
  }

  /**
   * Gets image queue statistics.
   */
  async getImageQueueStats() {
    return queueOrchestrator.getQueueStats(this.IMAGE_QUEUE);
  }

  /**
   * Gets video queue statistics.
   */
  async getVideoQueueStats() {
    return queueOrchestrator.getQueueStats(this.VIDEO_QUEUE);
  }
}

// Export singleton
export const queueService = new QueueService();
export default queueService;
