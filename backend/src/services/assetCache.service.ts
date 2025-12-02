/**
 * Asset Cache Service
 * 
 * Redis-based caching for external API data (PolyHaven, ambientCG).
 * 
 * @module services/assetCache
 */

import Redis from 'ioredis';
import { logger } from '../utils/logger';

// ============================================
// TYPES
// ============================================

export interface CacheEntry<T> {
  data: T;
  cachedAt: number;
  expiresAt: number;
}

export interface CacheOptions {
  ttl?: number; // TTL in seconds
  prefix?: string;
}

const DEFAULT_TTL = 3600; // 1 hour
const DEFAULT_PREFIX = 'asset:';

// ============================================
// ASSET CACHE SERVICE
// ============================================

class AssetCacheService {
  private redis: Redis | null = null;
  private defaultTtl: number;
  private prefix: string;

  constructor(options: CacheOptions = {}) {
    this.defaultTtl = options.ttl || DEFAULT_TTL;
    this.prefix = options.prefix || DEFAULT_PREFIX;
    this.initRedis();
  }

  private initRedis(): void {
    try {
      this.redis = new Redis({
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        password: process.env.REDIS_PASSWORD,
        maxRetriesPerRequest: 3,
        lazyConnect: true
      });

      this.redis.on('error', (err) => {
        logger.error('Asset cache Redis error', { error: err.message });
      });
    } catch (error) {
      logger.warn('Asset cache Redis not available');
    }
  }

  private getKey(key: string): string {
    return `${this.prefix}${key}`;
  }

  /**
   * Gets a cached value.
   */
  async get<T>(key: string): Promise<T | null> {
    if (!this.redis) return null;

    try {
      const data = await this.redis.get(this.getKey(key));
      if (!data) return null;

      const entry: CacheEntry<T> = JSON.parse(data);
      
      // Check if expired
      if (Date.now() > entry.expiresAt) {
        await this.delete(key);
        return null;
      }

      return entry.data;
    } catch (error) {
      logger.error('Asset cache get error', { key, error });
      return null;
    }
  }

  /**
   * Sets a cached value with TTL.
   */
  async set<T>(key: string, data: T, ttl?: number): Promise<boolean> {
    if (!this.redis) return false;

    try {
      const ttlSeconds = ttl || this.defaultTtl;
      const entry: CacheEntry<T> = {
        data,
        cachedAt: Date.now(),
        expiresAt: Date.now() + (ttlSeconds * 1000)
      };

      await this.redis.setex(
        this.getKey(key),
        ttlSeconds,
        JSON.stringify(entry)
      );

      return true;
    } catch (error) {
      logger.error('Asset cache set error', { key, error });
      return false;
    }
  }

  /**
   * Refreshes a cached value's TTL.
   */
  async refresh(key: string, ttl?: number): Promise<boolean> {
    if (!this.redis) return false;

    try {
      const data = await this.get(key);
      if (!data) return false;

      return this.set(key, data, ttl);
    } catch (error) {
      logger.error('Asset cache refresh error', { key, error });
      return false;
    }
  }

  /**
   * Deletes a cached value.
   */
  async delete(key: string): Promise<boolean> {
    if (!this.redis) return false;

    try {
      await this.redis.del(this.getKey(key));
      return true;
    } catch (error) {
      logger.error('Asset cache delete error', { key, error });
      return false;
    }
  }

  /**
   * Clears all cached values with the prefix.
   */
  async clear(reason?: string): Promise<number> {
    if (!this.redis) return 0;

    try {
      const keys = await this.redis.keys(`${this.prefix}*`);
      if (keys.length === 0) return 0;

      const deleted = await this.redis.del(...keys);
      
      logger.info('Asset cache cleared', {
        count: deleted,
        reason: reason || 'manual clear'
      });

      return deleted;
    } catch (error) {
      logger.error('Asset cache clear error', { error });
      return 0;
    }
  }

