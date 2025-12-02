/**
 * Notifications API Service
 * Handles all notification-related API calls
 */

import { apiClient, PaginatedResponse } from './client';

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  actionUrl?: string;
  metadata?: Record<string, any>;
  read: boolean;
  createdAt: string;
}

export type NotificationType =
  | 'JOB_COMPLETED'
  | 'JOB_FAILED'
  | 'CREDIT_ADDED'
  | 'LOW_CREDITS'
  | 'NEW_FOLLOWER'
  | 'NEW_COMMENT'
  | 'NEW_LIKE'
  | 'ANNOUNCEMENT'
  | 'SYSTEM';

export interface NotificationListParams {
  limit?: number;
  offset?: number;
}

export interface UnreadCountResponse {
  count: number;
}

export interface SuccessResponse {
  success: boolean;
  message?: string;
}

class NotificationsService {
  /**
   * Get user's notifications with pagination
   */
  async getNotifications(
    params: NotificationListParams = {}
  ): Promise<PaginatedResponse<AppNotification>> {
    return apiClient.get<PaginatedResponse<AppNotification>>(
      '/api/notifications',
      params
    );
  }

  /**
   * Get unread notification count
   */
  async getUnreadCount(): Promise<UnreadCountResponse> {
    return apiClient.get<UnreadCountResponse>('/api/notifications/unread-count');
  }

  /**
   * Mark a notification as read
   */
  async markAsRead(notificationId: string): Promise<AppNotification> {
    return apiClient.post<AppNotification>(
      `/api/notifications/${notificationId}/read`
    );
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(): Promise<SuccessResponse> {
    return apiClient.post<SuccessResponse>('/api/notifications/read-all');
  }

  /**
   * Delete a notification
   */
  async deleteNotification(notificationId: string): Promise<SuccessResponse> {
    return apiClient.delete<SuccessResponse>(
      `/api/notifications/${notificationId}`
    );
  }

  /**
   * Delete all notifications
   */
  async deleteAll(): Promise<SuccessResponse> {
    return apiClient.delete<SuccessResponse>('/api/notifications');
  }

  /**
   * Request browser notification permission
   */
  async requestPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      throw new Error('Browser notifications not supported');
    }

    return globalThis.Notification.requestPermission();
  }

  /**
   * Show browser notification
   */
  showBrowserNotification(
    title: string,
    options?: NotificationOptions
  ): globalThis.Notification | null {
    if (!('Notification' in window)) {
      return null;
    }

    if (globalThis.Notification.permission === 'granted') {
      return new globalThis.Notification(title, options);
    }

    return null;
  }

  /**
   * Get notification icon based on type
   */
  getNotificationIcon(type: NotificationType): string {
    const icons: Record<NotificationType, string> = {
      JOB_COMPLETED: '✅',
      JOB_FAILED: '❌',
      CREDIT_ADDED: '💳',
      LOW_CREDITS: '⚠️',
      NEW_FOLLOWER: '👤',
      NEW_COMMENT: '💬',
      NEW_LIKE: '❤️',
      ANNOUNCEMENT: '📢',
      SYSTEM: 'ℹ️',
    };

    return icons[type] || 'ℹ️';
  }

  /**
   * Get notification color based on type
   */
  getNotificationColor(type: NotificationType): string {
    const colors: Record<NotificationType, string> = {
      JOB_COMPLETED: 'green',
      JOB_FAILED: 'red',
      CREDIT_ADDED: 'blue',
      LOW_CREDITS: 'orange',
      NEW_FOLLOWER: 'purple',
      NEW_COMMENT: 'blue',
      NEW_LIKE: 'pink',
      ANNOUNCEMENT: 'indigo',
      SYSTEM: 'gray',
    };

    return colors[type] || 'gray';
  }
}

export const notificationsService = new NotificationsService();
