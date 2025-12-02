import { Request, Response, NextFunction } from 'express';
import { Redis } from 'ioredis';

// Rate limit configuration
interface RateLimitConfig {
  windowMs: number;      // Time window in milliseconds
  maxRequests: number;   // Max requests per window
  keyPrefix?: string;    // Redis key prefix
  skipFailedRequests?: boolean;
  skipSuccessfulRequests?: boolean;
  message?: string;
  statusCode?: number;
}

// Default configurations for different endpoints
export const RATE_LIMIT_CONFIGS = {
  // Auth endpoints - strict limits
  login: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5,
    keyPrefix: 'rl:login:',
    message: 'Çok fazla giriş denemesi. 15 dakika sonra tekrar deneyin.',
  },
  register: {
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 3,
    keyPrefix: 'rl:register:',
    message: 'Çok fazla kayıt denemesi. 1 saat sonra tekrar deneyin.',
  },
  passwordReset: {
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 3,
    keyPrefix: 'rl:pwreset:',
    message: 'Çok fazla şifre sıfırlama isteği. 1 saat sonra tekrar deneyin.',
  },
  verifyEmail: {
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 5,
    keyPrefix: 'rl:verify:',
    message: 'Çok fazla doğrulama isteği. 1 saat sonra tekrar deneyin.',
  },
  twoFactor: {
    windowMs: 5 * 60 * 1000, // 5 minutes
    maxRequests: 5,
    keyPrefix: 'rl:2fa:',
    message: 'Çok fazla 2FA denemesi. 5 dakika sonra tekrar deneyin.',
  },
  
  // API endpoints - moderate limits
  api: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 60,
    keyPrefix: 'rl:api:',
    message: 'API istek limiti aşıldı. Lütfen bekleyin.',
  },
  
  // Generation endpoints - strict limits
  generate: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 10,
    keyPrefix: 'rl:gen:',
    message: 'Görsel oluşturma limiti aşıldı. Lütfen bekleyin.',
  },
};

// Redis client singleton
let redisClient: Redis | null = null;

export function initRateLimitRedis(client: Redis) {
  redisClient = client;
}

// Get client identifier (IP or user ID)
function getClientIdentifier(req: Request): string {
  // Prefer user ID if authenticated
  const userId = (req as any).user?.id;
  if (userId) return `user:${userId}`;
  
  // Fall back to IP address
  const forwarded = req.headers['x-forwarded-for'];
  const ip = typeof forwarded === 'string' 
    ? forwarded.split(',')[0].trim()
    : req.ip || req.socket.remoteAddress || 'unknown';
  
  return `ip:${ip}`;
}

// Rate limit response
interface RateLimitInfo {
  limit: number;
  remaining: number;
  resetTime: number;
  retryAfter?: number;
}

