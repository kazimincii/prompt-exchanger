import cron from 'node-cron';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import Redis from 'ioredis';

const prisma = new PrismaClient();
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

// ============================================
// ASSET CACHE TTL CRON JOB
// ============================================

interface CacheStats {
  totalRefreshed: number;
  totalExpired: number;
  totalErrors: number;
  duration: number;
}

/**
 * Refresh expired PolyHaven assets
 */
async function refreshPolyHavenCache(): Promise<number> {
  const now = new Date();
  let refreshed = 0;

  try {
    // Find expired PolyHaven cache entries
    const expiredEntries = await prisma.assetCache.findMany({
      where: {
        source: 'poly_haven',
        expiresAt: { lt: now },
      },
      take: 100, // Process in batches
    });

    for (const entry of expiredEntries) {
      try {
        // Fetch fresh data from PolyHaven API
        const response = await fetch(
          `https://api.polyhaven.com/assets?t=${entry.assetType}`,
          { signal: AbortSignal.timeout(10000) }
        );

        if (response.ok) {
          const data = await response.json() as Record<string, unknown>;
          
          // Update cache with new data
          await prisma.assetCache.update({
            where: { id: entry.id },
            data: {
              data: data as object,
              expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours TTL
              updatedAt: new Date(),
            },
          });
          refreshed++;
        } else {
          // Extend TTL if API fails
          await prisma.assetCache.update({
            where: { id: entry.id },
            data: {
              expiresAt: new Date(Date.now() + 60 * 60 * 1000), // Extend 1 hour
            },
          });
        }
      } catch (error) {
        logger.warn(`Failed to refresh PolyHaven cache entry ${entry.id}`, { error });
      }
    }
  } catch (error) {
    logger.error('Error in PolyHaven cache refresh', { error });
  }

  return refreshed;
}

/**
 * Refresh expired AmbientCG assets
 */
async function refreshAmbientCGCache(): Promise<number> {
  const now = new Date();
  let refreshed = 0;

  try {
    const expiredEntries = await prisma.assetCache.findMany({
      where: {
        source: 'ambientcg',
        expiresAt: { lt: now },
      },
      take: 100,
    });

    for (const entry of expiredEntries) {
      try {
        // Fetch fresh data from AmbientCG API
        const response = await fetch(
          `https://ambientcg.com/api/v2/full_json?type=${entry.assetType}&limit=100`,
          { signal: AbortSignal.timeout(15000) }
        );

        if (response.ok) {
          const data = await response.json() as Record<string, unknown>;
          
          await prisma.assetCache.update({
            where: { id: entry.id },
            data: {
              data: data as object,
              expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
              updatedAt: new Date(),
            },
          });
          refreshed++;
        } else {
          await prisma.assetCache.update({
            where: { id: entry.id },
            data: {
              expiresAt: new Date(Date.now() + 60 * 60 * 1000),
            },
          });
        }
      } catch (error) {
        logger.warn(`Failed to refresh AmbientCG cache entry ${entry.id}`, { error });
      }
    }
  } catch (error) {
    logger.error('Error in AmbientCG cache refresh', { error });
  }

  return refreshed;
}

/**
 * Refresh expired PromptHero assets
 */
async function refreshPromptHeroCache(): Promise<number> {
  const now = new Date();
  let refreshed = 0;

  try {
    const expiredEntries = await prisma.assetCache.findMany({
      where: {
        source: 'prompthero',
        expiresAt: { lt: now },
      },
      take: 50, // Smaller batch for external API
    });

    for (const entry of expiredEntries) {
      try {
        // Note: PromptHero might have different API structure
        // This is a placeholder for their API
        const response = await fetch(
          `https://prompthero.com/api/prompts?category=${entry.assetId}`,
          { signal: AbortSignal.timeout(10000) }
        );

        if (response.ok) {
          const data = await response.json() as Record<string, unknown>;
          
          await prisma.assetCache.update({
            where: { id: entry.id },
            data: {
              data: data as object,
              expiresAt: new Date(Date.now() + 12 * 60 * 60 * 1000), // 12 hours TTL
              updatedAt: new Date(),
            },
          });
          refreshed++;
        }
      } catch (error) {
        logger.warn(`Failed to refresh PromptHero cache entry ${entry.id}`, { error });
      }
    }
  } catch (error) {
    logger.error('Error in PromptHero cache refresh', { error });
  }

  return refreshed;
}

/**
 * Delete old expired cache entries
 */