  /**
   * Gets entries that are expiring soon.
   */
  async getExpiring(thresholdSeconds: number = 300): Promise<string[]> {
    if (!this.redis) return [];

    try {
      const keys = await this.redis.keys(`${this.prefix}*`);
      const expiring: string[] = [];
      const threshold = Date.now() + (thresholdSeconds * 1000);

      for (const key of keys) {
        const data = await this.redis.get(key);
        if (data) {
          const entry = JSON.parse(data);
          if (entry.expiresAt < threshold) {
            expiring.push(key.replace(this.prefix, ''));
          }
        }
      }

      return expiring;
    } catch (error) {
      logger.error('Asset cache getExpiring error', { error });
      return [];
    }
  }

  /**
   * Gets or sets a cached value with a factory function.
   * Serves stale data with warning if refresh fails.
   */
  async getOrSet<T>(
    key: string,
    factory: () => Promise<T>,
    ttl?: number
  ): Promise<{ data: T | null; stale: boolean }> {
    // Try to get from cache
    const cached = await this.get<T>(key);
    if (cached !== null) {
      return { data: cached, stale: false };
    }

    // Fetch fresh data
    try {
      const data = await factory();
      await this.set(key, data, ttl);
      return { data, stale: false };
    } catch (error) {
      // Try to serve stale data
      const staleData = await this.getStale<T>(key);
      if (staleData) {
        logger.warn('Asset cache factory failed, serving stale data', { 
          key, 
          error: error instanceof Error ? error.message : 'Unknown error'
        });
        return { data: staleData, stale: true };
      }
      
      logger.error('Asset cache factory failed, no stale data available', { key });
      return { data: null, stale: false };
    }
  }

  /**
   * Gets stale (expired) data from cache.
   * Used as fallback when refresh fails.
   */
  async getStale<T>(key: string): Promise<T | null> {
    if (!this.redis) return null;

    try {
      // Get raw data without expiry check
      const data = await this.redis.get(this.getKey(key));
      if (!data) return null;

      const entry: CacheEntry<T> = JSON.parse(data);
      return entry.data;
    } catch (error) {
      logger.error('Asset cache getStale error', { key, error });
      return null;
    }
  }

  /**
   * Refreshes data from source with stale fallback.
   * Returns true if refresh succeeded, false if serving stale.
   */
  async refreshFromSource<T>(
    key: string,
    factory: () => Promise<T>,
    ttl?: number
  ): Promise<{ success: boolean; stale: boolean }> {
    try {
      const data = await factory();
      await this.set(key, data, ttl);
      logger.info('Asset cache refreshed', { key });
      return { success: true, stale: false };
    } catch (error) {
      // Check if we have stale data to serve
      const staleData = await this.getStale<T>(key);
      if (staleData) {
        logger.warn('Asset cache refresh failed, stale data available', {
          key,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
        return { success: false, stale: true };
      }
      
      logger.error('Asset cache refresh failed, no stale data', {
        key,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      return { success: false, stale: false };
    }
  }

  /**
   * Clears a specific key with reason logging.
   */
  async clearKey(key: string, reason: string): Promise<boolean> {
    if (!this.redis) return false;

    try {
      await this.redis.del(this.getKey(key));
      logger.info('Asset cache key cleared', { key, reason });
      return true;
    } catch (error) {
      logger.error('Asset cache clearKey error', { key, error });
      return false;
    }
  }

  /**
   * Gets cache statistics.
   */
  async getStats(): Promise<{
    totalKeys: number;
    expiringKeys: number;
    memoryUsage: string;
  }> {
    if (!this.redis) {
      return { totalKeys: 0, expiringKeys: 0, memoryUsage: '0' };
    }

    try {
      const keys = await this.redis.keys(`${this.prefix}*`);
      const expiring = await this.getExpiring(300);
      const info = await this.redis.info('memory');
      const memMatch = info.match(/used_memory_human:(\S+)/);

      return {
        totalKeys: keys.length,
        expiringKeys: expiring.length,
        memoryUsage: memMatch ? memMatch[1] : 'unknown'
      };
    } catch (error) {
      logger.error('Asset cache getStats error', { error });
      return { totalKeys: 0, expiringKeys: 0, memoryUsage: 'error' };
    }
  }
}

export const assetCacheService = new AssetCacheService();
export default assetCacheService;
