/**
 * API Key Authentication Middleware
 * Handles x-api-key header validation with rate limiting and audit logging
 * Part of MVP Security Implementation
 */

import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { logger } from '../utils/logger';
import { redis } from '../config/redis';
import { auditLogService } from '../services/auditLog.service';
import crypto from 'crypto';

// Rate limit configuration
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 100; // 100 requests per minute default

export interface ApiKeyRequest extends Request {
  apiKey?: {
    id: string;
    userId: string;
    name: string;
    scope: string[];
    rateLimit: number;
  };
}

/**
 * Hash API key for secure storage lookup
 */
function hashApiKey(key: string): string {
  return crypto.createHash('sha256').update(key).digest('hex');
}

/**
 * Check rate limit for API key
 */
async function checkRateLimit(keyId: string, limit: number): Promise<{ allowed: boolean; remaining: number; resetAt: number }> {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW;
  const redisKey = `api_rate:${keyId}`;
  
  try {
    // Get current count
    const count = await redis.zCount(redisKey, windowStart, now);
    
    if (count >= limit) {
      // Get reset time
      const oldest = await redis.zRange(redisKey, 0, 0);
      const resetAt = oldest.length > 0 ? parseInt(oldest[0].split(':')[0]) + RATE_LIMIT_WINDOW : now + RATE_LIMIT_WINDOW;
      
      return {
        allowed: false,
        remaining: 0,
        resetAt
      };
    }
    
    // Add new request
    await redis.zAdd(redisKey, { score: now, value: `${now}:${Math.random()}` });
    
    // Clean old entries and set expiry
    await redis.zRemRangeByScore(redisKey, 0, windowStart);
    await redis.expire(redisKey, Math.ceil(RATE_LIMIT_WINDOW / 1000) + 10);
    
    return {
      allowed: true,
      remaining: limit - count - 1,
      resetAt: now + RATE_LIMIT_WINDOW
    };
  } catch (error) {
    logger.error('Rate limit check failed:', error);
    // Fail open - allow request if Redis is down
    return { allowed: true, remaining: limit, resetAt: Date.now() + RATE_LIMIT_WINDOW };
  }
}

/**
 * Log API key usage for analytics
 */
async function logApiKeyUsage(
  keyId: string,
  userId: string,
  endpoint: string,
  method: string,
  statusCode: number,
  responseTime: number
): Promise<void> {
  try {
    // Store in Redis for real-time analytics
    const analyticsKey = `api_usage:${keyId}:${new Date().toISOString().split('T')[0]}`;
    await redis.hIncrBy(analyticsKey, 'total_requests', 1);
    await redis.hIncrBy(analyticsKey, `status_${statusCode}`, 1);
    await redis.hIncrByFloat(analyticsKey, 'total_response_time', responseTime);
    await redis.expire(analyticsKey, 60 * 60 * 24 * 30); // 30 days

    // Log to audit service
    await auditLogService.log({
      action: 'API_KEY_ACCESS',
      userId,
      details: {
        keyId,
        endpoint,
        method,
        statusCode,
        responseTime
      }
    });
  } catch (error) {
    logger.error('Failed to log API key usage:', error);
  }
}

/**
 * Main API Key authentication middleware
 */
export async function authenticateApiKey(
  req: ApiKeyRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const startTime = Date.now();
  const apiKeyHeader = req.headers['x-api-key'] as string;

  if (!apiKeyHeader) {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'API key required. Provide x-api-key header.',
      code: 'API_KEY_MISSING'
    });
    return;
  }

  try {
    // Hash the key for lookup
    const hashedKey = hashApiKey(apiKeyHeader);

    // Find API key in database
    const apiKey = await prisma.apiKey.findFirst({
      where: {
        secret: hashedKey,
        isActive: true,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: new Date() } }
        ]
      },
      select: {
        id: true,
        userId: true,
        name: true,
        scopes: true,
        lastUsedAt: true
      }
    });

    if (!apiKey) {
      logger.warn('Invalid API key attempt', {
        ip: req.ip,
        userAgent: req.headers['user-agent']
      });

      res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid or expired API key',
        code: 'API_KEY_INVALID'
      });
      return;
    }

    // Check rate limit
    const rateLimit = RATE_LIMIT_MAX_REQUESTS;
    const rateLimitResult = await checkRateLimit(apiKey.id, rateLimit);

    // Set rate limit headers
    res.setHeader('X-RateLimit-Limit', rateLimit);
    res.setHeader('X-RateLimit-Remaining', rateLimitResult.remaining);
    res.setHeader('X-RateLimit-Reset', Math.ceil(rateLimitResult.resetAt / 1000));

    if (!rateLimitResult.allowed) {
      logger.warn('API key rate limit exceeded', {
        keyId: apiKey.id,
        userId: apiKey.userId
      });

      res.status(429).json({
        error: 'Too Many Requests',
        message: 'Rate limit exceeded. Please try again later.',
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter: Math.ceil((rateLimitResult.resetAt - Date.now()) / 1000)
      });
      return;
    }

    // Attach API key info to request
    req.apiKey = {
      id: apiKey.id,
      userId: apiKey.userId,
      name: apiKey.name,
      scope: apiKey.scopes as string[],
      rateLimit
    };

    // Update last used timestamp (async, don't wait)
    prisma.apiKey.update({
      where: { id: apiKey.id },
      data: { lastUsedAt: new Date() }
    }).catch(err => logger.error('Failed to update API key lastUsedAt:', err));

    // Log usage on response finish
    res.on('finish', () => {
      const responseTime = Date.now() - startTime;
      logApiKeyUsage(
        apiKey.id,
        apiKey.userId,
        req.path,
        req.method,
        res.statusCode,
        responseTime
      );
    });

    next();
  } catch (error) {
    logger.error('API key authentication error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to authenticate API key',
      code: 'API_KEY_AUTH_ERROR'
    });
  }
}

/**
 * Check if API key has required scope
 */
export function requireScope(...scopes: string[]) {
  return (req: ApiKeyRequest, res: Response, next: NextFunction) => {
    if (!req.apiKey) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'API key authentication required',
        code: 'API_KEY_REQUIRED'
      });
      return;
    }

    const hasScope = scopes.some(scope => 
      req.apiKey!.scope.includes(scope) || req.apiKey!.scope.includes('*')
    );

    if (!hasScope) {
      logger.warn('API key scope insufficient', {
        keyId: req.apiKey.id,
        requiredScopes: scopes,
        actualScopes: req.apiKey.scope
      });

      res.status(403).json({
        error: 'Forbidden',
        message: `Insufficient scope. Required: ${scopes.join(' or ')}`,
        code: 'SCOPE_INSUFFICIENT'
      });
      return;
    }

    next();
  };
}

/**
 * Combined auth - accepts either JWT or API key
 */
export function authenticateAny(
  req: ApiKeyRequest,
  res: Response,
  next: NextFunction
) {
  const apiKeyHeader = req.headers['x-api-key'];
  const authHeader = req.headers['authorization'];

  if (apiKeyHeader) {
    return authenticateApiKey(req, res, next);
  }

  if (authHeader) {
    // Fall back to JWT auth
    const { authenticateToken } = require('./auth.middleware');
    return authenticateToken(req, res, next);
  }

  res.status(401).json({
    error: 'Unauthorized',
    message: 'Authentication required. Provide x-api-key or Authorization header.',
    code: 'AUTH_REQUIRED'
  });
}

export { hashApiKey };
