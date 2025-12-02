import { Request, Response, NextFunction } from 'express';
import promClient from 'prom-client';

// ============================================
// PROMETHEUS METRICS
// ============================================

// Create a Registry
export const register = new promClient.Registry();

// Add default metrics (CPU, memory, etc.)
promClient.collectDefaultMetrics({ register });

// Custom metrics
export const httpRequestDuration = new promClient.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.5, 1, 2, 5],
  registers: [register],
});

export const httpRequestTotal = new promClient.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register],
});

export const activeConnections = new promClient.Gauge({
  name: 'active_connections',
  help: 'Number of active connections',
  registers: [register],
});

export const imageGenerationTotal = new promClient.Counter({
  name: 'image_generation_total',
  help: 'Total number of image generations',
  labelNames: ['provider', 'status'],
  registers: [register],
});

export const imageGenerationDuration = new promClient.Histogram({
  name: 'image_generation_duration_seconds',
  help: 'Duration of image generation in seconds',
  labelNames: ['provider'],
  buckets: [1, 5, 10, 30, 60, 120],
  registers: [register],
});

export const creditsDeducted = new promClient.Counter({
  name: 'credits_deducted_total',
  help: 'Total credits deducted',
  labelNames: ['reason'],
  registers: [register],
});

export const jobQueueSize = new promClient.Gauge({
  name: 'job_queue_size',
  help: 'Number of jobs in the queue',
  labelNames: ['queue', 'status'],
  registers: [register],
});

/**
 * Middleware to track HTTP metrics
 */
export function metricsMiddleware(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();

  activeConnections.inc();

  // Track when response finishes
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    const route = req.route?.path || req.path;

    httpRequestDuration
      .labels(req.method, route, res.statusCode.toString())
      .observe(duration);

    httpRequestTotal
      .labels(req.method, route, res.statusCode.toString())
      .inc();

    activeConnections.dec();
  });

  next();
}

/**
 * Metrics endpoint handler
 */
export async function metricsHandler(_req: Request, res: Response) {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
}
