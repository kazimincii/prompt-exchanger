/**
 * JWT Configuration
 * 
 * Validates JWT secrets on startup and provides configuration.
 * 
 * @module config/jwt
 */

import { logger } from '../utils/logger';

// ============================================
// CONSTANTS
// ============================================

const MIN_SECRET_LENGTH = 32;
const DEFAULT_SECRETS = ['secret', 'your-secret-key', 'change-me', 'jwt-secret'];

// ============================================
// TYPES
// ============================================

export interface JWTConfig {
  accessSecret: string;
  refreshSecret: string;
  accessExpiresIn: string;
  refreshExpiresIn: string;
}

// ============================================
// VALIDATION
// ============================================

/**
 * Checks if a secret is a default/insecure value.
 */
export function isDefaultSecret(secret: string): boolean {
  const lowerSecret = secret.toLowerCase();
  return DEFAULT_SECRETS.some(d => lowerSecret.includes(d));
}

/**
 * Validates JWT configuration on startup.
 * Throws error if secrets are insecure in production.
 */
export function validateJWTConfig(): JWTConfig {
  const accessSecret = process.env.JWT_ACCESS_SECRET || '';
  const refreshSecret = process.env.JWT_REFRESH_SECRET || '';
  const isProduction = process.env.NODE_ENV === 'production';

  const errors: string[] = [];

  // Check access secret
  if (!accessSecret) {
    errors.push('JWT_ACCESS_SECRET is not set');
  } else if (accessSecret.length < MIN_SECRET_LENGTH) {
    errors.push(`JWT_ACCESS_SECRET must be at least ${MIN_SECRET_LENGTH} characters`);
  } else if (isDefaultSecret(accessSecret)) {
    errors.push('JWT_ACCESS_SECRET appears to be a default/insecure value');
  }

  // Check refresh secret
  if (!refreshSecret) {
    errors.push('JWT_REFRESH_SECRET is not set');
  } else if (refreshSecret.length < MIN_SECRET_LENGTH) {
    errors.push(`JWT_REFRESH_SECRET must be at least ${MIN_SECRET_LENGTH} characters`);
  } else if (isDefaultSecret(refreshSecret)) {
    errors.push('JWT_REFRESH_SECRET appears to be a default/insecure value');
  }

  // In production, fail on any errors
  if (isProduction && errors.length > 0) {
    logger.error('JWT configuration validation failed', { errors });
    throw new Error(`JWT configuration invalid: ${errors.join(', ')}`);
  }

  // In development, warn but continue
  if (errors.length > 0) {
    logger.warn('JWT configuration warnings (non-production)', { errors });
  }

  return {
    accessSecret: accessSecret || 'dev-access-secret-change-in-production',
    refreshSecret: refreshSecret || 'dev-refresh-secret-change-in-production',
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
  };
}

// Export validated config
let jwtConfig: JWTConfig | null = null;

export function getJWTConfig(): JWTConfig {
  if (!jwtConfig) {
    jwtConfig = validateJWTConfig();
  }
  return jwtConfig;
}

export default getJWTConfig;
