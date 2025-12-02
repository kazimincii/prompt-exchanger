import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from './auth.middleware';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

// ============================================
// ACCESS CONTROL MIDDLEWARE
// Resource-based access control for API endpoints
// ============================================

// Resource types
export type ResourceType = 
  | 'image'
  | 'video'
  | 'template'
  | 'job'
  | 'collection'
  | 'workflow'
  | 'user';

// Permission types
export type Permission = 'read' | 'write' | 'delete' | 'admin';

// Resource ownership check functions
const ownershipChecks: Record<ResourceType, (resourceId: string, userId: string) => Promise<boolean>> = {
  image: async (resourceId, userId) => {
    const image = await prisma.image.findUnique({
      where: { id: resourceId },
      select: { userId: true, isPublic: true },
    });
    return image?.userId === userId || image?.isPublic === true;
  },

  video: async (resourceId, userId) => {
    const video = await prisma.video.findUnique({
      where: { id: resourceId },
      select: { userId: true },
    });
    return video?.userId === userId;
  },

  template: async (resourceId, userId) => {
    const template = await prisma.template.findUnique({
      where: { id: resourceId },
      select: { userId: true, isPublic: true },
    });
    return template?.userId === userId || template?.isPublic === true;
  },

  job: async (resourceId, userId) => {
    const job = await prisma.job.findUnique({
      where: { id: resourceId },
      select: { userId: true },
    });
    return job?.userId === userId;
  },

  collection: async (resourceId, userId) => {
    const collection = await prisma.collection.findUnique({
      where: { id: resourceId },
      select: { userId: true, isPublic: true },
    });
    return collection?.userId === userId || collection?.isPublic === true;
  },

  workflow: async (resourceId, userId) => {
    const workflow = await prisma.workflow.findUnique({
      where: { id: resourceId },
      select: { userId: true, isPublic: true },
    });
    return workflow?.userId === userId || workflow?.isPublic === true;
  },

  user: async (resourceId, userId) => {
    // Users can only access their own user record
    return resourceId === userId;
  },
};

// Write permission checks (stricter than read)
const writePermissionChecks: Record<ResourceType, (resourceId: string, userId: string) => Promise<boolean>> = {
  image: async (resourceId, userId) => {
    const image = await prisma.image.findUnique({
      where: { id: resourceId },
      select: { userId: true },
    });
    return image?.userId === userId;
  },

  video: async (resourceId, userId) => {
    const video = await prisma.video.findUnique({
      where: { id: resourceId },
      select: { userId: true },
    });
    return video?.userId === userId;
  },

  template: async (resourceId, userId) => {
    const template = await prisma.template.findUnique({
      where: { id: resourceId },
      select: { userId: true },
    });
    return template?.userId === userId;
  },

  job: async (resourceId, userId) => {
    const job = await prisma.job.findUnique({
      where: { id: resourceId },
      select: { userId: true },
    });
    return job?.userId === userId;
  },

  collection: async (resourceId, userId) => {
    const collection = await prisma.collection.findUnique({
      where: { id: resourceId },
      select: { userId: true },
    });
    return collection?.userId === userId;
  },

  workflow: async (resourceId, userId) => {
    const workflow = await prisma.workflow.findUnique({
      where: { id: resourceId },
      select: { userId: true },
    });
    return workflow?.userId === userId;
  },

  user: async (resourceId, userId) => {
    return resourceId === userId;
  },
};

/**
 * Check if user owns a resource
 */
export function requireOwnership(resourceType: ResourceType, paramName: string = 'id') {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const resourceId = req.params[paramName];
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Authentication required',
        });
      }

      if (!resourceId) {
        return res.status(400).json({
          error: 'Bad Request',
          message: `Missing ${paramName} parameter`,
        });
      }

      // Admins have full access
      if (req.user?.role === 'ADMIN') {
        return next();
      }

      const hasPermission = await writePermissionChecks[resourceType](resourceId, userId);

      if (!hasPermission) {
        logger.warn('Access denied - ownership check failed', {
          userId,
          resourceType,
          resourceId,
        });

        return res.status(403).json({
          error: 'Forbidden',
          message: 'You do not have permission to access this resource',
        });
      }

      next();
    } catch (error) {
      logger.error('Ownership check error', { error });
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to verify resource ownership',
      });
    }
  };
}

/**
 * Check if user can read a resource (owner or public)
 */
export function requireReadAccess(resourceType: ResourceType, paramName: string = 'id') {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const resourceId = req.params[paramName];
      const userId = req.user?.userId;

      if (!resourceId) {
        return res.status(400).json({
          error: 'Bad Request',
          message: `Missing ${paramName} parameter`,
        });
      }

      // Admins have full access
      if (req.user?.role === 'ADMIN') {
        return next();
      }

      // For read access, we use the less strict ownership check (includes public resources)
      const hasAccess = await ownershipChecks[resourceType](resourceId, userId || '');

      if (!hasAccess) {
        logger.warn('Access denied - read access check failed', {
          userId,
          resourceType,
          resourceId,
        });

        return res.status(403).json({
          error: 'Forbidden',
          message: 'You do not have permission to view this resource',
        });
      }

      next();
    } catch (error) {
      logger.error('Read access check error', { error });
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to verify resource access',
      });
    }
  };
}

/**
 * Rate limiting for specific resources
 */
