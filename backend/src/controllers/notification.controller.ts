import { Request, Response } from 'express';
import { notificationService } from '../services/notification.service';
import { logger } from '../utils/logger';

export class NotificationController {
  /**
   * Get user notifications
   */
  async getNotifications(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const result = await notificationService.getUserNotifications(userId, limit, offset);

      res.json(result);
    } catch (error) {
      logger.error('Failed to get notifications', error);
      res.status(500).json({ error: 'Failed to fetch notifications' });
    }
  }

  /**
   * Get unread count
   */
  async getUnreadCount(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const count = await notificationService.getUnreadCount(userId);

      res.json({ count });
    } catch (error) {
      logger.error('Failed to get unread count', error);
      res.status(500).json({ error: 'Failed to fetch unread count' });
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const { id } = req.params;

      const notification = await notificationService.markAsRead(id, userId);

      res.json(notification);
    } catch (error) {
      logger.error('Failed to mark as read', error);
      res.status(500).json({ error: 'Failed to mark as read' });
    }
  }

  /**
   * Mark all as read
   */
  async markAllAsRead(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;

      await notificationService.markAllAsRead(userId);

      res.json({ success: true });
    } catch (error) {
      logger.error('Failed to mark all as read', error);
      res.status(500).json({ error: 'Failed to mark all as read' });
    }
  }

  /**
   * Delete notification
   */
  async deleteNotification(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const { id } = req.params;

      await notificationService.deleteNotification(id, userId);

      res.json({ success: true });
    } catch (error) {
      logger.error('Failed to delete notification', error);
      res.status(500).json({ error: 'Failed to delete notification' });
    }
  }

  /**
   * Delete all notifications
   */
  async deleteAll(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;

      await notificationService.deleteAllNotifications(userId);

      res.json({ success: true });
    } catch (error) {
      logger.error('Failed to delete all notifications', error);
      res.status(500).json({ error: 'Failed to delete all notifications' });
    }
  }
}

export const notificationController = new NotificationController();
