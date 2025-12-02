/**
 * ===================================
 * PRODUCTION CORS CONFIGURATION
 * ===================================
 * Secure CORS settings for production
 */

import { CorsOptions } from 'cors';
import { logger } from '../utils/logger';

const NODE_ENV = process.env.NODE_ENV || 'development';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3001';

/**
 * Parse allowed origins from environment
 */
function getAllowedOrigins(): string[] {
  const origins = FRONTEND_URL.split(',').map((url) => url.trim());

  // In production, don't allow wildcard origins
  if (NODE_ENV === 'production') {
    return origins.filter((origin) => origin.startsWith('http'));
  }

  // In development, allow localhost variations
  return [
    ...origins,
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:5173',
    'http://localhost:5174',
  ];
}

/**
 * CORS configuration
 */
export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    const allowedOrigins = getAllowedOrigins();

    // Allow requests with no origin (mobile apps, curl, Postman) only in development
    if (!origin) {
      if (NODE_ENV === 'development') {
        return callback(null, true);
      } else {
        logger.warn('CORS blocked: No origin header');
        return callback(new Error('Origin required'), false);
      }
    }

    // Check if origin is allowed
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      logger.warn('CORS blocked origin:', { origin, allowedOrigins });
      // Return 403 Forbidden for non-whitelisted origins
      const error = new Error(`Origin ${origin} not allowed by CORS`) as Error & { status: number };
      error.status = 403;
      callback(error, false);
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-API-Version',
    'X-Request-ID',
    'X-Requested-With',
  ],
  exposedHeaders: [
    'X-API-Version',
    'X-Request-ID',
    'X-RateLimit-Limit',
    'X-RateLimit-Remaining',
    'X-RateLimit-Reset',
  ],
  maxAge: 86400, // 24 hours
  optionsSuccessStatus: 204,
};

/**
 * Validate CORS configuration on startup
 */
export function validateCorsConfig() {
  const allowedOrigins = getAllowedOrigins();

  logger.info('CORS Configuration:', {
    environment: NODE_ENV,
    allowedOrigins,
    credentialsEnabled: corsOptions.credentials,
  });

  if (NODE_ENV === 'production' && allowedOrigins.length === 0) {
    logger.error('FATAL: No CORS origins configured for production!');
    process.exit(1);
  }

  if (NODE_ENV === 'production' && allowedOrigins.some((o) => o.includes('localhost'))) {
    logger.warn('WARNING: Localhost origins detected in production CORS config');
  }
}
