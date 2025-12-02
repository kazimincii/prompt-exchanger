import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

// ============================================
// INPUT SANITIZATION MIDDLEWARE
// ============================================

interface SanitizationOptions {
  maxStringLength?: number;
  maxArrayLength?: number;
  maxDepth?: number;
  stripHtml?: boolean;
  checkPII?: boolean;
}

const DEFAULT_OPTIONS: SanitizationOptions = {
  maxStringLength: 10000,
  maxArrayLength: 100,
  maxDepth: 10,
  stripHtml: true,
  checkPII: true,
};

/**
 * Deep sanitize an object
 */
function deepSanitize(
  value: unknown,
  options: SanitizationOptions,
  depth: number = 0
): unknown {
  // Max depth check
  if (depth > (options.maxDepth || 10)) {
    return null;
  }

  // Handle null/undefined
  if (value === null || value === undefined) {
    return value;
  }

  // Handle strings
  if (typeof value === 'string') {
    let sanitized = value;

    // Trim and limit length
    sanitized = sanitized.trim().substring(0, options.maxStringLength || 10000);

    // Strip HTML if enabled
    if (options.stripHtml) {
      sanitized = sanitized.replace(/<[^>]*>/g, '');
    }

    // Remove null bytes
    sanitized = sanitized.replace(/\0/g, '');

    return sanitized;
  }

  // Handle numbers
  if (typeof value === 'number') {
    if (!isFinite(value)) {
      return 0;
    }
    return value;
  }

  // Handle booleans
  if (typeof value === 'boolean') {
    return value;
  }

  // Handle arrays
  if (Array.isArray(value)) {
    return value
      .slice(0, options.maxArrayLength || 100)
      .map(item => deepSanitize(item, options, depth + 1));
  }

  // Handle objects
  if (typeof value === 'object') {
    const sanitized: Record<string, unknown> = {};

    for (const [key, val] of Object.entries(value)) {
      // Sanitize key
      const sanitizedKey = key.trim().substring(0, 100);
      
      // Skip prototype pollution attempts
      if (sanitizedKey === '__proto__' || sanitizedKey === 'constructor' || sanitizedKey === 'prototype') {
        logger.warn('Prototype pollution attempt detected');
        continue;
      }

      sanitized[sanitizedKey] = deepSanitize(val, options, depth + 1);
    }

    return sanitized;
  }

  // Default: return null for unsupported types
  return null;
}

/**
 * Sanitize request body middleware
 */
export function sanitizeBody(options: SanitizationOptions = {}) {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  return (req: Request, _res: Response, next: NextFunction): void => {
    if (req.body && typeof req.body === 'object') {
      req.body = deepSanitize(req.body, opts);

      // Check for PII if enabled
      if (opts.checkPII) {
        const bodyString = JSON.stringify(req.body);
        const piiResult = securityCheck(bodyString);

        if (piiResult.hasPII) {
          logger.warn('PII detected in request body', {
            path: req.path,
            requestId: req.requestId,
            warnings: piiResult.warnings,
          });

          // Mask PII in logs
          req.body = JSON.parse(maskPII(bodyString));
        }
      }
    }

    next();
  };
}

/**
 * Sanitize query parameters
 */
export function sanitizeQuery(options: SanitizationOptions = {}) {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  return (req: Request, _res: Response, next: NextFunction): void => {
    if (req.query && typeof req.query === 'object') {
      req.query = deepSanitize(req.query, opts) as typeof req.query;
    }

    next();
  };
}

/**
 * Combined sanitization middleware
 */
export function sanitizeInput(options: SanitizationOptions = {}) {
  const bodyMiddleware = sanitizeBody(options);
  const queryMiddleware = sanitizeQuery(options);

  return (req: Request, res: Response, next: NextFunction): void => {
    bodyMiddleware(req, res, (err) => {
      if (err) return next(err);
      queryMiddleware(req, res, next);
    });
  };
}

// ============================================
// SECURITY FILTER UTILITIES
// ============================================

interface SecurityCheckResult {
  isClean: boolean;
  hasPII: boolean;
  hasCopyright: boolean;
  hasInappropriate: boolean;
  warnings: string[];
  maskedText: string;
}

// PII Patterns
const PII_PATTERNS: Record<string, RegExp> = {
  email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/gi,
  phone: /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{2}[-.\s]?\d{2}/gi,
  tcKimlik: /\b[1-9]\d{10}\b/g,
  creditCard: /\b(?:\d{4}[-.\s]?){3}\d{4}\b/g,
  ssn: /\b\d{3}[-.\s]?\d{2}[-.\s]?\d{4}\b/g,
  ipAddress: /\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b/g,
};

/**
 * Check text for PII and security issues
 */
function securityCheck(text: string): SecurityCheckResult {
  const warnings: string[] = [];
  let maskedText = text;
  let hasPII = false;

  for (const [type, pattern] of Object.entries(PII_PATTERNS)) {
    pattern.lastIndex = 0;
    if (pattern.test(text)) {
      hasPII = true;
      warnings.push(`PII detected: ${type}`);
      pattern.lastIndex = 0;
      maskedText = maskedText.replace(pattern, `[${type.toUpperCase()}_MASKED]`);
    }
  }

  return {
    isClean: !hasPII,
    hasPII,
    hasCopyright: false,
    hasInappropriate: false,
    warnings,
    maskedText,
  };
}

/**
 * Mask PII in text
 */
function maskPII(text: string): string {
  let masked = text;
  for (const pattern of Object.values(PII_PATTERNS)) {
    pattern.lastIndex = 0;
    masked = masked.replace(pattern, '***');
  }
  return masked;
}

export { securityCheck, maskPII };

export default {
  sanitizeBody,
  sanitizeQuery,
  sanitizeInput,
  securityCheck,
  maskPII,
};
