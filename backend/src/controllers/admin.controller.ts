import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';

export class AdminController {
  /**
   * Get admin dashboard statistics
   * GET /api/v1/admin/stats
   */
  async getStats(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Authentication required',
        });
      }

      // Verify admin role
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { role: true },
      });

      if (!user || user.role !== 'ADMIN') {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Admin access required',
        });
      }

      // Get statistics
      const [
        totalUsers,
        totalPrompts,
        totalTemplates,
        totalImages,
        totalVideos,
        activeSubscriptions,
      ] = await Promise.all([
        prisma.user.count(),
        prisma.promptHistory.count(),
        prisma.template.count(),
        prisma.image.count(),
        prisma.video.count(),
        prisma.subscription.count({
          where: {
            status: 'active',
            currentPeriodEnd: { gte: new Date() },
          },
        }),
      ]);

      // Get daily active users (last 24 hours)
      const dailyActiveUsers = await prisma.user.count({
        where: {
          lastLoginAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
          },
        },
      });

      // Get weekly growth
      const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

      const [newUsersThisWeek, newPromptsThisWeek, newTemplatesThisWeek] = await Promise.all([
        prisma.user.count({
          where: { createdAt: { gte: oneWeekAgo } },
        }),
        prisma.promptHistory.count({
          where: { createdAt: { gte: oneWeekAgo } },
        }),
        prisma.template.count({
          where: { createdAt: { gte: oneWeekAgo } },
        }),
      ]);

      const [previousUsers, previousPrompts, previousTemplates] = await Promise.all([
        prisma.user.count({
          where: { createdAt: { lt: oneWeekAgo } },
        }),
        prisma.promptHistory.count({
          where: { createdAt: { lt: oneWeekAgo } },
        }),
        prisma.template.count({
          where: { createdAt: { lt: oneWeekAgo } },
        }),
      ]);

      const calculateGrowth = (current: number, previous: number) => {
        if (previous === 0) return current > 0 ? 100 : 0;
        return ((current / previous) * 100);
      };

      res.json({
        success: true,
        data: {
          totalUsers,
          totalPrompts,
          totalTemplates,
          totalImages,
          totalVideos,
          activeSubscriptions,
          dailyActiveUsers,
          weeklyGrowth: {
            users: calculateGrowth(newUsersThisWeek, previousUsers),
            prompts: calculateGrowth(newPromptsThisWeek, previousPrompts),
            templates: calculateGrowth(newTemplatesThisWeek, previousTemplates),
          },
        },
      });
    } catch (error: any) {
      logger.error('Get admin stats error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  }

  /**
   * Get all users with admin info
   * GET /api/v1/admin/users
   */
  async getUsers(req: AuthRequest, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      const search = req.query.search as string;
      const role = req.query.role as string;

      const where: any = {};

      if (search) {
        where.OR = [
          { email: { contains: search, mode: 'insensitive' } },
          { username: { contains: search, mode: 'insensitive' } },
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
        ];
      }

      if (role) {
        where.role = role;
      }

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          skip: offset,
          take: limit,
          select: {
            id: true,
            email: true,
            username: true,
            firstName: true,
            lastName: true,
            role: true,
            credits: true,
            isEmailVerified: true,
            provider: true,
            createdAt: true,
            lastLoginAt: true,
            _count: {
              select: {
                promptHistory: true,
                templates: true,
                images: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.user.count({ where }),
      ]);

      const formattedUsers = users.map(user => ({
        id: user.id,
        name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || 'N/A',
        email: user.email,
        username: user.username,
        role: user.role.toLowerCase(),
        promptCount: user._count.promptHistory,
        templateCount: user._count.templates,
        createdAt: user.createdAt.toISOString(),
        lastActive: user.lastLoginAt?.toISOString(),
        status: user.isEmailVerified ? 'active' : 'inactive',
      }));

      res.json({
        success: true,
        data: formattedUsers,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total,
        },
      });
    } catch (error: any) {
      logger.error('Get admin users error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  }

  /**
   * Get all templates with admin info
   * GET /api/v1/admin/templates
   */
  async getTemplates(req: AuthRequest, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      const [templates, total] = await Promise.all([
        prisma.template.findMany({
          skip: offset,
          take: limit,
          include: {
            user: {
              select: {
                username: true,
                email: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.template.count(),
      ]);

      const formattedTemplates = templates.map(template => ({
        id: template.id,
        name: template.name,
        category: template.category,
        author: template.user?.username || template.user?.email || 'Unknown',
        uses: template.usageCount,
        createdAt: template.createdAt.toISOString(),
        status: template.isPublic ? 'published' : 'draft',
      }));

      res.json({
        success: true,
        data: formattedTemplates,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total,
        },
      });
    } catch (error: any) {
      logger.error('Get admin templates error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  }

  /**
   * Update user status
   * PATCH /api/v1/admin/users/:userId/status
   */
  async updateUserStatus(req: AuthRequest, res: Response) {
    try {
      const { userId } = req.params;
      const { status } = req.body;

      if (!['active', 'inactive', 'banned'].includes(status)) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Invalid status. Must be: active, inactive, or banned',
        });
      }

      // For now, we'll use isEmailVerified to represent active/inactive
      // 'banned' could be a future extension
      const isEmailVerified = status === 'active';

      await prisma.user.update({
        where: { id: userId },
        data: { isEmailVerified },
      });

      logger.info(`User ${userId} status updated to ${status}`);

      res.json({
        success: true,
        message: 'User status updated successfully',
      });
    } catch (error: any) {
      logger.error('Update user status error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  }

  /**
   * Update user role
   * PATCH /api/v1/admin/users/:userId/role
   */
  async updateUserRole(req: AuthRequest, res: Response) {
    try {
      const { userId } = req.params;
      const { role } = req.body;

      if (!['USER', 'PREMIUM', 'ADMIN'].includes(role)) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Invalid role. Must be: USER, PREMIUM, or ADMIN',
        });
      }

      await prisma.user.update({
        where: { id: userId },
        data: { role },
      });

      logger.info(`User ${userId} role updated to ${role}`);

      res.json({
        success: true,
        message: 'User role updated successfully',
      });
    } catch (error: any) {
      logger.error('Update user role error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  }

  /**
   * Delete user
   * DELETE /api/v1/admin/users/:userId
   */
  async deleteUser(req: AuthRequest, res: Response) {
    try {
      const { userId } = req.params;
      const adminId = req.user?.userId;

      // Prevent self-deletion
      if (userId === adminId) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Cannot delete your own account',
        });
      }

      await prisma.user.delete({
        where: { id: userId },
      });

      logger.info(`User ${userId} deleted by admin ${adminId}`);

      res.json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (error: any) {
      logger.error('Delete user error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  }

  /**
   * Update template status
   * PATCH /api/v1/admin/templates/:templateId/status
   */
  async updateTemplateStatus(req: AuthRequest, res: Response) {
    try {
      const { templateId } = req.params;
      const { status } = req.body;

      if (!['published', 'draft', 'archived'].includes(status)) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Invalid status. Must be: published, draft, or archived',
        });
      }

      const isPublic = status === 'published';

      await prisma.template.update({
        where: { id: templateId },
        data: { isPublic },
      });

      logger.info(`Template ${templateId} status updated to ${status}`);

      res.json({
        success: true,
        message: 'Template status updated successfully',
      });
    } catch (error: any) {
      logger.error('Update template status error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  }

  /**
   * Delete template
   * DELETE /api/v1/admin/templates/:templateId
   */
  async deleteTemplate(req: AuthRequest, res: Response) {
    try {
      const { templateId } = req.params;

      await prisma.template.delete({
        where: { id: templateId },
      });

      logger.info(`Template ${templateId} deleted`);

      res.json({
        success: true,
        message: 'Template deleted successfully',
      });
    } catch (error: any) {
      logger.error('Delete template error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  }
}

export const adminController = new AdminController();
