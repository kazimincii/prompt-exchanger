/* eslint-disable */
import { Router } from 'express';
import { authenticateApiKey } from '../middleware/apiKey.middleware';
import { generalLimiter } from '../middleware/rateLimiter.middleware';
import { analyzeImage, analyzeImageBatch } from '../controllers/imageAnalysis.controller';
import { promptBuilderController } from '../controllers/promptBuilder.controller';
import { collectionsController } from '../controllers/collections.controller';

const router = Router();

// Apply API key middleware to all routes
router.use(authenticateApiKey);

// Apply rate limiting
router.use(generalLimiter);

// ============================================
// PROMPT ROUTES (API Key Protected)
// ============================================
router.post('/prompts/generate', (req, res, next) => promptBuilderController.generatePrompt(req as any, res, next));
router.get('/prompts/history', (req, res, next) => promptBuilderController.getPromptHistory(req as any, res, next));

// ============================================
// COLLECTION ROUTES (API Key Protected)
// ============================================
router.post('/collections', (req, res) => collectionsController.createCollection(req, res));
router.get('/collections', (req, res) => collectionsController.getCollections(req, res));
router.get('/collections/:id', (req, res) => collectionsController.getCollectionById(req, res));
router.put('/collections/:id', (req, res) => collectionsController.updateCollection(req, res));
router.delete('/collections/:id', (req, res) => collectionsController.deleteCollection(req, res));

// ============================================
// IMAGE ANALYSIS ROUTES (API Key Protected)
// ============================================
router.post('/image/analyze', analyzeImage);
router.post('/image/batch', analyzeImageBatch);

export default router;
