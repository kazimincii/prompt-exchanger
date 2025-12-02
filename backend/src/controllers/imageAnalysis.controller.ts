import { Request, Response } from 'express';
import { imageAnalysisService } from '../services/imageAnalysis.service';
import { logger } from '../utils/logger';

// Extend Request to include multer file
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

// ============================================
// IMAGE ANALYSIS CONTROLLER
// ============================================

/**
 * Analyze a single image from a URL or uploaded file
 */
export async function analyzeImage(req: MulterRequest, res: Response) {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { imageUrl } = req.body;
    const file = req.file;

    if (!imageUrl && !file) {
      return res.status(400).json({ error: 'Image URL or file is required' });
    }

    const result = await imageAnalysisService.analyzeImage({
      userId,
      imageUrl,
      file,
    });

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    logger.error('Analyze image error:', error);
    res.status(500).json({ error: 'Failed to analyze image' });
  }
}

/**
 * Analyze a batch of images from URLs
 */
export async function analyzeImageBatch(req: Request, res: Response) {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { imageUris } = req.body; // Expecting an array of image URLs or data URIs

    if (!Array.isArray(imageUris) || imageUris.length === 0) {
      return res.status(400).json({ error: 'An array of imageUris is required' });
    }
    
    if (imageUris.length > 5) {
        return res.status(400).json({ error: 'Cannot process more than 5 images at a time' });
    }

    const results = await imageAnalysisService.analyzeImageBatch({
      userId,
      imageUris,
    });

    res.status(200).json({ success: true, data: results });
  } catch (error) {
    logger.error('Batch analyze image error:', error);
    res.status(500).json({ error: 'Failed to analyze image batch' });
  }
}