const resourceRateLimits: Record<ResourceType, { maxRequests: number; windowMs: number }> = {
  image: { maxRequests: 50, windowMs: 60000 },
  video: { maxRequests: 20, windowMs: 60000 },
  template: { maxRequests: 100, windowMs: 60000 },
  job: { maxRequests: 30, windowMs: 60000 },
  collection: { maxRequests: 100, windowMs: 60000 },
  workflow: { maxRequests: 50, windowMs: 60000 },
  user: { maxRequests: 20, windowMs: 60000 },
};

// In-memory rate limit store (use Redis in production)
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

/**
 * Resource-specific rate limiting
 */
export function resourceRateLimit(resourceType: ResourceType) {
  const config = resourceRateLimits[resourceType];

  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const userId = req.user?.userId || req.ip;
    const key = `${resourceType}:${userId}`;
    const now = Date.now();

    let record = rateLimitStore.get(key);

    if (!record || record.resetAt < now) {
      record = { count: 0, resetAt: now + config.windowMs };
      rateLimitStore.set(key, record);
    }

    record.count++;

    if (record.count > config.maxRequests) {
      return res.status(429).json({
        error: 'Too Many Requests',
        message: `Rate limit exceeded for ${resourceType} operations`,
        retryAfter: Math.ceil((record.resetAt - now) / 1000),
      });
    }

    next();
  };
}

/**
 * Require subscription for premium features
 */
export function requireSubscription(_tier: 'basic' | 'pro' | 'enterprise' = 'basic') {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Authentication required',
        });
      }

      // Admins bypass subscription checks
      if (req.user?.role === 'ADMIN') {
        return next();
      }

      // TODO: Add subscription model to Prisma schema
      // For now, allow all authenticated users
      return next();

      // const subscription = await prisma.subscription.findFirst({
      //   where: {
      //     userId,
      //     status: 'ACTIVE',
      //     currentPeriodEnd: { gt: new Date() },
      //   },
      //   select: { tier: true },
      // });

      // const tierLevels: Record<string, number> = {
      //   FREE: 0,
      //   BASIC: 1,
      //   PRO: 2,
      //   ENTERPRISE: 3,
      // };

      // const requiredLevel = tierLevels[tier.toUpperCase()] || 0;
      // const userLevel = subscription ? tierLevels[subscription.tier] || 0 : 0;

      // if (userLevel < requiredLevel) {
      //   return res.status(403).json({
      //     error: 'Subscription Required',
      //     message: `This feature requires a ${tier} subscription or higher`,
      //     requiredTier: tier,
      //     currentTier: subscription?.tier || 'free',
      //   });
      // }

      // next();
    } catch (error) {
      logger.error('Subscription check error', { error });
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to verify subscription',
      });
    }
  };
}

/**
 * Require verified email for certain actions
 */
export async function requireVerifiedEmail(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const userId = req.user?.userId;
  
  if (!userId) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Authentication required',
    });
  }

  // Fetch user from database to check email verification status
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { isEmailVerified: true },
  });

  if (!user || !user.isEmailVerified) {
    return res.status(403).json({
      error: 'Email Verification Required',
      message: 'Please verify your email to access this feature',
      code: 'EMAIL_NOT_VERIFIED',
    });
  }

  next();
}

/**
 * Check feature flag
 */
const featureFlags = new Map<string, boolean>([
  ['batch_generation', true],
  ['video_generation', true],
  ['style_transfer', false],
  ['ai_prompt_optimizer', true],
  ['collaboration', false],
]);

export function requireFeatureFlag(flagName: string) {
  return (_req: AuthRequest, res: Response, next: NextFunction) => {
    const isEnabled = featureFlags.get(flagName);

    if (!isEnabled) {
      return res.status(503).json({
        error: 'Feature Unavailable',
        message: 'This feature is currently not available',
        feature: flagName,
      });
    }

    next();
  };
}

/**
 * Combined access control middleware
 */
export function accessControl(options: {
  resourceType?: ResourceType;
  paramName?: string;
  permission?: Permission;
  requiredRole?: string[];
  requiredSubscription?: 'basic' | 'pro' | 'enterprise';
  requireVerified?: boolean;
  featureFlag?: string;
}) {
  const middlewares: Array<(req: AuthRequest, res: Response, next: NextFunction) => void> = [];

  if (options.featureFlag) {
    middlewares.push(requireFeatureFlag(options.featureFlag));
  }

  if (options.requireVerified) {
    middlewares.push(requireVerifiedEmail);
  }

  if (options.requiredSubscription) {
    middlewares.push(requireSubscription(options.requiredSubscription) as any);
  }

  if (options.resourceType) {
    if (options.permission === 'write' || options.permission === 'delete') {
      middlewares.push(requireOwnership(options.resourceType, options.paramName) as any);
    } else {
      middlewares.push(requireReadAccess(options.resourceType, options.paramName) as any);
    }
  }

  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    for (const middleware of middlewares) {
      let error: any = null;
      await new Promise<void>((resolve) => {
        middleware(req, res, (err?: any) => {
          error = err;
          resolve();
        });
      });

      if (error || res.headersSent) {
        if (error) next(error);
        return;
      }
    }
    next();
  };
}

export default {
  requireOwnership,
  requireReadAccess,
  resourceRateLimit,
  requireSubscription,
  requireVerifiedEmail,
  requireFeatureFlag,
  accessControl,
};
