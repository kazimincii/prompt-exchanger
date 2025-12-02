import { PrismaClient } from '@prisma/client';
import { Redis } from 'ioredis';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

// Cache keys
const TRENDING_CACHE_KEY = 'trending:items';
const TRENDING_CACHE_TTL = 300; // 5 minutes

interface TrendingItem {
  id: string;
  type: 'template' | 'image' | 'prompt' | 'video';
  title: string;
  thumbnail?: string;
  author: {
    id: string;
    name: string;
    avatar?: string;
  };
  stats: {
    views: number;
    likes: number;
    downloads: number;
  };
  trendingScore: number;
  createdAt: Date;
}

interface TrendingOptions {
  type?: 'template' | 'image' | 'prompt' | 'video' | 'all';
  timeRange?: 'hour' | 'day' | 'week' | 'month' | 'all';
  limit?: number;
  offset?: number;
  category?: string;
}

/**
 * Gets the date filter based on time range
 */
function getTimeRangeFilter(timeRange: TrendingOptions['timeRange']): Date | undefined {
  const now = new Date();
  
  switch (timeRange) {
    case 'hour':
      return new Date(now.getTime() - 60 * 60 * 1000);
    case 'day':
      return new Date(now.getTime() - 24 * 60 * 60 * 1000);
    case 'week':
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    case 'month':
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    case 'all':
    default:
      return undefined;
  }
}

/**
 * Gets trending templates (simplified - based on likes count)
 */
async function getTrendingTemplates(options: TrendingOptions): Promise<TrendingItem[]> {
  const dateFilter = getTimeRangeFilter(options.timeRange);
  
  const templates = await prisma.template.findMany({
    where: {
      isPublic: true,
      ...(dateFilter && { createdAt: { gte: dateFilter } }),
      ...(options.category && { category: options.category }),
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          avatar: true,
        },
      },
      _count: {
        select: {
          templateLikes: true,
        },
      },
    },
    orderBy: { likes: 'desc' },
    take: options.limit || 20,
    skip: options.offset || 0,
  });

  return templates.map(template => ({
    id: template.id,
    type: 'template' as const,
    title: template.name,
    thumbnail: template.thumbnail || undefined,
    author: {
      id: template.user?.id || 'unknown',
      name: template.user?.username || 'Unknown',
      avatar: template.user?.avatar || undefined,
    },
    stats: {
      views: template.usageCount || 0,
      likes: template._count.templateLikes || 0,
      downloads: template.usageCount || 0,
    },
    trendingScore: template.likes + (template.usageCount * 0.5),
    createdAt: template.createdAt,
  }));
}

/**
 * Gets trending images (simplified - based on views and likes)
 */
async function getTrendingImages(options: TrendingOptions): Promise<TrendingItem[]> {
  const dateFilter = getTimeRangeFilter(options.timeRange);
  
  const images = await prisma.image.findMany({
    where: {
      isPublic: true,
      ...(dateFilter && { createdAt: { gte: dateFilter } }),
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          avatar: true,
        },
      },
    },
    orderBy: { views: 'desc' },
    take: options.limit || 20,
    skip: options.offset || 0,
  });

  return images.map(image => ({
    id: image.id,
    type: 'image' as const,
    title: image.prompt?.slice(0, 50) || 'Untitled',
    thumbnail: image.thumbnailUrl || image.url,
    author: {
      id: image.user.id,
      name: image.user.username || 'Unknown',
      avatar: image.user.avatar || undefined,
    },
    stats: {
      views: image.views || 0,
      likes: image.likes || 0,
      downloads: image.downloads || 0,
    },
    trendingScore: (image.views || 0) + (image.likes || 0) * 3,
    createdAt: image.createdAt,
  }));
}

/**
 * Gets all trending content
 */
