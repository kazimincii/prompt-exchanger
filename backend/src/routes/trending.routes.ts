import { Router } from 'express';
import trendingController from '../controllers/trending.controller';
import { authenticate, optionalAuth } from '../middleware/auth.middleware';

const router = Router();

/**
 * @route   GET /api/trending
 * @desc    Get trending content
 * @access  Public
 * @query   type - Content type (template, image, prompt, video, all)
 * @query   timeRange - Time range (hour, day, week, month, all)
 * @query   limit - Number of items (default: 20)
 * @query   offset - Pagination offset (default: 0)
 * @query   category - Filter by category
 */
router.get('/', trendingController.getTrending);

/**
 * @route   GET /api/trending/hot
 * @desc    Get hot content (last 24 hours)
 * @access  Public
 * @query   limit - Number of items (default: 10)
 */
router.get('/hot', trendingController.getHot);

/**
 * @route   GET /api/trending/weekly
 * @desc    Get weekly best content
 * @access  Public
 * @query   limit - Number of items (default: 10)
 */
router.get('/weekly', trendingController.getWeeklyBest);

/**
 * @route   GET /api/trending/rising
 * @desc    Get rising content (last hour)
 * @access  Public
 * @query   limit - Number of items (default: 10)
 */
router.get('/rising', trendingController.getRising);

/**
 * @route   POST /api/trending/view
 * @desc    Record a view for an item
 * @access  Public (with optional auth for rate limiting)
 * @body    { itemId: string, itemType: string }
 */
router.post('/view', optionalAuth, trendingController.recordView);

/**
 * @route   POST /api/trending/like
 * @desc    Record/toggle a like for an item
 * @access  Private
 * @body    { itemId: string, itemType: string }
 */
router.post('/like', authenticate, trendingController.recordLike);

/**
 * @route   POST /api/trending/share
 * @desc    Record a share for an item
 * @access  Public
 * @body    { itemId: string, itemType: string }
 */
router.post('/share', trendingController.recordShare);

/**
 * @route   POST /api/trending/download
 * @desc    Record a download for an item
 * @access  Public (with optional auth)
 * @body    { itemId: string, itemType: string }
 */
router.post('/download', optionalAuth, trendingController.recordDownload);

/**
 * @route   POST /api/trending/rating
 * @desc    Record a rating for an item
 * @access  Private
 * @body    { itemId: string, itemType: string, rating: number (1-5) }
 */
router.post('/rating', authenticate, trendingController.recordRating);

export default router;
