/**
 * ===================================
 * WEBSOCKET SECURITY MIDDLEWARE
 * ===================================
 * JWT authentication for WebSocket connections
 */

import { Server, Socket } from 'socket.io';
import { verifyAccessToken } from '../lib/jwt';
import { logger } from '../utils/logger';

export interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
}

interface WebSocketAuthOptions {
  rateLimitEnabled?: boolean;
  maxConnectionsPerUser?: number;
  allowedRoles?: string[];
}

const connectionCounts = new Map<string, number>();

/**
 * WebSocket authentication middleware
 */
export function wsAuthMiddleware(socket: AuthenticatedSocket, next: (err?: Error) => void) {
  try {
    // Get token from handshake auth or query
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.query?.token ||
      socket.handshake.headers?.authorization?.split(' ')[1];

    if (!token) {
      logger.warn('WebSocket connection rejected: No token provided', {
        socketId: socket.id,
        ip: socket.handshake.address,
      });
      return next(new Error('Authentication required'));
    }

    // Verify token
    const payload = verifyAccessToken(token as string);

    // Attach user info to socket
    socket.userId = payload.userId;
    socket.userRole = payload.role;

    logger.info('WebSocket authenticated', {
      socketId: socket.id,
      userId: payload.userId,
      role: payload.role,
    });

    next();
  } catch (error) {
    logger.warn('WebSocket authentication failed', {
      socketId: socket.id,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    next(new Error('Invalid token'));
  }
}

/**
 * Factory for enhanced WebSocket auth middleware with role and connection limits
 */
export function createWebSocketAuthMiddleware(options: WebSocketAuthOptions = {}) {
  const {
    rateLimitEnabled = false,
    maxConnectionsPerUser = 5,
    allowedRoles,
  } = options;

  return (socket: AuthenticatedSocket, next: (err?: Error) => void) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.query?.token ||
        socket.handshake.headers?.authorization?.split(' ')[1];

      if (!token) {
        logger.warn('WebSocket connection rejected: No token provided', {
          socketId: socket.id,
          ip: socket.handshake.address,
        });
        return next(new Error('Authentication required'));
      }

      const payload = verifyAccessToken(token as string);
      socket.userId = payload.userId;
      socket.userRole = payload.role;

      if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(payload.role)) {
        logger.warn('WebSocket connection rejected: insufficient role', {
          socketId: socket.id,
          userId: payload.userId,
          role: payload.role,
          allowedRoles,
        });
        return next(new Error('Insufficient permissions'));
      }

      if (rateLimitEnabled && socket.userId) {
        const current = connectionCounts.get(socket.userId) ?? 0;
        if (current >= maxConnectionsPerUser) {
          logger.warn('WebSocket connection rejected: too many active connections', {
            socketId: socket.id,
            userId: socket.userId,
            limit: maxConnectionsPerUser,
          });
          return next(new Error('Too many active connections'));
        }

        connectionCounts.set(socket.userId, current + 1);

        socket.once('disconnect', () => {
          const remaining = connectionCounts.get(socket.userId!);
          if (!remaining) return;
          if (remaining <= 1) {
            connectionCounts.delete(socket.userId!);
          } else {
            connectionCounts.set(socket.userId!, remaining - 1);
          }
        });
      }

      logger.info('WebSocket authenticated', {
        socketId: socket.id,
        userId: payload.userId,
        role: payload.role,
      });

      next();
    } catch (error) {
      logger.warn('WebSocket authentication failed', {
        socketId: socket.id,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      next(new Error('Invalid token'));
    }
  };
}

/**
 * Rate limiting for WebSocket events
 */
const eventRateLimits = new Map<string, { count: number; resetAt: number }>();

export function wsRateLimitMiddleware(
  socket: AuthenticatedSocket,
  eventName: string,
  maxEvents = 100,
  windowMs = 60000
): boolean {
  const key = `${socket.userId}:${eventName}`;
  const now = Date.now();
  const limit = eventRateLimits.get(key);

  if (!limit || now > limit.resetAt) {
    // Reset rate limit
    eventRateLimits.set(key, {
      count: 1,
      resetAt: now + windowMs,
    });
    return true;
  }

  if (limit.count >= maxEvents) {
    logger.warn('WebSocket rate limit exceeded', {
      socketId: socket.id,
      userId: socket.userId,
      eventName,
    });
    return false;
  }

  limit.count++;
  return true;
}

/**
 * Role-based access control for WebSocket namespaces
 */
export function wsRequireRole(...roles: string[]) {
  return (socket: AuthenticatedSocket, next: (err?: Error) => void) => {
    if (!socket.userRole) {
      return next(new Error('Authentication required'));
    }

    if (!roles.includes(socket.userRole)) {
      logger.warn('WebSocket access denied', {
        socketId: socket.id,
        userId: socket.userId,
        requiredRoles: roles,
        userRole: socket.userRole,
      });
      return next(new Error('Insufficient permissions'));
    }

    next();
  };
}

/**
 * Setup WebSocket security
 */
export function setupWebSocketSecurity(io: Server) {
  // Global authentication
  io.use(wsAuthMiddleware);

  // Connection handler
  io.on('connection', (socket: AuthenticatedSocket) => {
    logger.info('WebSocket client connected', {
      socketId: socket.id,
      userId: socket.userId,
    });

    // Disconnect handler
    socket.on('disconnect', (reason) => {
      logger.info('WebSocket client disconnected', {
        socketId: socket.id,
        userId: socket.userId,
        reason,
      });

      // Cleanup rate limits
      const keysToDelete: string[] = [];
      eventRateLimits.forEach((_, key) => {
        if (key.startsWith(`${socket.userId}:`)) {
          keysToDelete.push(key);
        }
      });
      keysToDelete.forEach((key) => eventRateLimits.delete(key));
    });

    // Error handler
    socket.on('error', (error) => {
      logger.error('WebSocket error', {
        socketId: socket.id,
        userId: socket.userId,
        error: error.message,
      });
    });
  });

  // Admin namespace with role check
  const adminNamespace = io.of('/admin');
  adminNamespace.use(wsRequireRole('ADMIN'));

  logger.info('WebSocket security configured');
}
