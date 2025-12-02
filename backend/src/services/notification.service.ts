import { PrismaClient, NotificationType } from '@prisma/client';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

// ============================================
// NOTIFICATION SERVICE
// ============================================

export interface CreateNotificationData {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  actionUrl?: string;
  metadata?: Record<string, unknown>;
}

export class NotificationService {
  /**
   * Create notification
   */
  async createNotification(data: CreateNotificationData) {
    try {
      const notification = await prisma.notification.create({
        data: {
          userId: data.userId,
          type: data.type,
          title: data.title,
          message: data.message,
          actionUrl: data.actionUrl,
          metadata: (data.metadata || {}) as object,
        },
      });

      logger.info('Notification created', { notificationId: notification.id, userId: data.userId });
      return notification;
    } catch (error) {
      logger.error('Failed to create notification:', error);
      throw error;
    }
  }

  /**
   * Get user notifications
   */
  async getUserNotifications(userId: string, limit: number = 20, offset: number = 0) {
    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.notification.count({ where: { userId } }),
      prisma.notification.count({ where: { userId, read: false } }),
    ]);

    return {
      data: notifications,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
      unreadCount,
    };
  }

  /**
   * Mark as read
   */
  async markAsRead(notificationId: string, userId: string) {
    return prisma.notification.update({
      where: { id: notificationId, userId },
      data: { read: true },
    });
  }

  /**
   * Mark all as read
   */
  async markAllAsRead(userId: string) {
    return prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
  }

  /**
   * Get unread count
   */
  async getUnreadCount(userId: string): Promise<number> {
    return prisma.notification.count({
      where: { userId, read: false },
    });
  }

  /**
   * Delete notification
   */
  async deleteNotification(notificationId: string, userId: string) {
    return prisma.notification.delete({
      where: { id: notificationId, userId },
    });
  }

  /**
   * Delete all notifications
   */
  async deleteAllNotifications(userId: string) {
    return prisma.notification.deleteMany({
      where: { userId },
    });
  }

  // Convenience methods
  async notifyJobCompletion(userId: string, jobType: string, jobId: string, resultUrl?: string) {
    return this.createNotification({
      userId,
      type: 'JOB_COMPLETED',
      title: 'Generation Complete! 🎉',
      message: `Your ${jobType.toLowerCase().replace('_', ' ')} has been generated successfully.`,
      actionUrl: resultUrl || `/history?job=${jobId}`,
      metadata: { jobId, jobType },
    });
  }

  async notifyJobFailure(userId: string, jobType: string, reason: string) {
    return this.createNotification({
      userId,
      type: 'JOB_FAILED',
      title: 'Generation Failed',
      message: `Your ${jobType.toLowerCase().replace('_', ' ')} could not be generated. ${reason}`,
      metadata: { jobType, reason },
    });
  }

  async notifyCreditPurchase(userId: string, credits: number, amount: number) {
    return this.createNotification({
      userId,
      type: 'CREDIT_ADDED',
      title: 'Credits Added! 💰',
      message: `${credits} credits have been added to your account for $${amount}.`,
      actionUrl: '/dashboard',
      metadata: { credits, amount },
    });
  }

  async notifyLowCredits(userId: string, remainingCredits: number) {
    // Only notify once per day
    const existingNotification = await prisma.notification.findFirst({
      where: {
        userId,
        type: 'LOW_CREDITS',
        createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
    });

    if (existingNotification) {
      return null;
    }

    return this.createNotification({
      userId,
      type: 'LOW_CREDITS',
      title: 'Low Credits Warning ⚠️',
      message: `You have only ${remainingCredits} credits remaining. Purchase more to continue generating.`,
      actionUrl: '/pricing',
      metadata: { remainingCredits },
    });
  }

  async notifyNewFollower(userId: string, followerUsername: string) {
    return this.createNotification({
      userId,
      type: 'NEW_FOLLOWER',
      title: 'New Follower',
      message: `${followerUsername} started following you.`,
      actionUrl: `/profile/${followerUsername}`,
    });
  }

  async notifyNewComment(
    userId: string,
    commenterId: string,
    commenterName: string,
    contentType: string,
    contentId: string
  ) {
    return this.createNotification({
      userId,
      type: 'NEW_COMMENT',
      title: 'New Comment',
      message: `${commenterName} commented on your ${contentType}.`,
      actionUrl: `/${contentType}/${contentId}`,
      metadata: { commenterId, contentType, contentId },
    });
  }

  async notifyNewLike(userId: string, likerName: string, contentType: string, contentId: string) {
    return this.createNotification({
      userId,
      type: 'NEW_LIKE',
      title: 'New Like',
      message: `${likerName} liked your ${contentType}.`,
      actionUrl: `/${contentType}/${contentId}`,
      metadata: { contentType, contentId },
    });
  }

  async sendAnnouncement(userIds: string[], title: string, message: string, actionUrl?: string) {
    const notifications = await Promise.all(
      userIds.map((userId) =>
        this.createNotification({
          userId,
          type: 'ANNOUNCEMENT',
          title,
          message,
          actionUrl,
        })
      )
    );
    return notifications;
  }

  async broadcast(title: string, message: string, actionUrl?: string) {
    const users = await prisma.user.findMany({ select: { id: true } });
    return this.sendAnnouncement(
      users.map((u) => u.id),
      title,
      message,
      actionUrl
    );
  }

  /**
   * Check and notify low credits
   */
  async checkAndNotifyLowCredits(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { credits: true },
    });

    if (!user) return;

    if (user.credits < 10 && user.credits > 0) {
      await this.notifyLowCredits(userId, user.credits);
    }
  }
}

export const notificationService = new NotificationService();
