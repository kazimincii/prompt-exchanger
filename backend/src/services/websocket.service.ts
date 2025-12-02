import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { logger } from '../utils/logger';
import { createWebSocketAuthMiddleware } from '../middleware/ws-auth.middleware';

// ============================================
// WEBSOCKET SERVICE
// ============================================

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userEmail?: string;
}

export class WebSocketService {
  private io: SocketIOServer | null = null;
  private userSockets: Map<string, Set<string>> = new Map(); // userId -> Set of socketIds

  /**
   * Initialize WebSocket server
   */
  initialize(httpServer: HTTPServer): void {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: process.env.FRONTEND_URL?.split(',') || ['http://localhost:5173'],
        credentials: true,
      },
      transports: ['websocket', 'polling'],
    });

    this.setupMiddleware();
    this.setupEventHandlers();

    logger.info('WebSocket server initialized');
  }

  /**
   * Setup authentication middleware
   */
  private setupMiddleware(): void {
    if (!this.io) return;

    // Use static imported WebSocket auth middleware
    this.io.use(createWebSocketAuthMiddleware({
      rateLimitEnabled: true,
      maxConnectionsPerUser: 5,
      allowedRoles: ['USER', 'PREMIUM', 'ADMIN'],
    }));
  }

  /**
   * Setup event handlers
   */
  private setupEventHandlers(): void {
    if (!this.io) return;

    this.io.on('connection', (socket: AuthenticatedSocket) => {
      const userId = socket.userId!;

      logger.info('Client connected', { userId, socketId: socket.id });

      // Track user socket
      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, new Set());
      }
      this.userSockets.get(userId)!.add(socket.id);

      // Join user-specific room
      socket.join(`user:${userId}`);

      // Handle disconnection
      socket.on('disconnect', () => {
        logger.info('Client disconnected', { userId, socketId: socket.id });

        const userSocketSet = this.userSockets.get(userId);
        if (userSocketSet) {
          userSocketSet.delete(socket.id);
          if (userSocketSet.size === 0) {
            this.userSockets.delete(userId);
          }
        }
      });

      // Handle custom events
      socket.on('subscribe:job', (jobId: string) => {
        socket.join(`job:${jobId}`);
        logger.info('Subscribed to job updates', { userId, jobId });
      });

      socket.on('unsubscribe:job', (jobId: string) => {
        socket.leave(`job:${jobId}`);
        logger.info('Unsubscribed from job updates', { userId, jobId });
      });

      // Send welcome message
      socket.emit('connected', {
        message: 'Connected to FLUX AI PRO',
        userId,
        socketId: socket.id,
      });
    });
  }

  /**
   * Send job update to user
   */
  sendJobUpdate(userId: string, jobId: string, data: any): void {
    if (!this.io) return;

    this.io.to(`user:${userId}`).emit('job:update', {
      jobId,
      ...data,
    });

    this.io.to(`job:${jobId}`).emit('job:update', {
      jobId,
      ...data,
    });

    logger.debug('Sent job update', { userId, jobId, status: data.status });
  }

  /**
   * Send notification to user
   */
  sendNotification(userId: string, notification: any): void {
    if (!this.io) return;

    this.io.to(`user:${userId}`).emit('notification', notification);

    logger.debug('Sent notification', { userId, type: notification.type });
  }

  /**
   * Broadcast message to all connected clients
   */
  broadcast(event: string, data: any): void {
    if (!this.io) return;

    this.io.emit(event, data);

    logger.debug('Broadcast message', { event, dataKeys: Object.keys(data) });
  }

  /**
   * Send message to specific room
   */
  sendToRoom(room: string, event: string, data: any): void {
    if (!this.io) return;

    this.io.to(room).emit(event, data);

    logger.debug('Sent to room', { room, event });
  }

  /**
   * Get connected users count
   */
  getConnectedUsersCount(): number {
    return this.userSockets.size;
  }

  /**
   * Get user's socket count
   */
  getUserSocketCount(userId: string): number {
    return this.userSockets.get(userId)?.size || 0;
  }

  /**
   * Check if user is connected
   */
  isUserConnected(userId: string): boolean {
    return this.userSockets.has(userId);
  }

  /**
   * Disconnect user sockets
   */
  disconnectUser(userId: string): void {
    if (!this.io) return;

    const socketIds = this.userSockets.get(userId);
    if (socketIds) {
      socketIds.forEach((socketId) => {
        const socket = this.io!.sockets.sockets.get(socketId);
        socket?.disconnect(true);
      });
      this.userSockets.delete(userId);

      logger.info('Disconnected user sockets', { userId, count: socketIds.size });
    }
  }

  /**
   * Get server stats
   */
  getStats() {
    if (!this.io) {
      return {
        initialized: false,
        connectedUsers: 0,
        totalSockets: 0,
      };
    }

    return {
      initialized: true,
      connectedUsers: this.userSockets.size,
      totalSockets: this.io.sockets.sockets.size,
      rooms: Array.from(this.io.sockets.adapter.rooms.keys()),
    };
  }
}

export const websocketService = new WebSocketService();
