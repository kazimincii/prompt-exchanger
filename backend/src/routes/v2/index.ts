import { createVersionedRouter } from '../../middleware/apiVersion.middleware';

// ============================================
// V2 API ROUTER (Future)
// ============================================

const v2Router = createVersionedRouter({ version: 2 });

// V2 API info endpoint
v2Router.get('/', (_req, res) => {
  res.json({
    version: 'v2',
    message: 'FLUX AI PRO API v2 (Beta)',
    status: 'beta',
    note: 'V2 endpoints are in development. Use v1 for production.',
    improvements: [
      'Enhanced batch generation with comparison',
      'AI prompt optimizer with multi-provider support',
      'Workflow recording and sharing',
      'Advanced storage abstraction',
      'Improved WebSocket real-time updates',
    ],
  });
});

// TODO: Add v2 endpoints here as they are developed
// Example v2 improvements:
// - Batch generation with provider comparison
// - AI-powered prompt optimization
// - Workflow recording and sharing
// - Enhanced search with facets
// - Improved pagination with cursors

export default v2Router;
