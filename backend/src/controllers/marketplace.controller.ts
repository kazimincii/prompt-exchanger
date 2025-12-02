import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { logger } from '../utils/logger';

// ============================================
// MARKETPLACE CONTROLLER
// ============================================

/**
 * Get public templates (marketplace)
 */
export async function getPublicTemplates(req: Request, res: Response) {
  try {
    const userId = req.user?.userId; // Optional - for checking likes
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = parseInt(req.query.offset as string) || 0;
    const category = req.query.category as string;
    const provider = req.query.provider as string;
    const search = req.query.search as string;
    const sortBy = (req.query.sortBy as string) || 'likes'; // likes, usageCount, createdAt

    // Build where clause
    const where: any = {
      isPublic: true,
      OR: [
        { isPreset: true },
        { isPreset: false },
      ],
    };

    if (category && category !== 'all') {
      where.category = category;
    }

    if (provider && provider !== 'all') {
      where.provider = provider;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { tags: { has: search.toLowerCase() } },
      ];
    }

    // Determine sort order
    let orderBy: any = {};
    switch (sortBy) {
      case 'likes':
        orderBy = { likes: 'desc' };
        break;
      case 'usageCount':
        orderBy = { usageCount: 'desc' };
        break;
      case 'createdAt':
        orderBy = { createdAt: 'desc' };
        break;
      default:
        orderBy = { likes: 'desc' };
    }

    const templates = await prisma.template.findMany({
      where,
      orderBy,
      take: limit,
      skip: offset,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        templateLikes: userId
          ? {
              where: { userId },
              select: { id: true },
            }
          : false,
        _count: {
          select: {
            templateLikes: true,
          },
        },
      },
    });

    const total = await prisma.template.count({ where });

    // Add isLiked field
    const templatesWithLikeStatus = templates.map((template) => ({
      ...template,
      isLiked: userId ? (template.templateLikes as any)?.length > 0 : false,
      templateLikes: undefined, // Remove from response
    }));

    res.status(200).json({
      success: true,
      data: templatesWithLikeStatus,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    });
  } catch (error) {
    logger.error('Get public templates error:', error);
    res.status(500).json({ error: 'Failed to fetch templates' });
  }
}

/**
 * Get trending templates
 */
export async function getTrendingTemplates(req: Request, res: Response) {
  try {
    const userId = req.user?.userId;
    const limit = parseInt(req.query.limit as string) || 10;

    // Get templates from last 30 days, sorted by likes + usageCount
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const templates = await prisma.template.findMany({
      where: {
        isPublic: true,
        createdAt: { gte: thirtyDaysAgo },
      },
      orderBy: [{ likes: 'desc' }, { usageCount: 'desc' }],
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        templateLikes: userId
          ? {
              where: { userId },
              select: { id: true },
            }
          : false,
      },
    });

    const templatesWithLikeStatus = templates.map((template) => ({
      ...template,
      isLiked: userId ? (template.templateLikes as any)?.length > 0 : false,
      templateLikes: undefined,
    }));

    res.status(200).json({
      success: true,
      data: templatesWithLikeStatus,
    });
  } catch (error) {
    logger.error('Get trending templates error:', error);
    res.status(500).json({ error: 'Failed to fetch trending templates' });
  }
}

/**
 * Like/Unlike template
 */
export async function toggleTemplateLike(req: Request, res: Response) {
  try {
    const userId = req.user?.userId;
    const { templateId } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check if template exists
    const template = await prisma.template.findUnique({
      where: { id: templateId },
    });

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    // Check if already liked
    const existingLike = await prisma.templateLike.findUnique({
      where: {
        userId_templateId: {
          userId,
          templateId,
        },
      },
    });

    if (existingLike) {
      // Unlike
      await prisma.templateLike.delete({
        where: { id: existingLike.id },
      });

      await prisma.template.update({
        where: { id: templateId },
        data: { likes: { decrement: 1 } },
      });

      res.status(200).json({
        success: true,
        isLiked: false,
        likes: template.likes - 1,
      });
    } else {
      // Like
      await prisma.templateLike.create({
        data: {
          userId,
          templateId,
        },
      });

      await prisma.template.update({
        where: { id: templateId },
        data: { likes: { increment: 1 } },
      });

      res.status(200).json({
        success: true,
        isLiked: true,
        likes: template.likes + 1,
      });
    }
  } catch (error) {
    logger.error('Toggle template like error:', error);
    res.status(500).json({ error: 'Failed to toggle like' });
  }
}

