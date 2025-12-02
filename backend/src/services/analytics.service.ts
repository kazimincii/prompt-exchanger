import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { cacheService } from './cache.service';

const prisma = new PrismaClient();

// ============================================
// ANALYTICS SERVICE
// ============================================

export class AnalyticsService {
  private cachePrefix = 'analytics:';
  private cacheTTL = 300; // 5 minutes

  /**
   * Get comprehensive dashboard statistics for a user
   */
  async getDashboardStats(userId: string) {
    return await cacheService.remember(
      `${this.cachePrefix}dashboard:${userId}`,
      this.cacheTTL,
      async () => {
        const [credits, generations, templates, activity] = await Promise.all([
          this.getCreditUsageStats(userId),
          this.getGenerationStats(userId),
          this.getTemplateStats(userId),
          this.getUserActivity(userId),
        ]);

        return {
          credits,
          generations,
          templates,
          activity,
        };
      }
    );
  }

  /**
   * Get credit usage statistics
   */
  async getCreditUsageStats(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { credits: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const transactions = await prisma.transaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const totalSpent = transactions
      .filter((t) => t.type === 'DEBIT')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalEarned = transactions
      .filter((t) => t.type === 'CREDIT')
      .reduce((sum, t) => sum + t.amount, 0);

    const recentTransactions = transactions.slice(0, 10).map((t) => ({
      date: t.createdAt.toISOString(),
      amount: t.amount,
      type: t.type,
      reason: t.reason,
    }));

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyTransactions = await prisma.transaction.findMany({
      where: {
        userId,
        createdAt: { gte: sixMonthsAgo },
      },
      orderBy: { createdAt: 'asc' },
    });

    const usageByMonth = this.groupTransactionsByMonth(monthlyTransactions);

    return {
      totalSpent,
      totalEarned,
      currentBalance: user.credits,
      recentTransactions,
      usageByMonth,
    };
  }

  /**
   * Get generation statistics
   */
  async getGenerationStats(userId: string) {
    const jobs = await prisma.job.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    const total = jobs.length;
    const successful = jobs.filter((j) => j.status === 'COMPLETED').length;
    const failed = jobs.filter((j) => j.status === 'FAILED').length;

    const byProvider: Record<string, number> = {};
    jobs.forEach((job) => {
      if (job.model) {
        byProvider[job.model] = (byProvider[job.model] || 0) + 1;
      }
    });

    const byType: Record<string, number> = {};
    jobs.forEach((job) => {
      const type = job.type.toString();
      byType[type] = (byType[type] || 0) + 1;
    });

    const recentJobs = jobs.slice(0, 10);
    const recentGenerations = await Promise.all(
      recentJobs.map(async (job) => {
        let imageUrl: string | undefined;
        let videoUrl: string | undefined;

        if (job.imageId) {
          const image = await prisma.image.findUnique({
            where: { id: job.imageId },
            select: { url: true },
          });
          imageUrl = image?.url;
        }

        if (job.videoId) {
          const video = await prisma.video.findUnique({
            where: { id: job.videoId },
            select: { url: true },
          });
          videoUrl = video?.url;
        }

        return {
          id: job.id,
          type: job.type.toString(),
          provider: job.model || 'unknown',
          status: job.status.toString(),
          createdAt: job.createdAt,
          imageUrl,
          videoUrl,
        };
      })
    );

    return {
      total,
      successful,
      failed,
      byProvider,
      byType,
      recentGenerations,
    };
  }

  /**
   * Get template statistics
   */
  async getTemplateStats(userId: string) {
    const templates = await prisma.template.findMany({
      where: { userId },
      orderBy: { usageCount: 'desc' },
      take: 10,
    });

    return {
      total: templates.length,
      public: templates.filter((t) => t.isPublic).length,
      recent: templates.map((t) => ({
        id: t.id,
        name: t.name,
        usageCount: t.usageCount,
        likes: t.likes,
      })),
    };
  }

  /**
   * Get user activity statistics
   */
  async getUserActivity(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        lastLoginAt: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const loginCount = await prisma.auditLog.count({
      where: {
        userId,
        action: 'LOGIN_SUCCESS',
      },
    });

    const accountAge = Math.floor(
      (Date.now() - user.createdAt.getTime()) / (1000 * 60 * 60 * 24)
    );

    return {
      lastLogin: user.lastLoginAt || user.createdAt,
      totalLogins: loginCount,
      accountAge,
    };
  }

  /**
   * Group transactions by month
   */
  private groupTransactionsByMonth(transactions: any[]): Array<{
    month: string;
    spent: number;
    earned: number;
  }> {
    const grouped: Record<string, { spent: number; earned: number }> = {};

    transactions.forEach((t) => {
      const month = new Date(t.createdAt).toISOString().slice(0, 7);
      if (!grouped[month]) {
        grouped[month] = { spent: 0, earned: 0 };
      }

      if (t.type === 'DEBIT') {
        grouped[month].spent += t.amount;
      } else if (t.type === 'CREDIT') {
        grouped[month].earned += t.amount;
      }
    });

    return Object.entries(grouped)
      .map(([month, data]) => ({ month, ...data }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }

  /**
   * Get credit usage trend (for charts)
   */
  async getCreditTrend(
    userId: string,
    days: number = 30
  ): Promise<Array<{ date: string; spent: number; earned: number; balance: number }>> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        createdAt: { gte: startDate },
      },
      orderBy: { createdAt: 'asc' },
    });

