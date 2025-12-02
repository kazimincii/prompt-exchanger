import { Request, Response, NextFunction } from 'express';
import trendingService from '../services/trending.service';
import { logger } from '../utils/logger';

/**
 * Get trending content
 */
export const getTrending = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      type = 'all',
      timeRange = 'day',
      limit = 20,
      offset = 0,
      category,
    } = req.query;

    const items = await trendingService.getTrendingContent({
      type: type as 'template' | 'image' | 'prompt' | 'video' | 'all',
      timeRange: timeRange as 'hour' | 'day' | 'week' | 'month' | 'all',
      limit: Number(limit),
      offset: Number(offset),
      category: category as string | undefined,
    });

    res.json({
      success: true,
      data: items,
      meta: {
        count: items.length,
        offset: Number(offset),
        limit: Number(limit),
      },
    });
  } catch (error) {
    logger.error('Error fetching trending content:', error);
    next(error);
  }
};

/**
 * Get hot content (last 24 hours)
 */
export const getHot = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { limit = 10 } = req.query;
    const items = await trendingService.getHotContent(Number(limit));

    res.json({
      success: true,
      data: items,
    });
  } catch (error) {
    logger.error('Error fetching hot content:', error);
    next(error);
  }
};

/**
 * Get weekly best content
 */
export const getWeeklyBest = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { limit = 10 } = req.query;
    const items = await trendingService.getWeeklyBest(Number(limit));

    res.json({
      success: true,
      data: items,
    });
  } catch (error) {
    logger.error('Error fetching weekly best:', error);
    next(error);
  }
};

/**
 * Get rising content (last hour)
 */
export const getRising = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { limit = 10 } = req.query;
    const items = await trendingService.getRisingContent(Number(limit));

    res.json({
      success: true,
      data: items,
    });
  } catch (error) {
    logger.error('Error fetching rising content:', error);
    next(error);
  }
};

/**
 * Record a view
 */
export const recordView = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { itemId, itemType } = req.body;
    const userId = req.user?.id;

    if (!itemId || !itemType) {
      res.status(400).json({
        success: false,
        error: 'itemId and itemType are required',
      });
      return;
    }

    await trendingService.recordView(itemId, itemType, userId);

    res.json({ success: true });
  } catch (error) {
    logger.error('Error recording view:', error);
    next(error);
  }
};

/**
 * Record a like
 */
export const recordLike = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { itemId, itemType } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        error: 'Authentication required',
      });
      return;
    }

    if (!itemId || !itemType) {
      res.status(400).json({
        success: false,
        error: 'itemId and itemType are required',
      });
      return;
    }

    await trendingService.recordLike(itemId, itemType, userId);

    res.json({ success: true });
  } catch (error) {
    logger.error('Error recording like:', error);
    next(error);
  }
};

/**
 * Record a share
 */
export const recordShare = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { itemId, itemType } = req.body;

    if (!itemId || !itemType) {
      res.status(400).json({
        success: false,
        error: 'itemId and itemType are required',
      });
      return;
    }

    await trendingService.recordShare(itemId, itemType);

    res.json({ success: true });
  } catch (error) {
    logger.error('Error recording share:', error);
    next(error);
  }
};

/**
 * Record a download
 */
export const recordDownload = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { itemId, itemType } = req.body;
    const userId = req.user?.id;

    if (!itemId || !itemType) {
      res.status(400).json({
        success: false,
        error: 'itemId and itemType are required',
      });
      return;
    }

    await trendingService.recordDownload(itemId, itemType, userId);

    res.json({ success: true });
  } catch (error) {
    logger.error('Error recording download:', error);
    next(error);
  }
};

/**
 * Record a rating
 */
export const recordRating = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { itemId, itemType, rating } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        error: 'Authentication required',
      });
      return;
    }

    if (!itemId || !itemType || rating === undefined) {
      res.status(400).json({
        success: false,
        error: 'itemId, itemType, and rating are required',
      });
      return;
    }

    if (rating < 1 || rating > 5) {
      res.status(400).json({
        success: false,
        error: 'Rating must be between 1 and 5',
      });
      return;
    }

    await trendingService.recordRating(itemId, itemType, userId, rating);

    res.json({ success: true });
  } catch (error) {
    logger.error('Error recording rating:', error);
    next(error);
  }
};

export default {
  getTrending,
  getHot,
  getWeeklyBest,
  getRising,
  recordView,
  recordLike,
  recordShare,
  recordDownload,
  recordRating,
};
