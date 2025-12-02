/**
 * Vision Queue Controller
 * REST endpoints for vision analysis queue management
 */

import { Request, Response } from 'express';
import { logger } from '../utils/logger';
import {
  queueImageAnalysis,
  queueBatchAnalysis,
  getJobStatus,
  getQueueStats,
} from '../queues/visionAnalysis.queue';
import { getVisionCache } from '../cache/visionCache';

// ============================================
// QUEUE ENDPOINTS
// ============================================

/**
 * Queue single image analysis
 */
export const queueSingleAnalysis = async (req: Request, res: Response) => {
  try {
    const { userId, imageUrl, options, callbackUrl, priority } = req.body;
    const file = req.file;

    if (!userId) {
      return res.status(400).json({
        error: 'userId is required',
      });
    }

    if (!file && !imageUrl) {
      return res.status(400).json({
        error: 'Either file or imageUrl is required',
      });
    }

    // Check cache first if image buffer available
    if (file) {
      const cache = getVisionCache();
      const cached = await cache.get(file.buffer);

      if (cached) {
        logger.info('Returning cached analysis result');
        return res.json({
          cached: true,
          result: cached,
        });
      }
    }

    // Queue the job
    const job = await queueImageAnalysis(
      {
        userId,
        imageUrl,
        imageBuffer: file?.buffer,
        filename: file?.originalname || imageUrl || 'unknown',
        options,
        callbackUrl,
      },
      priority
    );

    res.json({
      jobId: job.id,
      status: 'queued',
      message: 'Image analysis job queued successfully',
    });
  } catch (error: any) {
    logger.error('Failed to queue image analysis', { error: error.message });
    res.status(500).json({
      error: 'Failed to queue analysis',
      details: error.message,
    });
  }
};

/**
 * Queue batch image analysis
 */
export const queueBatchImageAnalysis = async (req: Request, res: Response) => {
  try {
    const { userId, batchId, options, callbackUrl } = req.body;
    const files = req.files as Express.Multer.File[];

    if (!userId) {
      return res.status(400).json({
        error: 'userId is required',
      });
    }

    if (!files || files.length === 0) {
      return res.status(400).json({
        error: 'At least one image file is required',
      });
    }

    // Prepare jobs
    const jobData = files.map((file) => ({
      userId,
      imageBuffer: file.buffer,
      filename: file.originalname,
      options,
      callbackUrl,
    }));

    // Queue batch
    const jobs = await queueBatchAnalysis(jobData, batchId);

    res.json({
      batchId,
      jobIds: jobs.map((j) => j.id),
      count: jobs.length,
      status: 'queued',
      message: 'Batch image analysis queued successfully',
    });
  } catch (error: any) {
    logger.error('Failed to queue batch analysis', { error: error.message });
    res.status(500).json({
      error: 'Failed to queue batch analysis',
      details: error.message,
    });
  }
};

/**
 * Get job status
 */
export const getJobStatusEndpoint = async (req: Request, res: Response) => {
  try {
    const { jobId } = req.params;

    const status = await getJobStatus(jobId);

    if (!status) {
      return res.status(404).json({
        error: 'Job not found',
      });
    }

    res.json(status);
  } catch (error: any) {
    logger.error('Failed to get job status', { error: error.message });
    res.status(500).json({
      error: 'Failed to get job status',
      details: error.message,
    });
  }
};

/**
 * Get queue statistics
 */
export const getQueueStatsEndpoint = async (_req: Request, res: Response) => {
  try {
    const stats = await getQueueStats();

    res.json(stats);
  } catch (error: any) {
    logger.error('Failed to get queue stats', { error: error.message });
    res.status(500).json({
      error: 'Failed to get queue stats',
      details: error.message,
    });
  }
};

/**
 * Get cache statistics
 */
export const getCacheStatsEndpoint = async (_req: Request, res: Response) => {
  try {
    const cache = getVisionCache();
    const stats = await cache.getStats();

    res.json(stats);
  } catch (error: any) {
    logger.error('Failed to get cache stats', { error: error.message });
    res.status(500).json({
      error: 'Failed to get cache stats',
      details: error.message,
    });
  }
};

/**
 * Clear cache
 */
export const clearCacheEndpoint = async (_req: Request, res: Response) => {
  try {
    const cache = getVisionCache();
    await cache.clear();

    res.json({
      message: 'Cache cleared successfully',
    });
  } catch (error: any) {
    logger.error('Failed to clear cache', { error: error.message });
    res.status(500).json({
      error: 'Failed to clear cache',
      details: error.message,
    });
  }
};
