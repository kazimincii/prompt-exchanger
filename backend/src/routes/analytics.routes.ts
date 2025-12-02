import { Router, RequestHandler } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { authenticateToken, AuthRequest } from '../middleware/auth.middleware';
import { analyticsService } from '../services/analytics.service';

const router = Router();

/**
 * @route GET /api/analytics/dashboard
 * @desc Get comprehensive dashboard statistics
 */
router.get('/dashboard', authenticateToken as RequestHandler, asyncHandler<AuthRequest>(async (req, res) => {
  const userId = req.user!.userId;
  const stats = await analyticsService.getDashboardStats(userId);

  res.json({
    success: true,
    data: stats,
  });
}));

/**
 * @route GET /api/analytics/credits
 * @desc Get detailed credit usage statistics
 */
router.get('/credits', authenticateToken as RequestHandler, asyncHandler<AuthRequest>(async (req, res) => {
  const userId = req.user!.userId;
  const stats = await analyticsService.getCreditUsageStats(userId);

  res.json({
    success: true,
    data: stats,
  });
}));

/**
 * @route GET /api/analytics/credits/trend
 * @desc Get credit usage trend over time
 */
router.get('/credits/trend', authenticateToken as RequestHandler, asyncHandler<AuthRequest>(async (req, res) => {
  const userId = req.user!.userId;
  const days = parseInt(req.query.days as string) || 30;

  const trend = await analyticsService.getCreditTrend(userId, days);

  res.json({
    success: true,
    data: trend,
  });
}));

/**
 * @route GET /api/analytics/generations
 * @desc Get generation statistics
 */
router.get('/generations', authenticateToken as RequestHandler, asyncHandler<AuthRequest>(async (req, res) => {
  const userId = req.user!.userId;
  const stats = await analyticsService.getGenerationStats(userId);

  res.json({
    success: true,
    data: stats,
  });
}));

/**
 * @route GET /api/analytics/activity
 * @desc Get user activity statistics
 */
router.get('/activity', authenticateToken as RequestHandler, asyncHandler<AuthRequest>(async (req, res) => {
  const userId = req.user!.userId;
  const days = parseInt(req.query.days as string) || 7;

  const activity = await analyticsService.getRecentActivity(userId, days);

  res.json({
    success: true,
    data: activity,
  });
}));

export default router;
