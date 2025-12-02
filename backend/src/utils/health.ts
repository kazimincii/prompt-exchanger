import { PrismaClient } from '@prisma/client';
import { redisClient } from '../config/redis';
import { logger } from './logger';

const prisma = new PrismaClient();

// ============================================
// HEALTH CHECK UTILITIES
// ============================================

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  checks: {
    database: { status: 'up' | 'down'; latency?: number; error?: string };
    redis: { status: 'up' | 'down'; latency?: number; error?: string };
    queue: { status: 'up' | 'down'; waiting?: number; active?: number; error?: string };
  };
  timestamp: string;
  uptime: number;
}

/**
 * Check database connectivity
 */
async function checkDatabase(): Promise<{ status: 'up' | 'down'; latency?: number; error?: string }> {
  const start = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return {
      status: 'up',
      latency: Date.now() - start,
    };
  } catch (error) {
    logger.error('Database health check failed:', error);
    return {
      status: 'down',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Check Redis connectivity
 */
async function checkRedis(): Promise<{ status: 'up' | 'down'; latency?: number; error?: string }> {
  const start = Date.now();
  try {
    await redisClient.ping();
    return {
      status: 'up',
      latency: Date.now() - start,
    };
  } catch (error) {
    logger.error('Redis health check failed:', error);
    return {
      status: 'down',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Check job queue health
 */
async function checkQueue(): Promise<{ status: 'up' | 'down'; waiting?: number; active?: number; error?: string }> {
  try {
    // Import queue dynamically to avoid circular dependencies
    const { getQueueStats } = await import('../queues/image.queue');
    const stats = await getQueueStats();

    return {
      status: 'up',
      waiting: stats.waiting,
      active: stats.active,
    };
  } catch (error) {
    logger.error('Queue health check failed:', error);
    return {
      status: 'down',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Comprehensive health check
 */
export async function getHealthStatus(): Promise<HealthStatus> {
  const [database, redis, queue] = await Promise.all([
    checkDatabase(),
    checkRedis(),
    checkQueue(),
  ]);

  // Determine overall status
  let status: 'healthy' | 'degraded' | 'unhealthy';
  if (database.status === 'down' || redis.status === 'down') {
    status = 'unhealthy'; // Critical services down
  } else if (queue.status === 'down') {
    status = 'degraded'; // Queue down but core services up
  } else {
    status = 'healthy';
  }

  return {
    status,
    checks: {
      database,
      redis,
      queue,
    },
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  };
}

/**
 * Simple liveness check (just checks if app is running)
 */
export function getLiveness() {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  };
}
