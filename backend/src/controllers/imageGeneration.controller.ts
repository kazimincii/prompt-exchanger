import { Request, Response } from 'express';
import { imageGenerationService } from '../services/imageGeneration.service';
import { logger } from '../utils/logger';

// ============================================
// IMAGE GENERATION CONTROLLER
// ============================================

/**
 * Generate image from prompt
 */
export async function generateImage(req: Request, res: Response) {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { prompt, provider, width, height, aspectRatio, quality, promptConfig } = req.body;

    // Validate required fields
    if (!prompt || !provider) {
      return res.status(400).json({ error: 'Prompt and provider are required' });
    }

    // Validate provider
    if (!['FLUX', 'MIDJOURNEY', 'GEMINI', 'KLING'].includes(provider)) {
      return res.status(400).json({ error: 'Invalid provider' });
    }

    const result = await imageGenerationService.enqueueImageGeneration({
      userId,
      prompt,
      provider,
      width,
      height,
      aspectRatio,
      quality,
      promptConfig,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error('Generate image error:', error);

    if (error instanceof Error) {
      if (error.message === 'Insufficient credits') {
        return res.status(402).json({ error: 'Insufficient credits' });
      }
      return res.status(500).json({ error: error.message });
    }

    res.status(500).json({ error: 'Failed to generate image' });
  }
}

/**
 * Get user's generated images
 */
export async function getUserImages(req: Request, res: Response) {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const limit = parseInt(req.query.limit as string) || 20;
    const offset = parseInt(req.query.offset as string) || 0;

    const result = await imageGenerationService.getUserImages(userId, limit, offset);

    res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    logger.error('Get user images error:', error);
    res.status(500).json({ error: 'Failed to fetch images' });
  }
}

/**
 * Get image by ID
 */
export async function getImage(req: Request, res: Response) {
  try {
    const userId = req.user?.userId;
    const { imageId } = req.params;

    if (!imageId) {
      return res.status(400).json({ error: 'Image ID is required' });
    }

    const image = await imageGenerationService.getImage(imageId, userId);

    res.status(200).json({
      success: true,
      data: image,
    });
  } catch (error) {
    logger.error('Get image error:', error);

    if (error instanceof Error) {
      if (error.message === 'Image not found') {
        return res.status(404).json({ error: 'Image not found' });
      }
      if (error.message === 'Access denied') {
        return res.status(403).json({ error: 'Access denied' });
      }
    }

    res.status(500).json({ error: 'Failed to fetch image' });
  }
}

/**
 * Delete image
 */
export async function deleteImage(req: Request, res: Response) {
  try {
    const userId = req.user?.userId;
    const { imageId } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!imageId) {
      return res.status(400).json({ error: 'Image ID is required' });
    }

    await imageGenerationService.deleteImage(imageId, userId);

    res.status(200).json({
      success: true,
      message: 'Image deleted successfully',
    });
  } catch (error) {
    logger.error('Delete image error:', error);

    if (error instanceof Error && error.message === 'Access denied') {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.status(500).json({ error: 'Failed to delete image' });
  }
}