/**
 * Get template by ID (public view)
 */
export async function getTemplateById(req: Request, res: Response) {
  try {
    const userId = req.user?.userId;
    const { templateId } = req.params;

    const template = await prisma.template.findUnique({
      where: { id: templateId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        templateLikes: userId
          ? {
              where: { userId },
              select: { id: true },
            }
          : false,
        _count: {
          select: {
            templateLikes: true,
          },
        },
      },
    });

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    // Check if public or owned by user
    if (!template.isPublic && template.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Increment usage count
    await prisma.template.update({
      where: { id: templateId },
      data: { usageCount: { increment: 1 } },
    });

    const templateWithLikeStatus = {
      ...template,
      isLiked: userId ? (template.templateLikes as any)?.length > 0 : false,
      templateLikes: undefined,
    };

    res.status(200).json({
      success: true,
      data: templateWithLikeStatus,
    });
  } catch (error) {
    logger.error('Get template by ID error:', error);
    res.status(500).json({ error: 'Failed to fetch template' });
  }
}

/**
 * Get marketplace stats
 */
export async function getMarketplaceStats(_req: Request, res: Response) {
  try {
    // Total public templates
    const totalTemplates = await prisma.template.count({
      where: { isPublic: true },
    });

    // Total creators
    const totalCreators = await prisma.template.groupBy({
      by: ['userId'],
      where: { isPublic: true },
      _count: true,
    });

    // Templates by category
    const byCategory = await prisma.template.groupBy({
      by: ['category'],
      where: { isPublic: true },
      _count: true,
    });

    // Most popular template
    const mostPopular = await prisma.template.findFirst({
      where: { isPublic: true },
      orderBy: { likes: 'desc' },
      select: {
        id: true,
        name: true,
        likes: true,
        usageCount: true,
      },
    });

    res.status(200).json({
      success: true,
      data: {
        totalTemplates,
        totalCreators: totalCreators.length,
        byCategory: byCategory.map((item) => ({
          category: item.category,
          count: item._count,
        })),
        mostPopular,
      },
    });
  } catch (error) {
    logger.error('Get marketplace stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
}

/**
 * Search templates by tags
 */
export async function searchByTags(req: Request, res: Response) {
  try {
    const userId = req.user?.userId;
    const tags = (req.query.tags as string)?.split(',').map(t => t.trim().toLowerCase()) || [];
    const matchAll = req.query.matchAll === 'true';
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = parseInt(req.query.offset as string) || 0;

    if (tags.length === 0) {
      return res.status(400).json({ error: 'At least one tag required' });
    }

    // Build where clause based on match type
    let where: any = {
      isPublic: true,
    };

    if (matchAll) {
      // All tags must be present
      where.AND = tags.map(tag => ({
        tags: { has: tag },
      }));
    } else {
      // Any tag matches
      where.OR = tags.map(tag => ({
        tags: { has: tag },
      }));
    }

    const templates = await prisma.template.findMany({
      where,
      orderBy: { likes: 'desc' },
      take: limit,
      skip: offset,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        templateLikes: userId
          ? {
              where: { userId },
              select: { id: true },
            }
          : false,
      },
    });

    const total = await prisma.template.count({ where });

    const templatesWithLikeStatus = templates.map((template) => ({
      ...template,
      isLiked: userId ? (template.templateLikes as any)?.length > 0 : false,
      templateLikes: undefined,
    }));

    res.status(200).json({
      success: true,
      data: templatesWithLikeStatus,
      searchedTags: tags,
      matchAll,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    });
  } catch (error) {
    logger.error('Search by tags error:', error);
    res.status(500).json({ error: 'Failed to search templates' });
  }
}

/**
 * Get user's personal templates (private + public)
 */
export async function getMyTemplates(req: Request, res: Response) {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const limit = parseInt(req.query.limit as string) || 20;
    const offset = parseInt(req.query.offset as string) || 0;
    const visibility = req.query.visibility as 'all' | 'public' | 'private';
    const sortBy = (req.query.sortBy as string) || 'updatedAt';

    let where: any = { userId };

    if (visibility === 'public') {
      where.isPublic = true;
    } else if (visibility === 'private') {
      where.isPublic = false;
    }

    let orderBy: any = {};
    switch (sortBy) {
      case 'likes':
        orderBy = { likes: 'desc' };
        break;
      case 'usageCount':
        orderBy = { usageCount: 'desc' };
        break;
      case 'name':
        orderBy = { name: 'asc' };
        break;
      case 'createdAt':
        orderBy = { createdAt: 'desc' };
        break;
      case 'updatedAt':
      default:
        orderBy = { updatedAt: 'desc' };
    }

    const templates = await prisma.template.findMany({
      where,
      orderBy,
      take: limit,
      skip: offset,
      include: {
        _count: {
          select: {
            templateLikes: true,
          },
        },
      },
    });

    const total = await prisma.template.count({ where });

    res.status(200).json({
      success: true,
      data: templates,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    });
  } catch (error) {
    logger.error('Get my templates error:', error);
    res.status(500).json({ error: 'Failed to fetch templates' });
  }
}

/**
 * Get popular tags with usage count
 */
export async function getPopularTags(req: Request, res: Response) {
  try {
    const limit = parseInt(req.query.limit as string) || 50;

    // Get all public templates with tags
    const templates = await prisma.template.findMany({
      where: { isPublic: true },
      select: { tags: true },
    });

    // Count tag occurrences
    const tagCounts = new Map<string, number>();
    for (const template of templates) {
      for (const tag of template.tags || []) {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
      }
    }

    // Sort by count and limit
    const sortedTags = Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([tag, count]) => ({ tag, count }));

    res.status(200).json({
      success: true,
      data: sortedTags,
    });
  } catch (error) {
    logger.error('Get popular tags error:', error);
    res.status(500).json({ error: 'Failed to fetch tags' });
  }
}

