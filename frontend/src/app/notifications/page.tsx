'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Bell, 
  Check, 
  CheckCheck,
  Trash2,
  Filter,
  Loader2,
  ExternalLink,
  Image,
  CreditCard,
  UserPlus,
  MessageSquare,
  Heart,
  AlertCircle,
  Megaphone
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import { PageLayout } from '@/components/layout';
import { api } from '@/lib/api-client';
import { useRouter } from 'next/navigation';

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  actionUrl?: string;
  read: boolean;
  createdAt: string;
}

export default function NotificationsPage() {
  const { isLoading: authLoading } = useProtectedRoute({ requireAuth: true });
  const { toast } = useToast();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    if (!authLoading) {
      fetchNotifications();
    }
  }, [authLoading]);

  const fetchNotifications = async () => {
    try {
      const response = await api.notifications.list();
      const data = response.data as { data?: Notification[] };
      setNotifications(data?.data || []);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await api.notifications.markAsRead(id);
      setNotifications(notifications.map(n => 
        n.id === id ? { ...n, read: true } : n
      ));
    } catch (error) {
      toast({
        title: 'Hata',
        description: 'Bildirim okundu olarak işaretlenemedi',
        variant: 'error',
      });
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.notifications.markAllAsRead();
      setNotifications(notifications.map(n => ({ ...n, read: true })));
      toast({
        title: 'Başarılı',
        description: 'Tüm bildirimler okundu olarak işaretlendi',
        variant: 'success',
      });
    } catch (error) {
      toast({
        title: 'Hata',
        description: 'İşlem başarısız',
        variant: 'error',
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.notifications.delete(id);
      setNotifications(notifications.filter(n => n.id !== id));
    } catch (error) {
      toast({
        title: 'Hata',
        description: 'Bildirim silinemedi',
        variant: 'error',
      });
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      handleMarkAsRead(notification.id);
    }
    if (notification.actionUrl) {
      router.push(notification.actionUrl);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'JOB_COMPLETED':
        return <Image className="w-5 h-5 text-green-500" />;
      case 'JOB_FAILED':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'CREDIT_ADDED':
        return <CreditCard className="w-5 h-5 text-blue-500" />;
      case 'LOW_CREDITS':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'NEW_FOLLOWER':
        return <UserPlus className="w-5 h-5 text-purple-500" />;
      case 'NEW_COMMENT':
        return <MessageSquare className="w-5 h-5 text-cyan-500" />;
      case 'NEW_LIKE':
        return <Heart className="w-5 h-5 text-pink-500" />;
      case 'ANNOUNCEMENT':
        return <Megaphone className="w-5 h-5 text-orange-500" />;
      default:
        return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  const getTimeAgo = (dateString: string) => {
    const seconds = Math.floor((new Date().getTime() - new Date(dateString).getTime()) / 1000);

    if (seconds < 60) return 'Az önce';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} dakika önce`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} saat önce`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} gün önce`;
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  const filteredNotifications = filter === 'unread' 
    ? notifications.filter(n => !n.read)
    : notifications;

  const unreadCount = notifications.filter(n => !n.read).length;

  if (authLoading || loading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="container max-w-3xl py-10 mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/10">
                <Bell className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Bildirimler</h1>
                <p className="text-muted-foreground">
                  {unreadCount > 0 ? `${unreadCount} okunmamış bildirim` : 'Tüm bildirimler okundu'}
                </p>
              </div>
            </div>
            {unreadCount > 0 && (
              <Button variant="outline" onClick={handleMarkAllAsRead}>
                <CheckCheck className="w-4 h-4 mr-2" />
                Tümünü Okundu İşaretle
              </Button>
            )}
          </div>

          <Tabs defaultValue="all" className="space-y-4" onValueChange={(v) => setFilter(v as 'all' | 'unread')}>
            <TabsList>
              <TabsTrigger value="all">
                Tümü ({notifications.length})
              </TabsTrigger>
              <TabsTrigger value="unread">
                Okunmamış ({unreadCount})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-2">
              {renderNotificationList()}
            </TabsContent>
            <TabsContent value="unread" className="space-y-2">
              {renderNotificationList()}
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </PageLayout>
  );

  function renderNotificationList() {
    if (filteredNotifications.length === 0) {
      return (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Bell className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Bildirim yok</h3>
            <p className="text-muted-foreground text-center">
              {filter === 'unread' 
                ? 'Tüm bildirimleriniz okunmuş durumda.'
                : 'Henüz bildiriminiz bulunmuyor.'}
            </p>
          </CardContent>
        </Card>
      );
    }

    return filteredNotifications.map((notification, index) => (
      <motion.div
        key={notification.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
      >
        <Card 
          className={`cursor-pointer transition-colors hover:bg-accent/50 ${
            !notification.read ? 'bg-primary/5 border-primary/20' : ''
          }`}
          onClick={() => handleNotificationClick(notification)}
        >
          <CardContent className="p-4">
            <div className="flex items-start gap-4">
              <div className="p-2 rounded-lg bg-muted">
                {getNotificationIcon(notification.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className={`font-medium ${!notification.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {notification.title}
                    </h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      {notification.message}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    {!notification.read && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMarkAsRead(notification.id);
                        }}
                      >
                        <Check className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(notification.id);
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs text-muted-foreground">
                    {getTimeAgo(notification.createdAt)}
                  </span>
                  {notification.actionUrl && (
                    <ExternalLink className="w-3 h-3 text-muted-foreground" />
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    ));
  }
}
