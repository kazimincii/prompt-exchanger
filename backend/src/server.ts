import dotenv from 'dotenv';
dotenv.config();

// Validate environment variables first
import { validateEnv } from './config/env.validation';
validateEnv();

import app from './app';
import { connectDatabase, disconnectDatabase } from './config/database';
import { connectRedis, disconnectRedis } from './config/redis';
import { logger } from './utils/logger';
import { websocketService } from './services/websocket.service';
import * as Sentry from './config/sentry';

const PORT = process.env.PORT || 3000;

// Initialize Sentry
Sentry.initSentry();
let httpServer: any;

export async function startServer() {
  try {
    await connectDatabase();
    await connectRedis();

    httpServer = app.listen(PORT, () => {
      logger.info(`?? Server running on port ${PORT}`);
      logger.info(`?? Environment: ${process.env.NODE_ENV}`);
      logger.info(`?? API URL: http://localhost:${PORT}`);
      logger.info(`?? Health check: http://localhost:${PORT}/health`);
    });

    // Initialize WebSocket server
    websocketService.initialize(httpServer);
    logger.info(`WebSocket server initialized`);

    const gracefulShutdown = async (signal: string) => {
      logger.info(`
${signal} received. Starting graceful shutdown...`);

      httpServer?.close(async () => {
        logger.info('HTTP server closed');

        try {
          await disconnectDatabase();
          await disconnectRedis();
          logger.info('? Graceful shutdown completed');
          process.exit(0);
        } catch (error) {
          logger.error('Error during shutdown:', error);
          process.exit(1);
        }
      });

      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    });
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      process.exit(1);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

export async function stopServer() {
  if (httpServer) {
    await new Promise<void>((resolve) => httpServer.close(() => resolve()));
  }
  await disconnectRedis();
  await disconnectDatabase();
}

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export { app };
