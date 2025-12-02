/**
 * Vision Analysis Results Cache
 * Redis-based caching with TTL for vision analysis results
 */

import { Redis } from 'ioredis';
import { createHash } from 'crypto';
import { logger } from '../utils/logger';
import { VisionAnalysisResponse } from '../types/vision.types';

// ============================================
// CACHE CONFIGURATION
// ============================================

interface CacheConfig {
  host: string;
  port: number;
  db: number;
  ttl: number; // Time to live in seconds
  keyPrefix: string;
}

const defaultConfig: CacheConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  db: parseInt(process.env.REDIS_CACHE_DB || '1'),
  ttl: parseInt(process.env.VISION_CACHE_TTL || '86400'), // 24 hours default
  keyPrefix: 'vision:analysis:',
};

// ============================================
// VISION CACHE CLASS
// ============================================

export class VisionCache {
  private redis: Redis;
  private config: CacheConfig;

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = { ...defaultConfig, ...config };

    this.redis = new Redis({
      host: this.config.host,
      port: this.config.port,
      db: this.config.db,
      lazyConnect: true,
    });

    this.setupEventHandlers();
  }

  /**
   * Setup Redis event handlers
   */
  private setupEventHandlers(): void {
    this.redis.on('connect', () => {
      logger.info('Vision cache connected to Redis');
    });

    this.redis.on('error', (err) => {
      logger.error('Vision cache Redis error', { error: err.message });
    });

    this.redis.on('close', () => {
      logger.info('Vision cache Redis connection closed');
    });
  }

  /**
   * Connect to Redis
   */
  async connect(): Promise<void> {
    try {
      await this.redis.connect();
    } catch (error: any) {
      logger.error('Failed to connect vision cache', { error: error.message });
      throw error;
    }
  }

  /**
   * Disconnect from Redis
   */
  async disconnect(): Promise<void> {
    await this.redis.quit();
  }

  /**
   * Generate cache key from image buffer
   */
  private generateKey(imageBuffer: Buffer): string {
    const hash = createHash('sha256').update(imageBuffer).digest('hex');
    return `${this.config.keyPrefix}${hash}`;
  }

  /**
   * Get cached analysis result
   */
  async get(imageBuffer: Buffer): Promise<VisionAnalysisResponse | null> {
    const key = this.generateKey(imageBuffer);

    try {
      const cached = await this.redis.get(key);

      if (!cached) {
        logger.debug('Cache miss', { key });
        return null;
      }

      logger.debug('Cache hit', { key });

      const result = JSON.parse(cached) as VisionAnalysisResponse;

      // Update access timestamp
      await this.redis.expire(key, this.config.ttl);

      return result;
    } catch (error: any) {
      logger.error('Cache get error', {
        error: error.message,
        key,
      });
      return null;
    }
  }

  /**
   * Set analysis result in cache
   */
  async set(
    imageBuffer: Buffer,
    result: VisionAnalysisResponse,
    ttl?: number
  ): Promise<void> {
    const key = this.generateKey(imageBuffer);
    const expiry = ttl || this.config.ttl;

    try {
      await this.redis.setex(key, expiry, JSON.stringify(result));

      logger.debug('Cache set', { key, ttl: expiry });
    } catch (error: any) {
      logger.error('Cache set error', {
        error: error.message,
        key,
      });
    }
  }

  /**
   * Delete cached result
   */
  async delete(imageBuffer: Buffer): Promise<void> {
    const key = this.generateKey(imageBuffer);

    try {
      await this.redis.del(key);
      logger.debug('Cache deleted', { key });
    } catch (error: any) {
      logger.error('Cache delete error', {
        error: error.message,
        key,
      });
    }
  }

  /**
   * Check if result is cached
   */
  async exists(imageBuffer: Buffer): Promise<boolean> {
    const key = this.generateKey(imageBuffer);

    try {
      const exists = await this.redis.exists(key);
      return exists === 1;
    } catch (error: any) {
      logger.error('Cache exists check error', {
        error: error.message,
        key,
      });
      return false;
    }
  }

  /**
   * Get cache statistics
   */
  async getStats(): Promise<{
    keys: number;
    memory: string;
    hitRate: number;
  }> {
    try {
      const pattern = `${this.config.keyPrefix}*`;
      const keys = await this.redis.keys(pattern);

      const info = await this.redis.info('memory');
      const memoryMatch = info.match(/used_memory_human:(.+)/);
      const memory = memoryMatch ? memoryMatch[1].trim() : 'unknown';

      // Calculate hit rate from Redis stats
      const stats = await this.redis.info('stats');
      const hitsMatch = stats.match(/keyspace_hits:(\d+)/);
      const missesMatch = stats.match(/keyspace_misses:(\d+)/);

      const hits = hitsMatch ? parseInt(hitsMatch[1]) : 0;
      const misses = missesMatch ? parseInt(missesMatch[1]) : 0;
      const total = hits + misses;

      const hitRate = total > 0 ? (hits / total) * 100 : 0;

      return {
        keys: keys.length,
        memory,
        hitRate: Math.round(hitRate * 100) / 100,
      };
    } catch (error: any) {
      logger.error('Failed to get cache stats', { error: error.message });
      return { keys: 0, memory: 'unknown', hitRate: 0 };
    }
  }

  /**
   * Clear all vision analysis cache
   */
  async clear(): Promise<void> {
    try {
      const pattern = `${this.config.keyPrefix}*`;
      const keys = await this.redis.keys(pattern);

      if (keys.length > 0) {
        await this.redis.del(...keys);
        logger.info('Vision cache cleared', { deletedKeys: keys.length });
      }
    } catch (error: any) {
      logger.error('Failed to clear cache', { error: error.message });
    }
  }

  /**
   * Clean up expired entries (manual trigger)
   */
  async cleanup(): Promise<void> {
    try {
      const pattern = `${this.config.keyPrefix}*`;
      const keys = await this.redis.keys(pattern);

      let deletedCount = 0;

      for (const key of keys) {
        const ttl = await this.redis.ttl(key);

        // Delete keys with no TTL or expired
        if (ttl === -1 || ttl === -2) {
          await this.redis.del(key);
          deletedCount++;
        }
      }

      logger.info('Cache cleanup completed', {
        totalKeys: keys.length,
        deletedKeys: deletedCount,
      });
    } catch (error: any) {
      logger.error('Cache cleanup error', { error: error.message });
    }
  }

  /**
   * Get TTL for cached result
   */
  async getTTL(imageBuffer: Buffer): Promise<number> {
    const key = this.generateKey(imageBuffer);

    try {
      return await this.redis.ttl(key);
    } catch (error: any) {
      logger.error('Failed to get TTL', {
        error: error.message,
        key,
      });
      return -1;
    }
  }

  /**
   * Extend TTL for cached result
   */
  async extendTTL(imageBuffer: Buffer, additionalSeconds: number): Promise<void> {
    const key = this.generateKey(imageBuffer);

    try {
      const currentTTL = await this.redis.ttl(key);

      if (currentTTL > 0) {
        const newTTL = currentTTL + additionalSeconds;
        await this.redis.expire(key, newTTL);

        logger.debug('TTL extended', {
          key,
          oldTTL: currentTTL,
          newTTL,
        });
      }
    } catch (error: any) {
      logger.error('Failed to extend TTL', {
        error: error.message,
        key,
      });
    }
  }
}

// ============================================
// SINGLETON INSTANCE
// ============================================

let visionCache: VisionCache | null = null;

export const getVisionCache = (): VisionCache => {
  if (!visionCache) {
    visionCache = new VisionCache();
  }

  return visionCache;
};

// ============================================
// CACHE WARMUP
// ============================================

/**
 * Warm up cache with frequently accessed images
 */
export async function warmupCache(
  images: Array<{ buffer: Buffer; result: VisionAnalysisResponse }>
): Promise<void> {
  const cache = getVisionCache();

  await cache.connect();

  for (const { buffer, result } of images) {
    await cache.set(buffer, result);
  }

  logger.info('Cache warmed up', { count: images.length });
}
