import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { logger } from '../utils/logger';

// ============================================
// VALIDATION MIDDLEWARE
// ============================================

/**
 * Validates request body against Zod schema
 */
export function validateBody(schema: ZodSchema) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validated = await schema.parseAsync(req.body);
      req.body = validated;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        logger.warn('Validation failed:', {
          path: req.path,
          method: req.method,
          errors,
        });

        return res.status(400).json({
          error: 'Validation Error',
          message: 'Invalid request data',
          details: errors,
        });
      }

      logger.error('Unexpected validation error:', error);
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'An unexpected error occurred during validation',
      });
    }
  };
}

/**
 * Validates request query parameters against Zod schema
 */
export function validateQuery(schema: ZodSchema) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Convert numeric strings to numbers for validation
      const query: Record<string, unknown> = { ...req.query };
      Object.keys(query).forEach((key) => {
        const value = query[key];
        if (typeof value === 'string' && !isNaN(Number(value))) {
          query[key] = Number(value);
        }
      });

      const validated = await schema.parseAsync(query);
      req.query = validated as typeof req.query;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        logger.warn('Query validation failed:', {
          path: req.path,
          method: req.method,
          errors,
        });

        return res.status(400).json({
          error: 'Validation Error',
          message: 'Invalid query parameters',
          details: errors,
        });
      }

      logger.error('Unexpected query validation error:', error);
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'An unexpected error occurred during query validation',
      });
    }
  };
}

/**
 * Validates request params against Zod schema
 */
export function validateParams(schema: ZodSchema) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validated = await schema.parseAsync(req.params);
      req.params = validated;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        logger.warn('Params validation failed:', {
          path: req.path,
          method: req.method,
          errors,
        });

        return res.status(400).json({
          error: 'Validation Error',
          message: 'Invalid URL parameters',
          details: errors,
        });
      }

      logger.error('Unexpected params validation error:', error);
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'An unexpected error occurred during params validation',
      });
    }
  };
}
