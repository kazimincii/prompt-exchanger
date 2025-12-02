/**
 * Request ID Middleware
 * 
 * Generates or propagates request-id header for tracing.
 * 
 * @module middleware/requestId
 */

import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

// Extend Express Request type
declare global {
  // Avoid duplicate modifiers by merging declaration once
  namespace Express {
    // requestId should be optional to avoid conflicts with other libs
    interface Request {
      requestId?: string;
    }
  }
}

/**
 * Request ID middleware.
 * Generates a UUID if no x-request-id header is present.
 * Propagates existing x-request-id header.
 */
export function requestIdMiddleware(req: Request, res: Response, next: NextFunction): void {
  // Get existing request ID or generate new one
  const requestId = (req.headers['x-request-id'] as string) || uuidv4();
  
  // Attach to request object
  req.requestId = requestId;
  
  // Set response header
  res.setHeader('x-request-id', requestId);
  
  next();
}

/**
 * Gets the request ID from the request object.
 */
export function getRequestId(req: Request): string {
  return req.requestId ?? 'unknown';
}

export default requestIdMiddleware;
