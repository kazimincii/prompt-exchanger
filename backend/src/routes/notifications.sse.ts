import { Router, Request, Response } from 'express';
import { EventEmitter } from 'events';

const router = Router();

// Global event emitter for notifications
export const notificationEmitter = new EventEmitter();
notificationEmitter.setMaxListeners(1000); // Support many concurrent connections

// Store active SSE connections
const activeConnections = new Map<string, Response>();

// Notification interface
interface Notification {
  id: string;
  userId: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'system';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  data?: Record<string, any>;
  actionUrl?: string;
}

// SSE stream endpoint
router.get('/stream', (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering
  res.flushHeaders();

  // Send initial connection message
  res.write(`event: connected\ndata: ${JSON.stringify({ userId, timestamp: Date.now() })}\n\n`);

  // Store connection
  const connectionId = `${userId}:${Date.now()}`;
  activeConnections.set(connectionId, res);

  console.log(`[SSE] Client connected: ${connectionId}`);

  // Listen for notifications for this user
  const notificationHandler = (notification: Notification) => {
    if (notification.userId === userId) {
      res.write(`event: notification\ndata: ${JSON.stringify(notification)}\n\n`);
    }
  };

  notificationEmitter.on('notification', notificationHandler);

  // Keep-alive ping every 30 seconds
  const pingInterval = setInterval(() => {
    res.write(`event: ping\ndata: ${Date.now()}\n\n`);
  }, 30000);

  // Handle client disconnect
  req.on('close', () => {
    console.log(`[SSE] Client disconnected: ${connectionId}`);
    clearInterval(pingInterval);
    notificationEmitter.off('notification', notificationHandler);
    activeConnections.delete(connectionId);
  });
});

// Send notification to specific user
export function sendNotificationToUser(userId: string, notification: Omit<Notification, 'userId'>) {
  const fullNotification: Notification = {
    ...notification,
    userId,
    id: notification.id || `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    createdAt: notification.createdAt || new Date().toISOString(),
    read: false,
  };

  notificationEmitter.emit('notification', fullNotification);
  
  // Also store in database (implement as needed)
  // await prisma.notification.create({ data: fullNotification });
  
  return fullNotification;
}

// Broadcast notification to all users
export function broadcastNotification(notification: Omit<Notification, 'userId'>) {
  activeConnections.forEach((res, connectionId) => {
    const userId = connectionId.split(':')[0];
    const fullNotification: Notification = {
      ...notification,
      userId,
      id: notification.id || `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: notification.createdAt || new Date().toISOString(),
      read: false,
    };
    
    res.write(`event: notification\ndata: ${JSON.stringify(fullNotification)}\n\n`);
  });
}

// Get active connection count
export function getActiveConnectionCount(): number {
  return activeConnections.size;
}

// REST endpoints for notification management
router.get('/', async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  // Fetch from database (implement as needed)
  // const notifications = await prisma.notification.findMany({ where: { userId } });
  
  res.json({
    notifications: [],
    unreadCount: 0,
  });
});

router.post('/:id/read', async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  const { id: _id } = req.params;
  
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  // Update in database
  // await prisma.notification.update({ where: { id, userId }, data: { read: true } });
  
  res.json({ success: true });
});

router.post('/read-all', async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  // Update all in database
  // await prisma.notification.updateMany({ where: { userId }, data: { read: true } });
  
  res.json({ success: true });
});

router.delete('/:id', async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  const { id: _id } = req.params;
  
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  // Delete from database
  // await prisma.notification.delete({ where: { id, userId } });
  
  res.json({ success: true });
});

router.delete('/', async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  // Delete all from database
  // await prisma.notification.deleteMany({ where: { userId } });
  
  res.json({ success: true });
});

export default router;
