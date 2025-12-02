/**
 * External Assets API Routes
 * 
 * PolyHaven, AmbientCG ve PromptHero API endpoint'leri
 */

import { Router, Request, Response } from 'express';
import { polyHavenClient } from '../services/polyHaven.service';
import { ambientCGClient } from '../services/ambientCG.service';
import { promptHeroClient } from '../services/promptHero.service';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

// ============================================
// POLY HAVEN ROUTES
// ============================================

/**
 * @route GET /api/assets/polyhaven/hdris
 * @desc Search HDRIs
 */
router.get('/polyhaven/hdris', asyncHandler(async (req: Request, res: Response) => {
  const { search, categories, limit, offset } = req.query;

  const results = await polyHavenClient.searchAssets({
    type: 'hdris',
    search: search as string,
    categories: categories ? (categories as string).split(',') : undefined,
    limit: limit ? parseInt(limit as string) : 20,
    offset: offset ? parseInt(offset as string) : 0,
  });

  res.json({
    success: true,
    data: results,
  });
}));

/**
 * @route GET /api/assets/polyhaven/textures
 * @desc Search textures
 */
router.get('/polyhaven/textures', asyncHandler(async (req: Request, res: Response) => {
  const { search, categories, limit, offset } = req.query;

  const results = await polyHavenClient.searchAssets({
    type: 'textures',
    search: search as string,
    categories: categories ? (categories as string).split(',') : undefined,
    limit: limit ? parseInt(limit as string) : 20,
    offset: offset ? parseInt(offset as string) : 0,
  });

  res.json({
    success: true,
    data: results,
  });
}));

/**
 * @route GET /api/assets/polyhaven/hdris/categories
 * @desc Get HDRI categories
 */
router.get('/polyhaven/hdris/categories', asyncHandler(async (_req: Request, res: Response) => {
  const categories = await polyHavenClient.getHDRICategories();

  res.json({
    success: true,
    data: categories,
  });
}));

/**
 * @route GET /api/assets/polyhaven/textures/categories
 * @desc Get texture categories
 */
router.get('/polyhaven/textures/categories', asyncHandler(async (_req: Request, res: Response) => {
  const categories = await polyHavenClient.getTextureCategories();

  res.json({
    success: true,
    data: categories,
  });
}));

/**
 * @route GET /api/assets/polyhaven/hdris/popular
 * @desc Get popular HDRIs
 */
router.get('/polyhaven/hdris/popular', asyncHandler(async (req: Request, res: Response) => {
  const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
  const results = await polyHavenClient.getPopularHDRIs(limit);

  res.json({
    success: true,
    data: results,
  });
}));

/**
 * @route GET /api/assets/polyhaven/hdris/condition/:condition
 * @desc Get HDRIs by lighting condition
 */
router.get('/polyhaven/hdris/condition/:condition', asyncHandler(async (req: Request, res: Response) => {
  const { condition } = req.params;
  const validConditions = ['day', 'night', 'sunset', 'overcast', 'indoor'];

  if (!validConditions.includes(condition)) {
    return res.status(400).json({
      success: false,
      error: `Invalid condition. Must be one of: ${validConditions.join(', ')}`,
    });
  }

  const results = await polyHavenClient.searchHDRIsByCondition(condition as any);

  res.json({
    success: true,
    data: results,
  });
}));

/**
 * @route GET /api/assets/polyhaven/:id
 * @desc Get asset details
 */
router.get('/polyhaven/:id', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const asset = await polyHavenClient.getAssetDetails(id);

  if (!asset) {
    return res.status(404).json({
      success: false,
      error: 'Asset not found',
    });
  }

  res.json({
    success: true,
    data: asset,
  });
}));

// ============================================
// AMBIENT CG ROUTES
// ============================================

/**
 * @route GET /api/assets/ambientcg/materials
 * @desc Search materials
 */
router.get('/ambientcg/materials', asyncHandler(async (req: Request, res: Response) => {
  const { q, category, sort, limit, offset } = req.query;

  const results = await ambientCGClient.searchAssets({
    q: q as string,
    category: category as string,
    sort: sort as any,
    limit: limit ? parseInt(limit as string) : 20,
    offset: offset ? parseInt(offset as string) : 0,
  });

  res.json({
    success: true,
    data: results,
  });
}));

/**
 * @route GET /api/assets/ambientcg/categories
 * @desc Get material categories
 */