export async function getTrendingContent(options: TrendingOptions = {}): Promise<TrendingItem[]> {
  const cacheKey = `${TRENDING_CACHE_KEY}:${JSON.stringify(options)}`;
  
  try {
    const cached = await redis.get(cacheKey);
    if (cached) {
      logger.debug('Returning cached trending content');
      return JSON.parse(cached);
    }
  } catch (error) {
    logger.warn('Redis cache error:', error);
  }

  let items: TrendingItem[] = [];

  try {
    if (options.type === 'all' || !options.type) {
      const [templates, images] = await Promise.all([
        getTrendingTemplates({ ...options, limit: (options.limit || 20) }),
        getTrendingImages({ ...options, limit: (options.limit || 20) }),
      ]);
      items = [...templates, ...images];
    } else if (options.type === 'template') {
      items = await getTrendingTemplates(options);
    } else if (options.type === 'image') {
      items = await getTrendingImages(options);
    }

    // Sort by trending score
    items.sort((a, b) => b.trendingScore - a.trendingScore);

    // Apply limit after sorting all items
    if (options.limit) {
      items = items.slice(0, options.limit);
    }

    // Cache the results
    try {
      await redis.setex(cacheKey, TRENDING_CACHE_TTL, JSON.stringify(items));
    } catch (cacheError) {
      logger.warn('Redis cache set error:', cacheError);
    }
  } catch (error) {
    logger.error('Error fetching trending content:', error);
  }

  return items;
}

/**
 * Records a view for an item
 */
export async function recordView(itemId: string, itemType: TrendingItem['type'], _userId?: string): Promise<void> {
  try {
    if (itemType === 'image') {
      await prisma.image.update({
        where: { id: itemId },
        data: { views: { increment: 1 } },
      });
    }
    // Template doesn't have views field, use usageCount
    if (itemType === 'template') {
      await prisma.template.update({
        where: { id: itemId },
        data: { usageCount: { increment: 1 } },
      });
    }
  } catch (error) {
    logger.error('Error recording view:', error);
  }
}

/**
 * Records a like for a template
 */
export async function recordLike(itemId: string, itemType: TrendingItem['type'], userId: string): Promise<void> {
  try {
    if (itemType === 'template') {
      const existingLike = await prisma.templateLike.findUnique({
        where: {
          userId_templateId: { templateId: itemId, userId },
        },
      });

      if (existingLike) {
        await prisma.templateLike.delete({
          where: { id: existingLike.id },
        });
        await prisma.template.update({
          where: { id: itemId },
          data: { likes: { decrement: 1 } },
        });
      } else {
        await prisma.templateLike.create({
          data: { templateId: itemId, userId },
        });
        await prisma.template.update({
          where: { id: itemId },
          data: { likes: { increment: 1 } },
        });
      }
    }
  } catch (error) {
    logger.error('Error recording like:', error);
  }
}

/**
 * Records a share for an item (stub - no share count in schema)
 */
export async function recordShare(_itemId: string, _itemType: TrendingItem['type'], _userId?: string): Promise<void> {
  // No share count in schema - just log
  logger.debug('Share recorded (stub)', { _itemId, _itemType });
}

/**
 * Records a download for an item
 */
export async function recordDownload(itemId: string, itemType: TrendingItem['type'], _userId?: string): Promise<void> {
  try {
    if (itemType === 'image') {
      await prisma.image.update({
        where: { id: itemId },
        data: { downloads: { increment: 1 } },
      });
    }
    // Template uses usageCount for downloads
    if (itemType === 'template') {
      await prisma.template.update({
        where: { id: itemId },
        data: { usageCount: { increment: 1 } },
      });
    }
  } catch (error) {
    logger.error('Error recording download:', error);
  }
}

/**
 * Records a rating for an item (stub - no rating field in schema)
 */
export async function recordRating(_itemId: string, _itemType: TrendingItem['type'], _userId: string, _rating: number): Promise<void> {
  // No rating field in schema - just log
  logger.debug('Rating recorded (stub)', { _itemId, _itemType, _rating });
}

/**
 * Gets hot content (recently popular)
 */
export async function getHotContent(limit: number = 10): Promise<TrendingItem[]> {
  return getTrendingContent({ timeRange: 'day', limit });
}

/**
 * Gets weekly best content
 */
export async function getWeeklyBest(limit: number = 10): Promise<TrendingItem[]> {
  return getTrendingContent({ timeRange: 'week', limit });
}

/**
 * Gets content rising fast
 */
export async function getRisingContent(limit: number = 10): Promise<TrendingItem[]> {
  return getTrendingContent({ timeRange: 'hour', limit });
}

export const trendingService = {
  getTrendingContent,
  getHotContent,
  getWeeklyBest,
  getRisingContent,
  recordView,
  recordLike,
  recordShare,
  recordDownload,
  recordRating,
};

export default trendingService;
