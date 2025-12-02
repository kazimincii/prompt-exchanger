/**
 * Health Service
 * 
 * Provides health and readiness checks for the application.
 * 
 * @module services/health
 */

import { PrismaClient } from '@prisma/client';
import Redis from 'ioredis';
import { queueOrchestrator } from './queueOrchestrator.service';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

// ============================================
// TYPES
// ============================================

export interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  uptime: number;
}

export interface ReadinessStatus {
  status: 'ready' | 'not_ready';
  timestamp: string;
  checks: {
    database: CheckResult;
    redis: CheckResult;
    queues: CheckResult;
  };
}

export interface CheckResult {
  status: 'ok' | 'error';
  latency?: number;
  error?: string;
}

// ============================================
// HEALTH SERVICE
// ============================================

class HealthService {
  private startTime: number;
  private redis: Redis | null = null;

  constructor() {
    this.startTime = Date.now();
    this.initRedis();
  }

  private initRedis(): void {
    try {
      this.redis = new Redis({
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        password: process.env.REDIS_PASSWORD,
        maxRetriesPerRequest: 1,
        lazyConnect: true
      });
    } catch (error) {
      logger.warn('Redis connection not available for health checks');
    }
  }

  /**
   * Basic health check - returns healthy if server is running.
   */
  async checkHealth(): Promise<HealthStatus> {
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: Math.floor((Date.now() - this.startTime) / 1000)
    };
  }

  /**
   * Readiness check - verifies all dependencies are available.
   */
  async checkReadiness(): Promise<ReadinessStatus> {
    const [database, redis, queues] = await Promise.all([
      this.checkDatabase(),
      this.checkRedis(),
      this.checkQueues()
    ]);

    const allOk = database.status === 'ok' && 
                  redis.status === 'ok' && 
                  queues.status === 'ok';

    return {
      status: allOk ? 'ready' : 'not_ready',
      timestamp: new Date().toISOString(),
      checks: { database, redis, queues }
    };
  }

  /**
   * Checks database connectivity.
   */
  async checkDatabase(): Promise<CheckResult> {
    const start = Date.now();
    try {
      await prisma.$queryRaw`SELECT 1`;
      return {
        status: 'ok',
        latency: Date.now() - start
      };
    } catch (error) {
      return {
        status: 'error',
        latency: Date.now() - start,
        error: error instanceof Error ? error.message : 'Database connection failed'
      };
    }
  }

  /**
   * Checks Redis connectivity.
   */
  async checkRedis(): Promise<CheckResult> {
    const start = Date.now();
    try {
      if (!this.redis) {
        return { status: 'error', error: 'Redis not configured' };
      }
      await this.redis.ping();
      return {
        status: 'ok',
        latency: Date.now() - start
      };
    } catch (error) {
      return {
        status: 'error',
        latency: Date.now() - start,
        error: error instanceof Error ? error.message : 'Redis connection failed'
      };
    }
  }

  /**
   * Checks queue health.
   */
  async checkQueues(): Promise<CheckResult> {
    const start = Date.now();
    try {
      const stats = await queueOrchestrator.getQueueStats();
      const hasQueues = Object.keys(stats).length > 0;
      
      return {
        status: hasQueues ? 'ok' : 'error',
        latency: Date.now() - start,
        error: hasQueues ? undefined : 'No queues available'
      };
    } catch (error) {
      return {
        status: 'error',
        latency: Date.now() - start,
        error: error instanceof Error ? error.message : 'Queue check failed'
      };
    }
  }
}

export const healthService = new HealthService();
export default healthService;
