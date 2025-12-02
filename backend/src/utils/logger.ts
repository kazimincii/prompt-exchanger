import winston from 'winston';
import * as Sentry from '@sentry/node';

type ProfilingNodeModule = {
  nodeProfilingIntegration?: () => any;
};

let profilingModule: ProfilingNodeModule | null = null;
try {
  // Dynamically load to avoid native dependency issues on unsupported platforms.
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  profilingModule = require('@sentry/profiling-node') as ProfilingNodeModule;
} catch (error) {
  console.warn(
    'Sentry profiling module unavailable, continuing without CPU profiling.',
    error instanceof Error ? error.message : error
  );
}

// Initialize Sentry if DSN is provided
if (process.env.SENTRY_DSN) {
  const integrations = profilingModule?.nodeProfilingIntegration
    ? [profilingModule.nodeProfilingIntegration()]
    : [];

  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    integrations,
    // Performance Monitoring
    tracesSampleRate: 1.0, // Capture 100% of the transactions
    // Set sampling rate for profiling - this is relative to tracesSampleRate
    profilesSampleRate: 1.0,
  });
}

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let metaString = '';
    if (Object.keys(meta).length > 0) {
      metaString = JSON.stringify(meta, null, 2);
    }
    return `${timestamp} [${level}]: ${message} ${metaString}`;
  })
);

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: logFormat,
  transports: [
    // Console output
    new winston.transports.Console({
      format: consoleFormat,
    }),
    // File output for errors
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
    }),
    // File output for all logs
    new winston.transports.File({
      filename: 'logs/combined.log',
    }),
  ],
});

// Create logs directory if it doesn't exist
import fs from 'fs';
import path from 'path';

const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// ============================================
// REQUEST ID LOGGING SUPPORT
// ============================================

/**
 * Creates a child logger with request ID context.
 * Use this in request handlers to include request-id in all log entries.
 * 
 * @example
 * const reqLogger = createRequestLogger(req.requestId);
 * reqLogger.info('Processing request', { userId: '123' });
 */
export function createRequestLogger(requestId: string): winston.Logger {
  return logger.child({ requestId });
}

/**
 * Logs with request ID context.
 * Convenience function for one-off logs with request ID.
 */
export function logWithRequestId(
  level: 'info' | 'warn' | 'error' | 'debug',
  requestId: string,
  message: string,
  meta?: Record<string, unknown>
): void {
  logger.log(level, message, { requestId, ...meta });
}

/**
 * Express middleware to attach request-scoped logger.
 * Adds req.logger with requestId already bound.
 */
export function requestLoggerMiddleware(
  req: Express.Request & { requestId?: string; logger?: winston.Logger },
  _res: Express.Response,
  next: () => void
): void {
  if (req.requestId) {
    req.logger = createRequestLogger(req.requestId);
  }
  next();
}
