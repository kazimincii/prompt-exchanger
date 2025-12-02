/**
 * ===================================
 * FEATURE FLAGS SYSTEM
 * ===================================
 * A/B testing and gradual feature rollout
 */

import { logger } from '../utils/logger';

export interface FeatureFlag {
  name: string;
  enabled: boolean;
  description: string;
  rolloutPercentage?: number;
  allowedRoles?: string[];
  allowedUsers?: string[];
}

// Feature flags configuration
const featureFlags: Map<string, FeatureFlag> = new Map([
  [
    'video-generation',
    {
      name: 'video-generation',
      enabled: false,
      description: 'Enable video generation feature',
      rolloutPercentage: 0,
    },
  ],
  [
    'ai-suggestions',
    {
      name: 'ai-suggestions',
      enabled: true,
      description: 'AI-powered prompt suggestions',
      rolloutPercentage: 100,
    },
  ],
  [
    'marketplace',
    {
      name: 'marketplace',
      enabled: true,
      description: 'Template marketplace',
      rolloutPercentage: 100,
    },
  ],
  [
    'social-features',
    {
      name: 'social-features',
      enabled: false,
      description: 'Social features (follow, like, comment)',
      rolloutPercentage: 10,
      allowedRoles: ['PREMIUM', 'ADMIN'],
    },
  ],
  [
    'advanced-analytics',
    {
      name: 'advanced-analytics',
      enabled: false,
      description: 'Advanced analytics dashboard',
      rolloutPercentage: 0,
      allowedRoles: ['ADMIN'],
    },
  ],
]);

/**
 * Check if feature is enabled for user
 */
export function isFeatureEnabled(
  featureName: string,
  userId?: string,
  userRole?: string
): boolean {
  const flag = featureFlags.get(featureName);

  if (!flag) {
    logger.warn(`Feature flag not found: ${featureName}`);
    return false;
  }

  // Check if globally disabled
  if (!flag.enabled) {
    return false;
  }

  // Check role-based access
  if (flag.allowedRoles && userRole) {
    if (!flag.allowedRoles.includes(userRole)) {
      return false;
    }
  }

  // Check user-specific access
  if (flag.allowedUsers && userId) {
    if (!flag.allowedUsers.includes(userId)) {
      // Check rollout percentage
      if (flag.rolloutPercentage !== undefined) {
        return isUserInRollout(userId, flag.rolloutPercentage);
      }
      return false;
    }
  }

  // Check rollout percentage
  if (flag.rolloutPercentage !== undefined && userId) {
    return isUserInRollout(userId, flag.rolloutPercentage);
  }

  return true;
}

/**
 * Determine if user is in rollout percentage
 * Uses consistent hashing for stable rollout
 */
function isUserInRollout(userId: string, percentage: number): boolean {
  if (percentage === 0) return false;
  if (percentage === 100) return true;

  // Simple hash function
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = (hash << 5) - hash + userId.charCodeAt(i);
    hash = hash & hash; // Convert to 32-bit integer
  }

  const userPercentile = Math.abs(hash % 100);
  return userPercentile < percentage;
}

/**
 * Get all feature flags
 */
export function getAllFeatureFlags(): FeatureFlag[] {
  return Array.from(featureFlags.values());
}

/**
 * Enable feature flag
 */
export function enableFeature(featureName: string, rolloutPercentage = 100) {
  const flag = featureFlags.get(featureName);
  if (flag) {
    flag.enabled = true;
    flag.rolloutPercentage = rolloutPercentage;
    logger.info(`Feature enabled: ${featureName} (${rolloutPercentage}%)`);
  }
}

/**
 * Disable feature flag
 */
export function disableFeature(featureName: string) {
  const flag = featureFlags.get(featureName);
  if (flag) {
    flag.enabled = false;
    logger.info(`Feature disabled: ${featureName}`);
  }
}

/**
 * Add feature flag dynamically
 */
export function addFeatureFlag(flag: FeatureFlag) {
  featureFlags.set(flag.name, flag);
  logger.info(`Feature flag added: ${flag.name}`);
}

/**
 * Express middleware to check feature flag
 */
import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';

export function requireFeature(featureName: string) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const userId = req.user?.userId;
    const userRole = req.user?.role;

    if (!isFeatureEnabled(featureName, userId, userRole)) {
      return res.status(403).json({
        error: 'Feature not available',
        message: 'This feature is not available for your account',
      });
    }

    next();
  };
}

logger.info('Feature flags system initialized');
