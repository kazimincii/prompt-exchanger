/**
 * ===================================
 * SENTRY ERROR TRACKING SETUP
 * ===================================
 * Production error monitoring and reporting
 */

import * as Sentry from '@sentry/node';
import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

const SENTRY_DSN = process.env.SENTRY_DSN;
const NODE_ENV = process.env.NODE_ENV || 'development';

type ProfilingIntegrationConstructor = new () => any;
let ProfilingIntegrationCtor: ProfilingIntegrationConstructor | null = null;

try {
  // Lazy load native profiling dependency so dev environments without it can still boot.
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const profilingModule = require('@sentry/profiling-node') as {
    ProfilingIntegration?: ProfilingIntegrationConstructor;
  };

  if (profilingModule?.ProfilingIntegration) {
    ProfilingIntegrationCtor = profilingModule.ProfilingIntegration;
  } else {
    logger.warn('Sentry profiling integration missing, continuing without CPU profiling.');
  }
} catch (error) {
  logger.warn('Unable to load Sentry profiling integration, continuing without profiling.', {
    error: error instanceof Error ? error.message : error,
  });
}

/**
 * Initialize Sentry
 */
export function initSentry() {
  if (!SENTRY_DSN) {
    logger.warn('Sentry DSN not configured. Error tracking disabled.');
    return;
  }

  const integrations = ProfilingIntegrationCtor ? [new ProfilingIntegrationCtor()] : [];

  Sentry.init({
    dsn: SENTRY_DSN,
    environment: NODE_ENV,
    integrations,
    // Performance monitoring
    tracesSampleRate: NODE_ENV === 'production' ? 0.1 : 1.0,
    // Error sampling
    sampleRate: 1.0,
    // Session tracking
    autoSessionTracking: true,
    // Release tracking
    release: process.env.GIT_COMMIT_SHA || 'unknown',
  });

  logger.info('Sentry error tracking initialized');
}

/**
 * Sentry request handler middleware
 * Note: In Sentry v8+, Handlers are auto-instrumented
 */
export const requestHandler = () => (_req: Request, _res: Response, next: NextFunction) => next();
export const errorHandler = () => (err: Error, _req: Request, _res: Response, next: NextFunction) => {
  Sentry.captureException(err);
  next(err);
};

// Legacy compatibility
export const Handlers = {
  requestHandler,
  errorHandler,
};

/**
 * Initialize Sentry (alias for backward compatibility)
 */
export const init = initSentry;

/**
 * Capture exception with context
 */
export function captureException(error: Error, context?: Record<string, any>) {
  if (NODE_ENV === 'test') return;

  Sentry.captureException(error, {
    extra: context,
  });
}

/**
 * Capture message
 */
export function captureMessage(message: string, level: Sentry.SeverityLevel = 'info') {
  if (NODE_ENV === 'test') return;

  Sentry.captureMessage(message, level);
}

/**
 * Set user context
 */
export function setUser(user: { id: string; email?: string; username?: string }) {
  Sentry.setUser({
    id: user.id,
    email: user.email,
    username: user.username,
  });
}

/**
 * Clear user context
 */
export function clearUser() {
  Sentry.setUser(null);
}

/**
 * Custom error handler with Sentry
 */
export function errorHandlerWithSentry(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  // Capture error in Sentry
  Sentry.captureException(err, {
    extra: {
      path: req.path,
      method: req.method,
      query: req.query,
      body: req.body,
    },
  });

  // Send response
  res.status(500).json({
    error: 'Internal Server Error',
    message: NODE_ENV === 'development' ? err.message : 'Something went wrong',
    ...(NODE_ENV === 'development' && { stack: err.stack }),
  });
}
