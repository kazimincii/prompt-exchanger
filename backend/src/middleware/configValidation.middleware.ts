import { Request, Response, NextFunction } from 'express';
import { z, ZodError, ZodSchema } from 'zod';
import { logger } from '../utils/logger';

// ============================================
// UNIFIED ERROR RESPONSE
// ============================================

interface ErrorResponse {
  error: string;
  message: string;
  code: string;
  details?: unknown;
  requestId?: string;
  timestamp: string;
}

function createErrorResponse(
  error: string,
  message: string,
  code: string,
  details?: unknown,
  requestId?: string
): ErrorResponse {
  return {
    error,
    message,
    code,
    details,
    requestId,
    timestamp: new Date().toISOString(),
  };
}

// ============================================
// VALIDATION MIDDLEWARE
// ============================================

type ValidationTarget = 'body' | 'query' | 'params';

interface ValidationOptions {
  stripUnknown?: boolean;
  allowPartial?: boolean;
}

/**
 * Validate request data against Zod schema
 */
export function validate(
  schema: ZodSchema,
  target: ValidationTarget = 'body',
  options: ValidationOptions = {}
) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = req[target];
      
      // Parse with Zod
      const parsed = await schema.parseAsync(data);
      
      // Replace request data with parsed (and sanitized) data
      if (options.stripUnknown !== false) {
        req[target] = parsed;
      }
      
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const response = createErrorResponse(
          'Validation Error',
          'Request validation failed',
          'VALIDATION_ERROR',
          formatZodErrors(error),
          req.requestId
        );

        logger.warn('Validation failed:', {
          path: req.path,
          target,
          errors: error.errors,
          requestId: req.requestId,
        });

        res.status(400).json(response);
        return;
      }

      next(error);
    }
  };
}

/**
 * Format Zod errors for response
 */
function formatZodErrors(error: ZodError): Record<string, string[]> {
  const formatted: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const path = issue.path.join('.') || '_root';
    if (!formatted[path]) {
      formatted[path] = [];
    }
    formatted[path].push(issue.message);
  }

  return formatted;
}

// ============================================
// COMMON VALIDATION SCHEMAS
// ============================================

// ID parameter
export const idParamSchema = z.object({
  id: z.string().uuid('Invalid ID format'),
});

// Pagination query
export const paginationSchema = z.object({
  page: z.string().optional().transform(v => Math.max(1, parseInt(v || '1', 10))),
  limit: z.string().optional().transform(v => Math.min(100, Math.max(1, parseInt(v || '20', 10)))),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

// Search query
export const searchQuerySchema = paginationSchema.extend({
  q: z.string().optional(),
  filters: z.string().optional().transform(v => {
    if (!v) return undefined;
    try {
      return JSON.parse(v);
    } catch {
      return undefined;
    }
  }),
});

// ============================================
// INPUT SANITIZATION
// ============================================

/**
 * Sanitize string input
 */
export function sanitizeString(value: string): string {
  return value
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML/script tags
    .substring(0, 10000); // Max length
}

/**
 * Create sanitized string schema
 */
export function sanitizedString(options?: {
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
}) {
  // Using any to avoid complex Zod type chain issues
  let schema: any = z.string().transform(sanitizeString);

  if (options?.minLength) {
    schema = schema.refine((v: string) => v.length >= options.minLength!, {
      message: `Must be at least ${options.minLength} characters`,
    });
  }

  if (options?.maxLength) {
    schema = schema.refine((v: string) => v.length <= options.maxLength!, {
      message: `Must be at most ${options.maxLength} characters`,
    });
  }

  if (options?.pattern) {
    schema = schema.refine((v: string) => options.pattern!.test(v), {
      message: 'Invalid format',
    });
  }

  return schema;
}

// ============================================
// JSON SIZE LIMITER
// ============================================

/**
 * Limit JSON body size
 */
export function jsonSizeLimit(maxSize: number = 1024 * 1024) { // 1MB default
  return (req: Request, res: Response, next: NextFunction): void => {
    const contentLength = parseInt(req.get('content-length') || '0', 10);

    if (contentLength > maxSize) {
      const response = createErrorResponse(
        'Payload Too Large',
        `Request body exceeds ${maxSize} bytes limit`,
        'PAYLOAD_TOO_LARGE',
        { maxSize, received: contentLength },
        req.requestId
      );

      res.status(413).json(response);
      return;
    }

    next();
  };
}

// ============================================
// EXPORT COMBINED VALIDATION
// ============================================

export const configValidation = {
  validate,
  idParamSchema,
  paginationSchema,
  searchQuerySchema,
  sanitizedString,
  sanitizeString,
  jsonSizeLimit,
  createErrorResponse,
};

export default configValidation;
