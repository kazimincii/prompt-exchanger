/**
 * Health Routes
 * 
 * Provides /health and /ready endpoints for orchestrators.
 * 
 * @module routes/health
 */

import { Router, Request, Response } from 'express';
import { healthService } from '../services/health.service';

const router = Router();

/**
 * GET /health
 * 
 * Liveness probe - returns 200 if server is running.
 * Used by orchestrators to check if the service is alive.
 */
router.get('/health', async (_req: Request, res: Response) => {
  try {
    const status = await healthService.checkHealth();
    res.status(200).json(status);
  } catch (error) {
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: 0
    });
  }
});

/**
 * GET /ready
 * 
 * Readiness probe - returns 200 if all dependencies are healthy.
 * Returns 503 if any dependency is unhealthy.
 */
router.get('/ready', async (_req: Request, res: Response) => {
  try {
    const status = await healthService.checkReadiness();
    const httpStatus = status.status === 'ready' ? 200 : 503;
    res.status(httpStatus).json(status);
  } catch (error) {
    res.status(503).json({
      status: 'not_ready',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Readiness check failed'
    });
  }
});

/**
 * GET /health/live
 * 
 * Kubernetes-style liveness probe.
 */
router.get('/health/live', async (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

/**
 * GET /health/ready
 * 
 * Kubernetes-style readiness probe.
 */
router.get('/health/ready', async (_req: Request, res: Response) => {
  try {
    const status = await healthService.checkReadiness();
    const httpStatus = status.status === 'ready' ? 200 : 503;
    res.status(httpStatus).json(status);
  } catch (error) {
    res.status(503).json({ status: 'error' });
  }
});

export default router;
