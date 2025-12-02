/**
 * ===================================
 * BATCH GENERATION CONTROLLER
 * ===================================
 * Handles batch generation API requests
 */

import { Request, Response, NextFunction } from 'express';
import { batchGenerationService, BatchGenerationRequest } from '../services/batchGeneration.service';
import { logger } from '../utils/logger';

/**
 * Submit batch generation request
 */
export const submitBatch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { prompt, negativePrompt, variations, webhookUrl } = req.body;

    if (!prompt || !variations) {
      return res.status(400).json({
        error: 'Validation error',
        message: 'prompt and variations are required',
      });
    }

    const request: BatchGenerationRequest = {
      userId,
      prompt,
      negativePrompt,
      variations,
      webhookUrl,
    };

    const result = await batchGenerationService.submitBatch(request);

    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('Batch submission error:', error);
    next(error);
  }
};

/**
 * Get batch status and results
 */
export const getBatchStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.id;
    const { batchId } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const data = await batchGenerationService.getBatchStatus(batchId, userId);

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    logger.error('Get batch status error:', error);
    next(error);
  }
};

/**
 * Cancel batch
 */
export const cancelBatch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.id;
    const { batchId } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    await batchGenerationService.cancelBatch(batchId, userId);

    res.status(200).json({
      success: true,
      message: 'Batch cancelled successfully',
    });
  } catch (error) {
    logger.error('Cancel batch error:', error);
    next(error);
  }
};

/**
 * List user batches
 */
export const listBatches = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
    const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;

    const data = await batchGenerationService.listBatches(userId, { limit, offset });

    res.status(200).json({
      success: true,
      data: data.batches,
      pagination: data.pagination,
    });
  } catch (error) {
    logger.error('List batches error:', error);
    next(error);
  }
};
