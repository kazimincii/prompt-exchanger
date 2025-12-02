import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { logger } from './utils/logger';
import { metricsMiddleware, metricsHandler } from './monitoring/metrics';
import { requestId } from './middleware/requestId.middleware';
import { extractApiVersion } from './middleware/apiVersion.middleware';
import { sanitizeInput } from './middleware/inputSanitization.middleware';
import { ipBlockingMiddleware, detectSuspiciousActivity } from './middleware/ipBlocking.middleware';
import { getLiveness, getHealthStatus } from './utils/health';
import { corsOptions, validateCorsConfig } from './config/cors.config';
import { i18nMiddleware } from './config/i18n';
import * as Sentry from './config/sentry';

const app: Application = express();

// ============================================
// MIDDLEWARE
// ============================================

// Request ID - Add unique ID to each request
app.use(requestId);

// IP Blocking - Block malicious IPs
app.use(ipBlockingMiddleware);

// Suspicious Activity Detection
app.use(detectSuspiciousActivity);

// API Version extraction
app.use(extractApiVersion);

// Metrics - Track HTTP requests
app.use(metricsMiddleware);

// Sentry - Error tracking and performance monitoring
if (process.env.NODE_ENV === 'production') {
  app.use(Sentry.Handlers.requestHandler());
  // tracingHandler is auto-instrumented in Sentry v8+
}

// Security - Enhanced Helmet configuration
app.use(
  helmet({
    contentSecurityPolicy: process.env.NODE_ENV === 'production' ? {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
      },
    } : false, // Disable in development for easier debugging
    crossOriginEmbedderPolicy: false, // May interfere with image serving
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
);

// CORS - Production whitelist (imported from config)
// Validate CORS configuration on startup
validateCorsConfig();
app.use(cors(corsOptions));

// Body parsing with size limits
// JSON body limit: 1MB (for API requests)
// File upload limit: 10MB (handled by multer)
// Skip JSON parsing for Stripe webhook
app.use((req, res, next) => {
  if (req.originalUrl === '/api/payments/webhook') {
    next();
  } else {
    express.json({ limit: '1mb' })(req, res, (err) => {
      if (err && err.type === 'entity.too.large') {
        return res.status(413).json({
          success: false,
          error: 'PAYLOAD_TOO_LARGE',
          message: 'Request body exceeds 1MB limit',
        });
      }
      if (err) return next(err);
      next();
    });
  }
});

app.use((req, res, next) => {
  if (req.originalUrl === '/api/payments/webhook') {
    next();
  } else {
    express.urlencoded({ extended: true, limit: '1mb' })(req, res, (err) => {
      if (err && err.type === 'entity.too.large') {
        return res.status(413).json({
          success: false,
          error: 'PAYLOAD_TOO_LARGE',
          message: 'Request body exceeds 1MB limit',
        });
      }
      if (err) return next(err);
      next();
    });
  }
});

// Input sanitization
app.use(sanitizeInput({ checkPII: true }));

// i18n - Multi-language support
app.use(i18nMiddleware);

// Static files - Serve uploaded images (public only)
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads', 'public')));

// Private uploads require authentication (handled in routes)

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: {
      write: (message) => logger.info(message.trim()),
    },
  }));
}

// ============================================
// ROUTES
// ============================================

// Liveness probe - Simple check if app is running
app.get('/health', (_req: Request, res: Response) => {
  const health = getLiveness();
  res.status(200).json({
    ...health,
    environment: process.env.NODE_ENV,
  });
});

// Readiness probe - Check if app is ready to serve traffic
app.get('/ready', async (_req: Request, res: Response) => {
  try {
    const health = await getHealthStatus();

    // Return 503 if unhealthy (for k8s readiness probe)
    const statusCode = health.status === 'unhealthy' ? 503 : 200;

    res.status(statusCode).json(health);
  } catch (error) {
    logger.error('Readiness check failed:', error);
    res.status(503).json({
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    });
  }
});

// Prometheus metrics endpoint
app.get('/metrics', metricsHandler);

// Sentry error handler (must be after routes, before other error handlers)
if (process.env.NODE_ENV === 'production') {
  app.use(Sentry.Handlers.errorHandler());
}

// API v1 routes
app.get('/api', (_req: Request, res: Response) => {
  res.status(200).json({
    message: 'FLUX AI PRO - Unified API',
    version: '2.0.0',
    documentation: '/api-docs',
  });
});

// Import versioned routers
import v1Router from './routes/v1/index';
import v2Router from './routes/v2/index';
import passport from './config/passport';
import { setupSwagger } from './config/swagger.config';

// Initialize Passport
app.use(passport.initialize());

// Setup Swagger API documentation
setupSwagger(app);

// Mount versioned API routes
app.use('/api/v1', v1Router);
app.use('/api/v2', v2Router);

// Legacy routes (backwards compatibility - redirect to v1)
// These will be deprecated in future releases
import authRoutes from './routes/auth.routes';
import oauthRoutes from './routes/oauth.routes';
import { deprecatedEndpoint } from './middleware/apiVersion.middleware';

app.use('/api/auth', deprecatedEndpoint('Use /api/v1/auth instead', '2025-12-31'), authRoutes);
app.use('/api/auth', oauthRoutes); // OAuth also under legacy /api/auth

// ============================================
// PROVIDER STATUS ENDPOINT
// ============================================

import { providerRegistry } from './services/providerAdapter.service';

app.get('/api/providers/status', async (_req: Request, res: Response) => {
  try {
    const status = await providerRegistry.getAllStatus();
    res.status(200).json({
      success: true,
      data: status,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error('Provider status check failed:', error);
    res.status(500).json({ error: 'Failed to check provider status' });
  }
});

// ============================================
// QUEUE STATUS ENDPOINT (Admin only in production)
// ============================================

import { queueOrchestrator } from './services/queueOrchestrator.service';

app.get('/api/queues/stats', async (_req: Request, res: Response) => {
  try {
    const stats = await queueOrchestrator.getQueueStats();
    res.status(200).json({
      success: true,
      data: stats,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error('Queue stats check failed:', error);
    res.status(500).json({ error: 'Failed to get queue stats' });
  }
});

// ============================================
// ERROR HANDLING
// ============================================

// 404 Handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Cannot ${req.method} ${req.path}`,
  });
});

// Sentry error handler (must be before other error handlers)
if (process.env.NODE_ENV === 'production') {
  app.use(Sentry.Handlers.errorHandler());
}

// Global error handler
app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
  logger.error('Unhandled error:', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

export default app;
