import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as imageController from '../controllers/imageGeneration.controller';
import * as analysisController from '../controllers/imageAnalysis.controller';
import { upload } from '../middleware/multer.middleware';
import { validateBody } from '../middleware/validation.middleware';
import { imageGenerateSchema } from '../schemas/image.schema';

const router = Router();

// ============================================
// IMAGE GENERATION ROUTES
// ============================================

/**
 * POST /api/images/generate
 * Generate image from prompt
 * Requires authentication
 */
router.post('/generate', authenticate, validateBody(imageGenerateSchema), imageController.generateImage);

/**
 * GET /api/images
 * Get user's generated images
 * Requires authentication
 */
router.get('/', authenticate, imageController.getUserImages);

/**
 * GET /api/images/:imageId
 * Get specific image by ID
 * Public for public images, requires auth for private
 */
router.get('/:imageId', imageController.getImage);

/**
 * DELETE /api/images/:imageId
 * Delete image
 * Requires authentication
 */
router.delete('/:imageId', authenticate, imageController.deleteImage);


// ============================================
// IMAGE ANALYSIS ROUTES
// ============================================

/**
 * POST /api/images/analyze
 * Analyze a single image from URL or upload
 * Requires authentication
 */
router.post('/analyze', authenticate, upload.single('image'), analysisController.analyzeImage);

/**
 * POST /api/images/analyze-batch
 * Analyze a batch of images from URLs
 * Requires authentication
 */
router.post('/analyze-batch', authenticate, analysisController.analyzeImageBatch);


export default router;
