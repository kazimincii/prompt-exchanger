/**
 * Token Blacklist Service
 * 
 * Redis-based token blacklist for revoked tokens.
 * 
 * @module services/tokenBlacklist
 */

import Redis from 'ioredis';
import { logger } from '../utils/logger';

const PREFIX = 'token:blacklist:';

class TokenBlacklistService {
  private redis: Redis | null = null;

  constructor() {
    this.initRedis();
  }

  private initRedis(): void {
    try {
      this.redis = new Redis({
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        password: process.env.REDIS_PASSWORD,
        lazyConnect: true
      });
    } catch (error) {
      logger.warn('Token blacklist Redis not available');
    }
  }

  /**
   * Adds a token to the blacklist.
   */
  async addToBlacklist(token: string, expiresAt: Date): Promise<boolean> {
    if (!this.redis) return false;

    try {
      const ttl = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
      if (ttl <= 0) return true; // Already expired

      await this.redis.setex(`${PREFIX}${token}`, ttl, '1');
      return true;
    } catch (error) {
      logger.error('Failed to add token to blacklist', { error });
      return false;
    }
  }

  /**
   * Checks if a token is blacklisted.
   */
  async isBlacklisted(token: string): Promise<boolean> {
    if (!this.redis) return false;

    try {
      const result = await this.redis.get(`${PREFIX}${token}`);
      return result !== null;
    } catch (error) {
      logger.error('Failed to check token blacklist', { error });
      return false;
    }
  }

  /**
   * Removes a token from the blacklist.
   */
  async removeFromBlacklist(token: string): Promise<boolean> {
    if (!this.redis) return false;

    try {
      await this.redis.del(`${PREFIX}${token}`);
      return true;
    } catch (error) {
      logger.error('Failed to remove token from blacklist', { error });
      return false;
    }
  }
}

export const tokenBlacklistService = new TokenBlacklistService();
export default tokenBlacklistService;
