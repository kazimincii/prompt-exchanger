import { createVersionedRouter } from '../../middleware/apiVersion.middleware';

// Import all route modules
import authRoutes from '../auth.routes';
import promptBuilderRoutes from '../promptBuilder.routes';
import imageRoutes from '../image.routes';
import promptHistoryRoutes from '../promptHistory.routes';
import marketplaceRoutes from '../marketplace.routes';
import schedulerRoutes from '../scheduler.routes';
import webhookRoutes from '../webhook.routes';
import communityRoutes from '../community.routes';
import aiRoutes from '../ai.routes';
import templateRoutes from '../template.routes';
import notificationRoutes from '../notification.routes';
import socialRoutes from '../social.routes';
import collectionsRoutes from '../collections.routes';
import apiKeysRoutes from '../apiKeys.routes';
import twoFactorRoutes from '../twoFactor.routes';
import oauthRoutes from '../oauth.routes';
import profileRoutes from '../profile.routes';
import paymentRoutes from '../payment.routes';
import analyticsRoutes from '../analytics.routes';
import protectedRoutes from '../protected.routes';
import filesRoutes from '../files.routes';
import assetsRoutes from '../assets.routes';
import trendingRoutes from '../trending.routes';
import batchRoutes from '../batch.routes';
import workflowRoutes from '../workflow.routes';
import adminRoutes from '../admin.routes';

// ============================================
// V1 API ROUTER
// ============================================

const v1Router = createVersionedRouter({ version: 1 });

// Mount all routes under v1
v1Router.use('/auth', authRoutes);
v1Router.use('/auth', oauthRoutes); // OAuth routes also under /auth
v1Router.use('/prompt-builder', promptBuilderRoutes);
v1Router.use('/images', imageRoutes);
v1Router.use('/history', promptHistoryRoutes);
v1Router.use('/marketplace', marketplaceRoutes);
v1Router.use('/scheduler', schedulerRoutes);
v1Router.use('/webhooks', webhookRoutes);
v1Router.use('/community', communityRoutes);
v1Router.use('/ai', aiRoutes);
v1Router.use('/templates', templateRoutes);
v1Router.use('/notifications', notificationRoutes);
v1Router.use('/social', socialRoutes);
v1Router.use('/collections', collectionsRoutes);
v1Router.use('/keys', apiKeysRoutes);
v1Router.use('/2fa', twoFactorRoutes);
v1Router.use('/profiles', profileRoutes);
v1Router.use('/payments', paymentRoutes);
v1Router.use('/analytics', analyticsRoutes);
v1Router.use('/protected', protectedRoutes);
v1Router.use('/files', filesRoutes);
v1Router.use('/assets', assetsRoutes);
v1Router.use('/trending', trendingRoutes);
v1Router.use('/batch', batchRoutes);
v1Router.use('/workflows', workflowRoutes);
v1Router.use('/admin', adminRoutes);

// V1 API info endpoint
v1Router.get('/', (_req, res) => {
  res.json({
    version: 'v1',
    message: 'FLUX AI PRO API v1',
    status: 'active',
    endpoints: [
      '/auth',
      '/prompt-builder',
      '/images',
      '/history',
      '/marketplace',
      '/scheduler',
      '/webhooks',
      '/community',
      '/ai',
      '/templates',
      '/notifications',
      '/social',
      '/collections',
      '/keys',
      '/2fa',
      '/profiles',
      '/payments',
      '/analytics',
      '/protected',
      '/files',
      '/assets',
      '/trending',
      '/batch',
      '/workflows',
      '/admin',
    ],
  });
});

export default v1Router;
