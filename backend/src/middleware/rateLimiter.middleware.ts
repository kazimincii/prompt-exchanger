import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { createClient } from 'redis';
import { logger } from '../utils/logger';

type SendCommandFn = (...args: string[]) => Promise<unknown>;

// ============================================
// RATE LIMITING MIDDLEWARE
// ============================================

// Create Redis client for rate limiting
const redisClient = createClient({
  socket: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
  },
  password: process.env.REDIS_PASSWORD,
});

redisClient.on('error', (err) => {
  logger.error('Redis rate limiter error:', err);
});

// Connect to Redis
redisClient.connect().catch((err) => {
  logger.error('Failed to connect Redis for rate limiting:', err);
});

const redisSendCommand: SendCommandFn = (...command: string[]) =>
  redisClient.sendCommand(command);

const createRedisStore = (prefix: string) =>
  new RedisStore({
    prefix,
    sendCommand: redisSendCommand as any,
  });

/**
 * General API rate limiter
 * 100 requests per 15 minutes per IP
 */
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  store: createRedisStore('rl:general:'),
  message: {
    error: 'Too Many Requests',
    message: 'Too many requests from this IP, please try again after 15 minutes',
  },
  handler: (req, res) => {
    logger.warn('Rate limit exceeded:', {
      ip: req.ip,
      path: req.path,
      method: req.method,
    });

    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Too many requests from this IP, please try again after 15 minutes',
    });
  },
});

/**
 * Authentication rate limiter
 * 5 requests per 15 minutes per IP (stricter)
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful logins
  store: createRedisStore('rl:auth:'),
  message: {
    error: 'Too Many Requests',
    message: 'Too many authentication attempts from this IP, please try again after 15 minutes',
  },
  handler: (req, res) => {
    logger.warn('Auth rate limit exceeded:', {
      ip: req.ip,
      path: req.path,
      method: req.method,
      body: { email: req.body?.email }, // Log email for security monitoring
    });

    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Too many authentication attempts from this IP, please try again after 15 minutes',
    });
  },
});

/**
 * Image generation rate limiter
 * 10 requests per hour per IP (expensive operation)
 */
export const imageGenerationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 generations per hour
  standardHeaders: true,
  legacyHeaders: false,
  store: createRedisStore('rl:image:'),
  message: {
    error: 'Too Many Requests',
    message: 'Too many image generation requests, please try again after 1 hour',
  },
  handler: (req, res) => {
    logger.warn('Image generation rate limit exceeded:', {
      ip: req.ip,
      userId: req.user?.userId,
      path: req.path,
    });

    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Too many image generation requests, please try again after 1 hour',
    });
  },
});

/**
 * Registration rate limiter
 * 3 registrations per hour per IP (prevent abuse)
 */
export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 registrations per hour
  standardHeaders: true,
  legacyHeaders: false,
  store: createRedisStore('rl:register:'),
  message: {
    error: 'Too Many Requests',
    message: 'Too many registration attempts, please try again after 1 hour',
  },
  handler: (req, res) => {
    logger.warn('Registration rate limit exceeded:', {
      ip: req.ip,
      path: req.path,
      body: { email: req.body?.email },
    });

    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Too many registration attempts, please try again after 1 hour',
    });
  },
});

/**
 * Refresh token limiter
 * 20 refreshes per hour per IP
 */
export const refreshLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  store: createRedisStore('rl:refresh:'),
  message: {
    error: 'Too Many Requests',
    message: 'Too many refresh attempts, please try again later',
  },
  handler: (req, res) => {
    logger.warn('Refresh rate limit exceeded:', {
      ip: req.ip,
      path: req.path,
      ua: req.headers['user-agent'],
    });

    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Too many refresh attempts, please try again later',
    });
  },
});

export { redisClient as rateLimiterRedis };
