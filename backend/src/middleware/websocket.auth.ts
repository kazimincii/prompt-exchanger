import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface AuthenticatedSocket extends Socket {
  userId?: string;
  user?: any;
}

export const configureWebSocketAuth = (io: Server) => {
  // Authentication middleware
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');

      if (!token) {
        return next(new Error('Authentication required'));
      }

      // Verify JWT token
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };

      // Get user from database
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: { id: true, email: true, role: true },
      });

      if (!user) {
        return next(new Error('User not found'));
      }

      // Attach user to socket
      socket.userId = user.id;
      socket.user = user;

      logger.info('WebSocket authenticated', { userId: user.id, socketId: socket.id });

      next();
    } catch (error: any) {
      logger.error('WebSocket auth failed', { error: error.message });
      next(new Error('Authentication failed'));
    }
  });

  // Rate limiting per user
  const userConnectionCount = new Map<string, number>();
  const MAX_CONNECTIONS_PER_USER = 5;

  io.use((socket: AuthenticatedSocket, next) => {
    const userId = socket.userId!;
    const currentCount = userConnectionCount.get(userId) || 0;

    if (currentCount >= MAX_CONNECTIONS_PER_USER) {
      return next(new Error('Maximum connections exceeded'));
    }

    userConnectionCount.set(userId, currentCount + 1);

    socket.on('disconnect', () => {
      const count = userConnectionCount.get(userId) || 0;
      if (count > 0) {
        userConnectionCount.set(userId, count - 1);
      }
    });

    next();
  });

  // Connection handler
  io.on('connection', (socket: AuthenticatedSocket) => {
    logger.info('WebSocket connection established', {
      userId: socket.userId,
      socketId: socket.id,
    });

    // Join user-specific room
    socket.join(`user:${socket.userId}`);

    // Handle disconnect
    socket.on('disconnect', (reason) => {
      logger.info('WebSocket disconnected', {
        userId: socket.userId,
        socketId: socket.id,
        reason,
      });
    });

    // Error handler
    socket.on('error', (error) => {
      logger.error('WebSocket error', {
        userId: socket.userId,
        socketId: socket.id,
        error: error.message,
      });
    });
  });

  return io;
};

// Rate limiter for events
export const createEventRateLimiter = (maxEvents: number = 100, windowMs: number = 60000) => {
  const eventCounts = new Map<string, { count: number; resetTime: number }>();

  return (socket: AuthenticatedSocket, eventName: string): boolean => {
    const userId = socket.userId!;
    const now = Date.now();
    const userKey = `${userId}:${eventName}`;

    let record = eventCounts.get(userKey);

    if (!record || now > record.resetTime) {
      record = { count: 0, resetTime: now + windowMs };
      eventCounts.set(userKey, record);
    }

    if (record.count >= maxEvents) {
      logger.warn('WebSocket event rate limit exceeded', {
        userId,
        eventName,
        count: record.count,
      });
      return false;
    }

    record.count++;
    return true;
  };
};
