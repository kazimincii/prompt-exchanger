// ============================================
// SWAGGER UI CONFIGURATION
// ============================================

import swaggerUi from 'swagger-ui-express';
import { Application } from 'express';
import { swaggerSpec } from './swagger';
import { logger } from '../utils/logger';

/**
 * Setup Swagger UI documentation
 */
export function setupSwagger(app: Application): void {
  // Swagger UI options
  const options = {
    explorer: true,
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'FLUX AI PRO API Docs',
  };

  // Serve Swagger UI
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, options));

  // JSON spec endpoint
  app.get('/api-docs.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });

  logger.info(`📚 Swagger docs available at /api-docs`);
}