    const dailyData: Record<string, { spent: number; earned: number; balance: number }> = {};

    transactions.forEach((t) => {
      const date = t.createdAt.toISOString().split('T')[0];

      if (!dailyData[date]) {
        dailyData[date] = { spent: 0, earned: 0, balance: 0 };
      }

      if (t.type === 'DEBIT') {
        dailyData[date].spent += t.amount;
      } else if (t.type === 'CREDIT') {
        dailyData[date].earned += t.amount;
      }

      dailyData[date].balance = t.balanceAfter;
    });

    return Object.entries(dailyData).map(([date, data]) => ({ date, ...data }));
  }

  /**
   * Get user analytics dashboard (legacy, kept for compatibility)
   */
  async getUserAnalytics(userId: string) {
    return await cacheService.remember(
      `${this.cachePrefix}user:${userId}`,
      this.cacheTTL,
      async () => {
        const [
          totalImages,
          totalVideos,
          totalJobs,
          totalCreditsSpent,
          recentActivity,
          topModels,
        ] = await Promise.all([
          prisma.image.count({ where: { userId } }),
          prisma.video.count({ where: { userId } }),
          prisma.job.count({ where: { userId } }),
          prisma.transaction.aggregate({
            where: { userId, type: 'DEBIT' },
            _sum: { amount: true },
          }),
          this.getRecentActivity(userId, 7),
          this.getTopModels(userId),
        ]);

        return {
          totalImages,
          totalVideos,
          totalJobs,
          totalCreditsSpent: totalCreditsSpent._sum?.amount || 0,
          recentActivity,
          topModels,
        };
      }
    );
  }

  /**
   * Get recent activity (last N days)
   */
  async getRecentActivity(userId: string, days: number = 7) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const jobs = await prisma.job.groupBy({
      by: ['type', 'status'],
      where: {
        userId,
        createdAt: { gte: since },
      },
      _count: true,
    });

    const byDay = await prisma.job.findMany({
      where: {
        userId,
        createdAt: { gte: since },
      },
      select: { createdAt: true, type: true },
    });

    const dailyCounts: Record<string, number> = {};
    byDay.forEach((job) => {
      const day = job.createdAt.toISOString().split('T')[0];
      dailyCounts[day] = (dailyCounts[day] || 0) + 1;
    });

    return {
      summary: jobs,
      daily: dailyCounts,
    };
  }

  /**
   * Get top models used by user (using Job.model field)
   */
  async getTopModels(userId: string) {
    const models = await prisma.job.groupBy({
      by: ['model'],
      where: { userId, model: { not: null } },
      _count: true,
      orderBy: { _count: { model: 'desc' } },
      take: 5,
    });

    return models.map((m) => ({
      model: m.model,
      count: m._count,
    }));
  }

  /**
   * Get platform-wide statistics
   */
  async getPlatformStats() {
    return await cacheService.remember(
      `${this.cachePrefix}platform`,
      this.cacheTTL,
      async () => {
        const [
          totalUsers,
          totalImages,
          totalVideos,
          totalJobs,
          activeUsersLast7Days,
          popularModels,
        ] = await Promise.all([
          prisma.user.count(),
          prisma.image.count(),
          prisma.video.count(),
          prisma.job.count(),
          this.getActiveUsers(7),
          this.getPopularModels(),
        ]);

        return {
          totalUsers,
          totalImages,
          totalVideos,
          totalJobs,
          activeUsersLast7Days,
          popularModels,
          timestamp: new Date().toISOString(),
        };
      }
    );
  }

  /**
   * Get active users count
   */
  async getActiveUsers(days: number) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const users = await prisma.job.findMany({
      where: { createdAt: { gte: since } },
      select: { userId: true },
      distinct: ['userId'],
    });

    return users.length;
  }

  /**
   * Get popular models (using Job.model field)
   */
  async getPopularModels() {
    const models = await prisma.job.groupBy({
      by: ['model'],
      where: { model: { not: null } },
      _count: true,
      orderBy: { _count: { model: 'desc' } },
      take: 10,
    });

    return models.map((m) => ({
      model: m.model,
      count: m._count,
    }));
  }

  /**
   * Track event (generic analytics)
   */
  async trackEvent(userId: string, event: string, metadata?: Record<string, unknown>) {
    logger.info('Analytics event', { userId, event, metadata });
    // Could store in database or send to analytics platform
  }

  /**
   * Get usage trends
   */
  async getUsageTrends(days: number = 30) {
    return await cacheService.remember(
      `${this.cachePrefix}trends:${days}`,
      this.cacheTTL,
      async () => {
        const since = new Date();
        since.setDate(since.getDate() - days);

        const jobs = await prisma.job.findMany({
          where: { createdAt: { gte: since } },
          select: { createdAt: true, type: true, status: true },
        });

        // Group by day
        const dailyData: Record<string, Record<string, number>> = {};
        jobs.forEach((job) => {
          const day = job.createdAt.toISOString().split('T')[0];
          if (!dailyData[day]) {
            dailyData[day] = {};
          }
          dailyData[day][job.type] = (dailyData[day][job.type] || 0) + 1;
        });

        return dailyData;
      }
    );
  }
}

export const analyticsService = new AnalyticsService();
