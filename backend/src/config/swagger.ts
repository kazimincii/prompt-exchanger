import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'FLUX AI PRO API',
      version: '2.0.0',
      description: 'Unified API documentation for FLUX AI PRO platform',
      contact: {
        name: 'API Support',
        email: 'support@fluxai.pro',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000/api',
        description: 'Development Server',
      },
      {
        url: 'https://api.fluxai.pro/api',
        description: 'Production Server',
      },
    ],
    tags: [
      { name: 'Authentication', description: 'User authentication endpoints' },
      { name: 'API Keys', description: 'API key management' },
      { name: 'Collections', description: 'Image collection management' },
      { name: 'Social', description: 'Social features - follows, likes, comments' },
      { name: 'Two-Factor Authentication', description: '2FA setup and management' },
      { name: 'OAuth', description: 'OAuth provider authentication' },
      { name: 'Batch Generation', description: 'Batch image generation' },
      { name: 'Workflows', description: 'Workflow management' },
      { name: 'Images', description: 'Image generation and management' },
      { name: 'Templates', description: 'Prompt templates' },
      { name: 'Marketplace', description: 'Marketplace features' },
      { name: 'Profile', description: 'User profile management' },
      { name: 'Notifications', description: 'User notifications' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token obtained from login or OAuth',
        },
        apiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'X-API-Key',
          description: 'API key for programmatic access',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: [
    './src/config/swagger-definitions.ts',
    './src/routes/*.ts',
    './src/controllers/*.ts',
    './src/schemas/*.ts',
  ],
};

export const swaggerSpec = swaggerJsdoc(options);