/**
 * Get available categories
 */
export async function getCategories(_req: Request, res: Response) {
  try {
    const categories = await prisma.template.groupBy({
      by: ['category'],
      where: { isPublic: true },
      _count: true,
      orderBy: { _count: { category: 'desc' } },
    });

    res.status(200).json({
      success: true,
      data: categories.map(c => ({
        name: c.category,
        count: c._count,
      })),
    });
  } catch (error) {
    logger.error('Get categories error:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
}

/**
 * Get weekly/monthly trending templates
 */
export async function getTrendingByPeriod(req: Request, res: Response) {
  try {
    const userId = req.user?.userId;
    const period = req.query.period as 'week' | 'month' | 'all' || 'week';
    const limit = parseInt(req.query.limit as string) || 10;

    let dateFilter: Date | undefined;
    switch (period) {
      case 'week':
        dateFilter = new Date();
        dateFilter.setDate(dateFilter.getDate() - 7);
        break;
      case 'month':
        dateFilter = new Date();
        dateFilter.setDate(dateFilter.getDate() - 30);
        break;
      case 'all':
      default:
        dateFilter = undefined;
    }

    const where: any = { isPublic: true };
    if (dateFilter) {
      where.createdAt = { gte: dateFilter };
    }

    // Calculate trend score: likes * 2 + usageCount
    const templates = await prisma.template.findMany({
      where,
      orderBy: [{ likes: 'desc' }, { usageCount: 'desc' }],
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        templateLikes: userId
          ? {
              where: { userId },
              select: { id: true },
            }
          : false,
      },
    });

    // Add trend score
    const templatesWithScore = templates.map((template, index) => ({
      ...template,
      isLiked: userId ? (template.templateLikes as any)?.length > 0 : false,
      templateLikes: undefined,
      trendRank: index + 1,
      trendScore: (template.likes || 0) * 2 + (template.usageCount || 0),
    }));

    res.status(200).json({
      success: true,
      period,
      data: templatesWithScore,
    });
  } catch (error) {
    logger.error('Get trending by period error:', error);
    res.status(500).json({ error: 'Failed to fetch trending' });
  }
}