// Create rate limiter middleware
export function createRateLimiter(config: RateLimitConfig) {
  const {
    windowMs,
    maxRequests,
    keyPrefix = 'rl:',
    skipFailedRequests = false,
    skipSuccessfulRequests = false,
    message = 'Too many requests, please try again later.',
    statusCode = 429,
  } = config;

  return async (req: Request, res: Response, next: NextFunction) => {
    // Skip if Redis not available (fail open)
    if (!redisClient) {
      console.warn('[RateLimit] Redis not available, skipping rate limit');
      return next();
    }

    const identifier = getClientIdentifier(req);
    const key = `${keyPrefix}${identifier}`;
    const now = Date.now();
    const windowStart = now - windowMs;

    try {
      // Use Redis sorted set for sliding window
      const multi = redisClient.multi();
      
      // Remove old entries
      multi.zremrangebyscore(key, 0, windowStart);
      
      // Count current requests
      multi.zcard(key);
      
      // Add current request
      multi.zadd(key, now, `${now}:${Math.random()}`);
      
      // Set expiry
      multi.expire(key, Math.ceil(windowMs / 1000));
      
      const results = await multi.exec();
      const requestCount = (results?.[1]?.[1] as number) || 0;

      // Calculate rate limit info
      const rateLimitInfo: RateLimitInfo = {
        limit: maxRequests,
        remaining: Math.max(0, maxRequests - requestCount - 1),
        resetTime: now + windowMs,
      };

      // Set rate limit headers
      res.setHeader('X-RateLimit-Limit', rateLimitInfo.limit);
      res.setHeader('X-RateLimit-Remaining', rateLimitInfo.remaining);
      res.setHeader('X-RateLimit-Reset', Math.ceil(rateLimitInfo.resetTime / 1000));

      // Check if limit exceeded
      if (requestCount >= maxRequests) {
        rateLimitInfo.retryAfter = Math.ceil(windowMs / 1000);
        res.setHeader('Retry-After', rateLimitInfo.retryAfter);
        
        return res.status(statusCode).json({
          success: false,
          error: 'RATE_LIMIT_EXCEEDED',
          message,
          rateLimitInfo,
        });
      }

      // Store rate limit info for potential use
      (req as any).rateLimitInfo = rateLimitInfo;

      // Handle skip options
      if (skipFailedRequests || skipSuccessfulRequests) {
        res.on('finish', () => {
          const shouldSkip = 
            (skipFailedRequests && res.statusCode >= 400) ||
            (skipSuccessfulRequests && res.statusCode < 400);

          if (shouldSkip) {
            // Remove the request we just added
            redisClient?.zrem(key, `${now}:${Math.random()}`);
          }
        });
      }

      next();
    } catch (error) {
      console.error('[RateLimit] Error:', error);
      // Fail open - allow request if rate limiting fails
      next();
    }
  };
}

// Pre-configured rate limiters
export const loginRateLimiter = createRateLimiter(RATE_LIMIT_CONFIGS.login);
export const registerRateLimiter = createRateLimiter(RATE_LIMIT_CONFIGS.register);
export const passwordResetRateLimiter = createRateLimiter(RATE_LIMIT_CONFIGS.passwordReset);
export const verifyEmailRateLimiter = createRateLimiter(RATE_LIMIT_CONFIGS.verifyEmail);
export const twoFactorRateLimiter = createRateLimiter(RATE_LIMIT_CONFIGS.twoFactor);
export const apiRateLimiter = createRateLimiter(RATE_LIMIT_CONFIGS.api);
export const generateRateLimiter = createRateLimiter(RATE_LIMIT_CONFIGS.generate);

// IP-based blocking for suspicious activity
export async function blockIP(ip: string, durationMs: number = 24 * 60 * 60 * 1000) {
  if (!redisClient) return false;
  
  const key = `blocked:ip:${ip}`;
  await redisClient.set(key, '1', 'PX', durationMs);
  return true;
}

export async function isIPBlocked(ip: string): Promise<boolean> {
  if (!redisClient) return false;
  
  const key = `blocked:ip:${ip}`;
  const blocked = await redisClient.get(key);
  return blocked === '1';
}

// Middleware to check blocked IPs
export async function checkBlockedIP(req: Request, res: Response, next: NextFunction) {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = typeof forwarded === 'string' 
    ? forwarded.split(',')[0].trim()
    : req.ip || req.socket.remoteAddress || '';

  if (await isIPBlocked(ip)) {
    return res.status(403).json({
      success: false,
      error: 'IP_BLOCKED',
      message: 'Bu IP adresi geçici olarak engellenmiştir.',
    });
  }

  next();
}

export default {
  createRateLimiter,
  loginRateLimiter,
  registerRateLimiter,
  passwordResetRateLimiter,
  verifyEmailRateLimiter,
  twoFactorRateLimiter,
  apiRateLimiter,
  generateRateLimiter,
  blockIP,
  isIPBlocked,
  checkBlockedIP,
  initRateLimitRedis,
};
