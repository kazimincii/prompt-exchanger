/**
 * ===================================
 * PRISMA QUERY OPTIMIZATION UTILITIES
 * ===================================
 * Pagination, filtering, and performance helpers
 */

export interface PaginationParams {
  page?: number;
  limit?: number;
  cursor?: string;
}

export interface PaginationResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

/**
 * Calculate skip and take for pagination
 */
export function getPaginationParams(params: PaginationParams) {
  const page = Math.max(1, params.page || 1);
  const limit = Math.min(100, Math.max(1, params.limit || 20)); // Max 100 items per page
  const skip = (page - 1) * limit;

  return { page, limit, skip, take: limit };
}

/**
 * Build paginated response
 */
export function buildPaginatedResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number
): PaginationResult<T> {
  const totalPages = Math.ceil(total / limit);

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
}

/**
 * Safe where clause builder - prevents undefined values
 */
export function buildWhereClause<T extends Record<string, any>>(
  filters: Partial<T>
): Partial<T> {
  const where: any = {};

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      where[key] = value;
    }
  });

  return where;
}

/**
 * Build search clause for multiple fields
 */
export function buildSearchClause(search: string | undefined, fields: string[]) {
  if (!search || fields.length === 0) return undefined;

  return {
    OR: fields.map((field) => ({
      [field]: {
        contains: search,
        mode: 'insensitive' as const,
      },
    })),
  };
}

/**
 * Cursor-based pagination helper
 */
export interface CursorPaginationParams {
  cursor?: string;
  take?: number;
}

export function getCursorPaginationParams(params: CursorPaginationParams) {
  const take = Math.min(100, Math.max(1, params.take || 20));
  
  return {
    take,
    ...(params.cursor && {
      skip: 1, // Skip the cursor
      cursor: { id: params.cursor },
    }),
  };
}

/**
 * Common select fields to optimize queries
 */
export const USER_SELECT_SAFE = {
  id: true,
  email: true,
  username: true,
  firstName: true,
  lastName: true,
  avatar: true,
  role: true,
  createdAt: true,
  // Exclude sensitive fields: passwordHash, resetToken, etc.
};

export const IMAGE_SELECT_LIST = {
  id: true,
  url: true,
  thumbnailUrl: true,
  prompt: true,
  model: true,
  aspectRatio: true,
  isPublic: true,
  isFavorite: true,
  views: true,
  likes: true,
  createdAt: true,
  user: {
    select: USER_SELECT_SAFE,
  },
};

export const TEMPLATE_SELECT_LIST = {
  id: true,
  name: true,
  description: true,
  category: true,
  isPublic: true,
  thumbnail: true,
  usageCount: true,
  likes: true,
  createdAt: true,
  user: {
    select: USER_SELECT_SAFE,
  },
};

/**
 * Build order by clause from string
 */
export function buildOrderBy(
  sort?: string,
  validFields: string[] = ['createdAt', 'updatedAt', 'name']
) {
  if (!sort) return { createdAt: 'desc' as const };

  const [field, order] = sort.split(':');
  
  if (!validFields.includes(field)) {
    return { createdAt: 'desc' as const };
  }

  return {
    [field]: order === 'asc' ? 'asc' : 'desc',
  };
}

/**
 * Transaction helper with retry logic
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries = 3,
  delay = 1000
): Promise<T> {
  let lastError: Error;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;
      
      // Don't retry on validation errors
      if (error instanceof Error && error.message.includes('Unique constraint')) {
        throw error;
      }

      if (i < maxRetries - 1) {
        await new Promise((resolve) => setTimeout(resolve, delay * (i + 1)));
      }
    }
  }

  throw lastError!;
}
