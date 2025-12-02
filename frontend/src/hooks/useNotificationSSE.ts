'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'system';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  data?: Record<string, any>;
  actionUrl?: string;
}

interface UseNotificationSSEOptions {
  url?: string;
  enabled?: boolean;
  onNotification?: (notification: Notification) => void;
  onError?: (error: Event) => void;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

export function useNotificationSSE(options: UseNotificationSSEOptions = {}) {
  const {
    url = '/api/notifications/stream',
    enabled = true,
    onNotification,
    onError,
    reconnectInterval = 5000,
    maxReconnectAttempts = 10,
  } = options;

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const connect = useCallback(() => {
    if (!enabled || typeof window === 'undefined') return;

    // Close existing connection
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    try {
      const eventSource = new EventSource(url, { withCredentials: true });
      eventSourceRef.current = eventSource;

      eventSource.onopen = () => {
        setIsConnected(true);
        setError(null);
        reconnectAttemptsRef.current = 0;
        console.log('[SSE] Connected to notification stream');
      };

      eventSource.onmessage = (event) => {
        try {
          const notification: Notification = JSON.parse(event.data);
          
          setNotifications(prev => [notification, ...prev]);
          if (!notification.read) {
            setUnreadCount(prev => prev + 1);
          }
          
          onNotification?.(notification);
        } catch (e) {
          console.error('[SSE] Failed to parse notification:', e);
        }
      };

      // Handle specific event types
      eventSource.addEventListener('notification', (event: MessageEvent) => {
        try {
          const notification: Notification = JSON.parse(event.data);
          setNotifications(prev => [notification, ...prev]);
          if (!notification.read) {
            setUnreadCount(prev => prev + 1);
          }
          onNotification?.(notification);
        } catch (e) {
          console.error('[SSE] Failed to parse notification event:', e);
        }
      });

      eventSource.addEventListener('ping', () => {
        // Keep-alive ping, no action needed
      });

      eventSource.addEventListener('sync', (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data);
          setNotifications(data.notifications || []);
          setUnreadCount(data.unreadCount || 0);
        } catch (e) {
          console.error('[SSE] Failed to parse sync event:', e);
        }
      });

      eventSource.onerror = (event) => {
        setIsConnected(false);
        setError('Connection lost');
        onError?.(event);
        
        eventSource.close();
        eventSourceRef.current = null;

        // Attempt reconnection
        if (reconnectAttemptsRef.current < maxReconnectAttempts) {
          reconnectAttemptsRef.current++;
          const delay = reconnectInterval * Math.pow(2, reconnectAttemptsRef.current - 1);
          
          console.log(`[SSE] Reconnecting in ${delay}ms (attempt ${reconnectAttemptsRef.current})`);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, delay);
        } else {
          setError('Max reconnection attempts reached');
          console.error('[SSE] Max reconnection attempts reached');
        }
      };
    } catch (e) {
      console.error('[SSE] Failed to create EventSource:', e);
      setError('Failed to connect');
    }
  }, [enabled, url, onNotification, onError, reconnectInterval, maxReconnectAttempts]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    setIsConnected(false);
  }, []);

  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'POST',
      });
      
      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (e) {
      console.error('[SSE] Failed to mark notification as read:', e);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await fetch('/api/notifications/read-all', {
        method: 'POST',
      });
      
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (e) {
      console.error('[SSE] Failed to mark all notifications as read:', e);
    }
  }, []);

  const deleteNotification = useCallback(async (notificationId: string) => {
    try {
      await fetch(`/api/notifications/${notificationId}`, {
        method: 'DELETE',
      });
      
      setNotifications(prev => {
        const notification = prev.find(n => n.id === notificationId);
        if (notification && !notification.read) {
          setUnreadCount(c => Math.max(0, c - 1));
        }
        return prev.filter(n => n.id !== notificationId);
      });
    } catch (e) {
      console.error('[SSE] Failed to delete notification:', e);
    }
  }, []);

  const clearAll = useCallback(async () => {
    try {
      await fetch('/api/notifications', {
        method: 'DELETE',
      });
      
      setNotifications([]);
      setUnreadCount(0);
    } catch (e) {
      console.error('[SSE] Failed to clear notifications:', e);
    }
  }, []);

  // Connect on mount
  useEffect(() => {
    if (enabled) {
      connect();
    }
    
    return () => {
      disconnect();
    };
  }, [enabled, connect, disconnect]);

  // Fetch initial notifications
  useEffect(() => {
    if (!enabled) return;

    const fetchInitial = async () => {
      try {
        const response = await fetch('/api/notifications');
        const data = await response.json();
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      } catch (e) {
        console.error('[SSE] Failed to fetch initial notifications:', e);
      }
    };

    fetchInitial();
  }, [enabled]);

  return {
    notifications,
    unreadCount,
    isConnected,
    error,
    connect,
    disconnect,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
  };
}

export default useNotificationSSE;
