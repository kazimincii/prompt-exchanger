import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

// ============================================
// ASSET CACHE TTL CRON JOB
// ============================================

/**
 * Clean up expired asset cache entries
 */
export async function cleanupExpiredCache() {
  try {
    logger.info('Starting asset cache cleanup...');

    const now = new Date();

    // Delete expired cache entries
    const result = await prisma.assetCache.deleteMany({
      where: {
        expiresAt: {
          lt: now,
        },
      },
    });

    logger.info(`Cleaned up ${result.count} expired asset cache entries`);

    return result.count;
  } catch (error) {
    logger.error('Asset cache cleanup failed:', error);
    throw error;
  }
}

/**
 * Refresh cache entries that are about to expire
 * (within 1 hour of expiration)
 */
export async function refreshExpiringCache() {
  try {
    logger.info('Checking for expiring asset cache entries...');

    const oneHourFromNow = new Date();
    oneHourFromNow.setHours(oneHourFromNow.getHours() + 1);

    // Find cache entries expiring soon
    const expiringEntries = await prisma.assetCache.findMany({
      where: {
        expiresAt: {
          gte: new Date(),
          lte: oneHourFromNow,
        },
      },
    });

    logger.info(`Found ${expiringEntries.length} expiring cache entries`);

    // Refresh each entry
    let refreshed = 0;
    for (const entry of expiringEntries) {
      try {
        await refreshCacheEntry(entry);
        refreshed++;
      } catch (error) {
        logger.error(`Failed to refresh cache entry ${entry.id}:`, error);
      }
    }

    logger.info(`Refreshed ${refreshed}/${expiringEntries.length} cache entries`);

    return refreshed;
  } catch (error) {
    logger.error('Cache refresh check failed:', error);
    throw error;
  }
}

/**
 * Refresh a single cache entry
 */
async function refreshCacheEntry(entry: any) {
  logger.info(`Refreshing cache entry: ${entry.source}/${entry.assetType}/${entry.assetId}`);

  // Fetch fresh data based on source
  let freshData: any;

  switch (entry.source) {
    case 'poly_haven':
      freshData = await fetchPolyHavenData(entry.assetType, entry.assetId);
      break;
    case 'ambientcg':
      freshData = await fetchAmbientCGData(entry.assetType, entry.assetId);
      break;
    case 'prompthero':
      freshData = await fetchPromptHeroData(entry.assetType, entry.assetId);
      break;
    default:
      logger.warn(`Unknown cache source: ${entry.source}`);
      return;
  }

  if (!freshData) {
    logger.warn(`No fresh data available for ${entry.id}`);
    return;
  }

  // Update cache entry with fresh data and extended expiration
  const newExpiresAt = new Date();
  newExpiresAt.setDate(newExpiresAt.getDate() + 7); // 7 days TTL

  await prisma.assetCache.update({
    where: { id: entry.id },
    data: {
      data: freshData,
      expiresAt: newExpiresAt,
      updatedAt: new Date(),
    },
  });

  logger.info(`Cache entry ${entry.id} refreshed successfully`);
}

/**
 * Fetch data from Poly Haven
 * TODO: Implement actual API calls
 */
async function fetchPolyHavenData(assetType: string, assetId: string) {
  logger.info(`Fetching Poly Haven ${assetType}/${assetId}`);

  // TODO: Implement actual API call
  // For now, return mock data
  return {
    id: assetId,
    type: assetType,
    source: 'poly_haven',
    refreshed: new Date().toISOString(),
    mock: true,
  };
}

/**
 * Fetch data from AmbientCG
 * TODO: Implement actual API calls
 */
async function fetchAmbientCGData(assetType: string, assetId: string) {
  logger.info(`Fetching AmbientCG ${assetType}/${assetId}`);

  // TODO: Implement actual API call
  return {
    id: assetId,
    type: assetType,
    source: 'ambientcg',
    refreshed: new Date().toISOString(),
    mock: true,
  };
}

/**
 * Fetch data from PromptHero
 * TODO: Implement actual API calls
 */
async function fetchPromptHeroData(assetType: string, assetId: string) {
  logger.info(`Fetching PromptHero ${assetType}/${assetId}`);

  // TODO: Implement actual API call
  return {
    id: assetId,
    type: assetType,
    source: 'prompthero',
    refreshed: new Date().toISOString(),
    mock: true,
  };
}

/**
 * Get cache statistics
 */
export async function getCacheStats() {
  const total = await prisma.assetCache.count();

  const now = new Date();
  const expired = await prisma.assetCache.count({
    where: { expiresAt: { lt: now } },
  });

  const oneHourFromNow = new Date();
  oneHourFromNow.setHours(oneHourFromNow.getHours() + 1);

  const expiringSoon = await prisma.assetCache.count({
    where: {
      expiresAt: {
        gte: now,
        lte: oneHourFromNow,
      },
    },
  });

  const bySource = await prisma.assetCache.groupBy({
    by: ['source'],
    _count: true,
  });

  return {
    total,
    expired,
    expiringSoon,
    active: total - expired,
    bySource: bySource.map((item) => ({
      source: item.source,
      count: item._count,
    })),
  };
}

/**
 * Run the cron job (called by scheduler)
 */
export async function runAssetCacheCron() {
  logger.info('🔄 Running asset cache cron job...');

  try {
    // Get stats before
    const statsBefore = await getCacheStats();
    logger.info('Cache stats before:', statsBefore);

    // Clean up expired entries
    await cleanupExpiredCache();

    // Refresh expiring entries
    await refreshExpiringCache();

    // Get stats after
    const statsAfter = await getCacheStats();
    logger.info('Cache stats after:', statsAfter);

    logger.info('✅ Asset cache cron job completed successfully');
  } catch (error) {
    logger.error('❌ Asset cache cron job failed:', error);
    throw error;
  }
}

// If running as standalone script
if (require.main === module) {
  runAssetCacheCron()
    .then(() => {
      logger.info('Cron job finished');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('Cron job failed:', error);
      process.exit(1);
    });
}
