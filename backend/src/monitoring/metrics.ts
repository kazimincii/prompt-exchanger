/**
 * ===================================
 * MONITORING & HEALTH CHECKS
 * ===================================
 * Prometheus metrics and health monitoring
 */

import { Request, Response, NextFunction } from 'express';
import { Registry, Counter, Histogram, Gauge } from 'prom-client';
import os from 'os';
import { logger } from '../utils/logger';

// Create registry
export const register = new Registry();

// Default metrics (CPU, memory, etc.)
register.setDefaultLabels({
  app: 'prompt-builder-api',
  env: process.env.NODE_ENV || 'development',
});

// ============================================
// HTTP METRICS
// ============================================

export const httpRequestsTotal = new Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register],
});

export const httpRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.5, 1, 2, 5, 10],
  registers: [register],
});

export const httpRequestSize = new Histogram({
  name: 'http_request_size_bytes',
  help: 'Size of HTTP requests in bytes',
  labelNames: ['method', 'route'],
  buckets: [100, 1000, 10000, 100000, 1000000],
  registers: [register],
});

export const httpResponseSize = new Histogram({
  name: 'http_response_size_bytes',
  help: 'Size of HTTP responses in bytes',
  labelNames: ['method', 'route'],
  buckets: [100, 1000, 10000, 100000, 1000000],
  registers: [register],
});

// ============================================
// APPLICATION METRICS
// ============================================

export const activeUsers = new Gauge({
  name: 'active_users_count',
  help: 'Number of currently active users',
  registers: [register],
});

export const imageGenerationsTotal = new Counter({
  name: 'image_generations_total',
  help: 'Total number of image generations',
  labelNames: ['provider', 'status'],
  registers: [register],
});

export const imageGenerationDuration = new Histogram({
  name: 'image_generation_duration_seconds',
  help: 'Duration of image generation requests',
  labelNames: ['provider'],
  buckets: [1, 5, 10, 30, 60, 120],
  registers: [register],
});

export const creditOperations = new Counter({
  name: 'credit_operations_total',
  help: 'Total number of credit operations',
  labelNames: ['operation', 'reason'],
  registers: [register],
});

export const databaseQueries = new Counter({
  name: 'database_queries_total',
  help: 'Total number of database queries',
  labelNames: ['operation', 'model'],
  registers: [register],
});

export const databaseQueryDuration = new Histogram({
  name: 'database_query_duration_seconds',
  help: 'Duration of database queries',
  labelNames: ['operation', 'model'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 5],
  registers: [register],
});

export const cacheHits = new Counter({
  name: 'cache_hits_total',
  help: 'Total number of cache hits',
  labelNames: ['key_prefix'],
  registers: [register],
});

export const cacheMisses = new Counter({
  name: 'cache_misses_total',
  help: 'Total number of cache misses',
  labelNames: ['key_prefix'],
  registers: [register],
});

export const queueJobs = new Counter({
  name: 'queue_jobs_total',
  help: 'Total number of queue jobs',
  labelNames: ['queue', 'status'],
  registers: [register],
});

export const queueJobDuration = new Histogram({
  name: 'queue_job_duration_seconds',
  help: 'Duration of queue jobs',
  labelNames: ['queue'],
  buckets: [1, 5, 10, 30, 60, 300],
  registers: [register],
});

// ============================================
// SYSTEM METRICS
// ============================================

export const systemMemoryUsage = new Gauge({
  name: 'system_memory_usage_bytes',
  help: 'System memory usage in bytes',
  labelNames: ['type'],
  registers: [register],
});

export const systemCPUUsage = new Gauge({
  name: 'system_cpu_usage_percent',
  help: 'System CPU usage percentage',
  registers: [register],
});

export const nodeJSMemory = new Gauge({
  name: 'nodejs_memory_usage_bytes',
  help: 'Node.js memory usage in bytes',
  labelNames: ['type'],
  registers: [register],
});

// ============================================
// METRIC COLLECTORS
// ============================================

/**
 * Collect system metrics
 */
export function collectSystemMetrics() {
  // Memory
  const memoryUsage = process.memoryUsage();
  nodeJSMemory.set({ type: 'heap_total' }, memoryUsage.heapTotal);
  nodeJSMemory.set({ type: 'heap_used' }, memoryUsage.heapUsed);
  nodeJSMemory.set({ type: 'external' }, memoryUsage.external);
  nodeJSMemory.set({ type: 'rss' }, memoryUsage.rss);

  // System memory
  systemMemoryUsage.set({ type: 'total' }, os.totalmem());
  systemMemoryUsage.set({ type: 'free' }, os.freemem());
  systemMemoryUsage.set({ type: 'used' }, os.totalmem() - os.freemem());

  // CPU
  const cpus = os.cpus();
  let totalIdle = 0;
  let totalTick = 0;

  cpus.forEach((cpu) => {
    for (const type in cpu.times) {
      totalTick += cpu.times[type as keyof typeof cpu.times];
    }
    totalIdle += cpu.times.idle;
  });

  const idle = totalIdle / cpus.length;
  const total = totalTick / cpus.length;
  const usage = 100 - ~~((100 * idle) / total);

  systemCPUUsage.set(usage);
}

// Start collecting system metrics every 10 seconds
setInterval(collectSystemMetrics, 10000);
collectSystemMetrics(); // Initial collection

// ============================================
// MIDDLEWARE
// ============================================

/**
 * Metrics collection middleware
 */
export function metricsMiddleware(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();
  const route = req.route?.path || req.path;

  // Measure request size
  if (req.headers['content-length']) {
    httpRequestSize.observe(
      { method: req.method, route },
      parseInt(req.headers['content-length'])
    );
  }

  // Override res.send to measure response
  const originalSend = res.send;
  res.send = function (data: any) {
    // Measure response size
    if (data) {
      const size = typeof data === 'string' ? Buffer.byteLength(data) : 0;
      httpResponseSize.observe({ method: req.method, route }, size);
    }

    return originalSend.call(this, data);
  };

  // On response finish
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;

    httpRequestsTotal.inc({
      method: req.method,
      route,
      status_code: res.statusCode,
    });

    httpRequestDuration.observe(
      {
        method: req.method,
        route,
        status_code: res.statusCode,
      },
      duration
    );
  });

  next();
}

/**
 * Metrics endpoint handler
 */
export async function metricsHandler(_req: Request, res: Response) {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (error) {
    logger.error('Error collecting metrics:', error);
    res.status(500).end('Error collecting metrics');
  }
}

// ============================================
// ALERTING HELPERS
// ============================================

interface Alert {
  name: string;
  severity: 'info' | 'warning' | 'critical';
  message: string;
  value?: number;
  threshold?: number;
}

const alerts: Alert[] = [];

export function checkAlerts() {
  alerts.length = 0; // Clear previous alerts

  // Check memory usage
  const memUsage = process.memoryUsage();
  const heapUsedPercent = (memUsage.heapUsed / memUsage.heapTotal) * 100;

  if (heapUsedPercent > 90) {
    alerts.push({
      name: 'high_memory_usage',
      severity: 'critical',
      message: 'Heap memory usage is above 90%',
      value: heapUsedPercent,
      threshold: 90,
    });
  } else if (heapUsedPercent > 75) {
    alerts.push({
      name: 'high_memory_usage',
      severity: 'warning',
      message: 'Heap memory usage is above 75%',
      value: heapUsedPercent,
      threshold: 75,
    });
  }

  // Check CPU usage (from last collection)
  // Implementation depends on your monitoring setup

  return alerts;
}

logger.info('Monitoring metrics initialized');
