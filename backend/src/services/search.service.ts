import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ============================================
// SEARCH SERVICE
// ============================================

export interface SearchFilters {
  providers?: string[];
  models?: string[];
  tags?: string[];
  minWidth?: number;
  maxWidth?: number;
  aspectRatio?: string;
  isPublic?: boolean;
  dateFrom?: Date;
  dateTo?: Date;
}

export class SearchService {
  /**
   * Search images
   */
  async searchImages(query: string, filters: SearchFilters = {}, limit = 20, offset = 0) {
    const where: Record<string, unknown> = {
      AND: [] as Record<string, unknown>[],
    };
    const andConditions = where.AND as Record<string, unknown>[];

    // Text search in prompt
    if (query) {
      andConditions.push({
        OR: [
          { prompt: { contains: query, mode: 'insensitive' } },
          { model: { contains: query, mode: 'insensitive' } },
        ],
      });
    }

    // Apply filters
    if (filters.providers && filters.providers.length > 0) {
      andConditions.push({ model: { in: filters.providers } });
    }

    if (filters.aspectRatio) {
      andConditions.push({ aspectRatio: filters.aspectRatio });
    }

    if (filters.minWidth) {
      andConditions.push({ width: { gte: filters.minWidth } });
    }

    if (filters.maxWidth) {
      andConditions.push({ width: { lte: filters.maxWidth } });
    }

    if (filters.isPublic !== undefined) {
      andConditions.push({ isPublic: filters.isPublic });
    }

    if (filters.dateFrom) {
      andConditions.push({ createdAt: { gte: filters.dateFrom } });
    }

    if (filters.dateTo) {
      andConditions.push({ createdAt: { lte: filters.dateTo } });
    }

    const whereClause = andConditions.length > 0 ? where : undefined;

    const [images, total] = await Promise.all([
      prisma.image.findMany({
        where: whereClause as any,
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
        include: {
          user: {
            select: { id: true, username: true, firstName: true, lastName: true },
          },
        },
      }),
      prisma.image.count({ where: whereClause as any }),
    ]);

    return {
      data: images,
      pagination: { total, limit, offset, hasMore: offset + limit < total },
    };
  }

  /**
   * Search templates
   */
  async searchTemplates(query: string, filters: { tags?: string[] } = {}, limit = 20, offset = 0) {
    const where: Record<string, unknown> = {
      AND: [{ isPublic: true }] as Record<string, unknown>[],
    };
    const andConditions = where.AND as Record<string, unknown>[];

    if (query) {
      andConditions.push({
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
          { tags: { hasSome: [query.toLowerCase()] } },
        ],
      });
    }

    if (filters.tags && filters.tags.length > 0) {
      andConditions.push({ tags: { hasSome: filters.tags } });
    }

    const [templates, total] = await Promise.all([
      prisma.template.findMany({
        where: where as any,
        orderBy: [{ usageCount: 'desc' }, { createdAt: 'desc' }],
        take: limit,
        skip: offset,
        include: {
          user: {
            select: { id: true, username: true },
          },
        },
      }),
      prisma.template.count({ where: where as any }),
    ]);

    return {
      data: templates,
      pagination: { total, limit, offset, hasMore: offset + limit < total },
    };
  }

  /**
   * Global search (images, templates, users)
   */
  async globalSearch(query: string, limit = 10) {
    const [images, templates, users] = await Promise.all([
      this.searchImages(query, { isPublic: true }, limit, 0),
      this.searchTemplates(query, {}, limit, 0),
      prisma.user.findMany({
        where: {
          OR: [
            { username: { contains: query, mode: 'insensitive' } },
            { firstName: { contains: query, mode: 'insensitive' } },
            { lastName: { contains: query, mode: 'insensitive' } },
          ],
        },
        select: {
          id: true,
          username: true,
          firstName: true,
          lastName: true,
          _count: { select: { images: true, templates: true } },
        },
        take: limit,
      }),
    ]);

    return {
      images: images.data,
      templates: templates.data,
      users,
    };
  }

  /**
   * Get trending searches
   */
  async getTrendingSearches(limit = 10) {
    const images = await prisma.image.findMany({
      where: { isPublic: true },
      select: { prompt: true },
      orderBy: { createdAt: 'desc' },
      take: 1000,
    });

    const prompts = images.map((img) => img.prompt).filter(Boolean) as string[];
    const wordFrequency = this.getWordFrequency(prompts);

    return Object.entries(wordFrequency)
      .sort(([, a], [, b]) => b - a)
      .slice(0, limit)
      .map(([word]) => word);
  }

  /**
   * Get word frequency from texts
   */
  private getWordFrequency(texts: string[]): Record<string, number> {
    const frequency: Record<string, number> = {};
    const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for']);

    texts.forEach((text) => {
      const words = text
        .toLowerCase()
        .split(/\s+/)
        .filter((word) => word.length > 3 && !stopWords.has(word));

      words.forEach((word) => {
        frequency[word] = (frequency[word] || 0) + 1;
      });
    });

    return frequency;
  }
}

export const searchService = new SearchService();
