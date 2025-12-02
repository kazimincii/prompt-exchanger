import { Router } from 'express';
import { authenticate, optionalAuth } from '../middleware/auth.middleware';
import * as marketplaceController from '../controllers/marketplace.controller';

const router = Router();

// ============================================
// MARKETPLACE ROUTES
// ============================================

/**
 * GET /api/marketplace/templates
 * Get public templates (marketplace)
 * Authentication optional (for like status)
 */
router.get('/templates', optionalAuth, marketplaceController.getPublicTemplates);

/**
 * GET /api/marketplace/trending
 * Get trending templates
 * Authentication optional (for like status)
 */
router.get('/trending', optionalAuth, marketplaceController.getTrendingTemplates);

/**
 * GET /api/marketplace/trending/:period
 * Get trending templates by period (week/month/all)
 * Authentication optional (for like status)
 */
router.get('/trending/:period', optionalAuth, marketplaceController.getTrendingByPeriod);

/**
 * GET /api/marketplace/stats
 * Get marketplace statistics
 */
router.get('/stats', marketplaceController.getMarketplaceStats);

/**
 * GET /api/marketplace/tags
 * Get popular tags with usage count
 */
router.get('/tags', marketplaceController.getPopularTags);

/**
 * GET /api/marketplace/categories
 * Get available categories with count
 */
router.get('/categories', marketplaceController.getCategories);

/**
 * GET /api/marketplace/search/tags
 * Search templates by tags
 * Query: tags=tag1,tag2&matchAll=true
 */
router.get('/search/tags', optionalAuth, marketplaceController.searchByTags);

/**
 * GET /api/marketplace/my-templates
 * Get user's own templates (private + public)
 * Query: visibility=all|public|private
 * Requires authentication
 */
router.get('/my-templates', authenticate, marketplaceController.getMyTemplates);

/**
 * GET /api/marketplace/templates/:templateId
 * Get specific template by ID
 * Authentication optional (for like status)
 */
router.get('/templates/:templateId', optionalAuth, marketplaceController.getTemplateById);

/**
 * POST /api/marketplace/templates/:templateId/like
 * Like/Unlike template
 * Requires authentication
 */
router.post('/templates/:templateId/like', authenticate, marketplaceController.toggleTemplateLike);

export default router;