router.get('/ambientcg/categories', asyncHandler(async (_req: Request, res: Response) => {
  const categories = await ambientCGClient.getCategories();

  res.json({
    success: true,
    data: categories,
  });
}));

/**
 * @route GET /api/assets/ambientcg/popular
 * @desc Get popular materials
 */
router.get('/ambientcg/popular', asyncHandler(async (req: Request, res: Response) => {
  const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
  const materials = await ambientCGClient.getPopularMaterials(limit);

  res.json({
    success: true,
    data: materials,
  });
}));

/**
 * @route GET /api/assets/ambientcg/latest
 * @desc Get latest materials
 */
router.get('/ambientcg/latest', asyncHandler(async (req: Request, res: Response) => {
  const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
  const materials = await ambientCGClient.getLatestMaterials(limit);

  res.json({
    success: true,
    data: materials,
  });
}));

/**
 * @route GET /api/assets/ambientcg/category/:category
 * @desc Get materials by category
 */
router.get('/ambientcg/category/:category', asyncHandler(async (req: Request, res: Response) => {
  const { category } = req.params;
  const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
  const materials = await ambientCGClient.getMaterialsByCategory(category, limit);

  res.json({
    success: true,
    data: materials,
  });
}));

/**
 * @route GET /api/assets/ambientcg/:id
 * @desc Get material by ID
 */
router.get('/ambientcg/:id', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const asset = await ambientCGClient.getAsset(id);

  if (!asset) {
    return res.status(404).json({
      success: false,
      error: 'Asset not found',
    });
  }

  res.json({
    success: true,
    data: asset,
  });
}));

// ============================================
// PROMPTHERO ROUTES
// ============================================

/**
 * @route GET /api/assets/prompthero/search
 * @desc Search prompts
 */
router.get('/prompthero/search', asyncHandler(async (req: Request, res: Response) => {
  const { q, model, sort, page, limit } = req.query;

  const results = await promptHeroClient.searchPrompts({
    q: q as string,
    model: model as any,
    sort: sort as any,
    page: page ? parseInt(page as string) : 1,
    limit: limit ? parseInt(limit as string) : 20,
  });

  res.json({
    success: true,
    data: results,
  });
}));

/**
 * @route GET /api/assets/prompthero/trending
 * @desc Get trending prompts
 */
router.get('/prompthero/trending', asyncHandler(async (_req: Request, res: Response) => {
  const trending = await promptHeroClient.getTrending();

  res.json({
    success: true,
    data: trending,
  });
}));

/**
 * @route GET /api/assets/prompthero/model/:model
 * @desc Get prompts by model
 */
router.get('/prompthero/model/:model', asyncHandler(async (req: Request, res: Response) => {
  const { model } = req.params;
  const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
  
  const prompts = await promptHeroClient.getPromptsByModel(model as any, limit);

  res.json({
    success: true,
    data: prompts,
  });
}));

/**
 * @route GET /api/assets/prompthero/templates
 * @desc Get prompt templates
 */
router.get('/prompthero/templates', asyncHandler(async (_req: Request, res: Response) => {
  const templates = promptHeroClient.getPromptTemplates();

  res.json({
    success: true,
    data: templates,
  });
}));

/**
 * @route POST /api/assets/prompthero/analyze
 * @desc Analyze a prompt
 */
router.post('/prompthero/analyze', asyncHandler(async (req: Request, res: Response) => {
  const { prompt } = req.body;

  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Prompt is required',
    });
  }

  const analysis = promptHeroClient.analyzePrompt(prompt);

  res.json({
    success: true,
    data: analysis,
  });
}));

/**
 * @route POST /api/assets/prompthero/enhance
 * @desc Enhance a prompt with trending techniques
 */
router.post('/prompthero/enhance', asyncHandler(async (req: Request, res: Response) => {
  const { prompt } = req.body;

  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Prompt is required',
    });
  }

  const enhanced = await promptHeroClient.enhancePrompt(prompt);

  res.json({
    success: true,
    data: {
      original: prompt,
      enhanced,
    },
  });
}));

/**
 * @route POST /api/assets/prompthero/similar
 * @desc Get similar prompts
 */
router.post('/prompthero/similar', asyncHandler(async (req: Request, res: Response) => {
  const { prompt, limit } = req.body;

  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Prompt is required',
    });
  }

  const similar = await promptHeroClient.getSimilarPrompts(prompt, limit || 10);

  res.json({
    success: true,
    data: similar,
  });
}));

export default router;
