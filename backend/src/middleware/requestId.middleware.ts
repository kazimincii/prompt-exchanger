import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

// ============================================
// REQUEST ID MIDDLEWARE
// ============================================

/**
 * Adds a unique request ID to each request
 * Useful for tracing and logging
 */
export function requestId(req: Request, res: Response, next: NextFunction) {
  const requestId = req.get('X-Request-ID') || uuidv4();

  // Add to request object
  (req as any).requestId = requestId;

  // Add to response headers
  res.setHeader('X-Request-ID', requestId);

  next();
}