async function cleanupExpiredCache(): Promise<number> {
  try {
    // Delete entries that have been expired for more than 7 days
    const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    
    const result = await prisma.assetCache.deleteMany({
      where: {
        expiresAt: { lt: cutoff },
      },
    });

    return result.count;
  } catch (error) {
    logger.error('Error cleaning up expired cache', { error });
    return 0;
  }
}

/**
 * Update Redis cache for frequently accessed assets
 */
async function updateRedisCache(): Promise<void> {
  try {
    // Get recently accessed assets from DB
    const recentAssets = await prisma.assetCache.findMany({
      where: {
        expiresAt: { gt: new Date() },
      },
      orderBy: { updatedAt: 'desc' },
      take: 100,
    });

    // Store in Redis for faster access
    const pipeline = redis.pipeline();
    
    for (const asset of recentAssets) {
      const key = `asset:${asset.source}:${asset.assetType}:${asset.assetId}`;
      const ttl = Math.max(
        Math.floor((asset.expiresAt.getTime() - Date.now()) / 1000),
        60
      );
      
      pipeline.setex(key, ttl, JSON.stringify(asset.data));
    }

    await pipeline.exec();
    logger.info(`Updated ${recentAssets.length} assets in Redis cache`);
  } catch (error) {
    logger.error('Error updating Redis cache', { error });
  }
}

/**
 * Main cache refresh job
 */
async function runCacheRefreshJob(): Promise<CacheStats> {
  const startTime = Date.now();
  const stats: CacheStats = {
    totalRefreshed: 0,
    totalExpired: 0,
    totalErrors: 0,
    duration: 0,
  };

  logger.info('Starting asset cache refresh job');

  try {
    // Run all refresh operations in parallel
    const [polyHaven, ambientCG, promptHero, expired] = await Promise.all([
      refreshPolyHavenCache().catch(_e => { stats.totalErrors++; return 0; }),
      refreshAmbientCGCache().catch(_e => { stats.totalErrors++; return 0; }),
      refreshPromptHeroCache().catch(_e => { stats.totalErrors++; return 0; }),
      cleanupExpiredCache().catch(_e => { stats.totalErrors++; return 0; }),
    ]);

    stats.totalRefreshed = polyHaven + ambientCG + promptHero;
    stats.totalExpired = expired;

    // Update Redis cache
    await updateRedisCache();

    stats.duration = Date.now() - startTime;

    logger.info('Asset cache refresh job completed', stats);
  } catch (error) {
    logger.error('Asset cache refresh job failed', { error });
    stats.totalErrors++;
  }

  return stats;
}

// ============================================
// CRON SCHEDULE
// ============================================

/**
 * Schedule cache refresh jobs
 * Runs every 4 hours
 */
export function startCacheRefreshCron(): void {
  // Main refresh job - every 4 hours
  cron.schedule('0 */4 * * *', async () => {
    logger.info('Cron: Starting scheduled cache refresh');
    await runCacheRefreshJob();
  });

  // Redis sync job - every hour
  cron.schedule('0 * * * *', async () => {
    logger.info('Cron: Syncing Redis cache');
    await updateRedisCache();
  });

  // Cleanup job - daily at 3 AM
  cron.schedule('0 3 * * *', async () => {
    logger.info('Cron: Running cache cleanup');
    const deleted = await cleanupExpiredCache();
    logger.info(`Cron: Cleaned up ${deleted} expired cache entries`);
  });

  logger.info('Asset cache cron jobs scheduled');
}

/**
 * Manual trigger for cache refresh
 */
export async function triggerCacheRefresh(): Promise<CacheStats> {
  return await runCacheRefreshJob();
}

/**
 * Get cache statistics
 */
export async function getCacheStats(): Promise<{
  totalEntries: number;
  bySource: Record<string, number>;
  expiredCount: number;
  redisKeys: number;
}> {
  const [totalEntries, bySource, expiredCount, redisKeys] = await Promise.all([
    prisma.assetCache.count(),
    prisma.assetCache.groupBy({
      by: ['source'],
      _count: true,
    }),
    prisma.assetCache.count({
      where: { expiresAt: { lt: new Date() } },
    }),
    redis.dbsize(),
  ]);

  return {
    totalEntries,
    bySource: bySource.reduce((acc, item) => {
      acc[item.source] = item._count;
      return acc;
    }, {} as Record<string, number>),
    expiredCount,
    redisKeys,
  };
}

export default {
  startCacheRefreshCron,
  triggerCacheRefresh,
  getCacheStats,
  runCacheRefreshJob,
};
