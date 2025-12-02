import { PrismaClient } from '@prisma/client';
import { redisClient } from '../config/redis';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

/**
 * Session Service
 * 
 * Refresh token yönetimi + Device/UA/IP bilgisi kaydetme
 * Session hijack koruması için şüpheli değişimlerde revoke
 */

export interface SessionInfo {
  userId: string;
  refreshToken: string;
  deviceName: string;
  userAgent: string;
  ipAddress: string;
  createdAt: Date;
  lastUsedAt: Date;
  expiresAt: Date;
}

export interface CreateSessionData {
  userId: string;
  refreshToken: string;
  userAgent: string;
  ipAddress: string;
  deviceName?: string;
}

// Session Redis key prefix
const SESSION_PREFIX = 'session:';
const USER_SESSIONS_PREFIX = 'user_sessions:';
const SESSION_TTL = 7 * 24 * 60 * 60; // 7 days

export class SessionService {
  /**
   * Generate unique device name from UA
   */
  private generateDeviceName(userAgent: string): string {
    // Simple device name extraction from UA
    if (userAgent.includes('Mobile')) return 'Mobile Device';
    if (userAgent.includes('Chrome')) return 'Chrome Browser';
    if (userAgent.includes('Firefox')) return 'Firefox Browser';
    if (userAgent.includes('Safari')) return 'Safari Browser';
    return 'Unknown Device';
  }

  /**
   * Create new session with device info
   */
  async createSession(data: CreateSessionData): Promise<SessionInfo> {
    const { userId, refreshToken, userAgent, ipAddress, deviceName } = data;
    
    const finalDeviceName = deviceName || this.generateDeviceName(userAgent);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SESSION_TTL * 1000);

    const session: SessionInfo = {
      userId,
      refreshToken,
      deviceName: finalDeviceName,
      userAgent: userAgent.substring(0, 500), // Truncate long UAs
      ipAddress,
      createdAt: now,
      lastUsedAt: now,
      expiresAt,
    };

    // Store in Redis
    const sessionKey = `${SESSION_PREFIX}${refreshToken}`;
    await redisClient.setEx(sessionKey, SESSION_TTL, JSON.stringify(session));

    // Add to user's session list
    const userSessionsKey = `${USER_SESSIONS_PREFIX}${userId}`;
    await redisClient.sAdd(userSessionsKey, refreshToken);
    await redisClient.expire(userSessionsKey, SESSION_TTL);

    // Store in database for persistence
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId,
        deviceName: finalDeviceName,
        userAgent: session.userAgent,
        ipAddress,
        expiresAt,
      },
    });

    logger.info('Session created', {
      userId,
      deviceName: finalDeviceName,
      ipAddress,
    });

    return session;
  }

  /**
   * Get session by refresh token
   */
  async getSession(refreshToken: string): Promise<SessionInfo | null> {
    const sessionKey = `${SESSION_PREFIX}${refreshToken}`;
    const data = await redisClient.get(sessionKey);

    if (data) {
      return JSON.parse(data) as SessionInfo;
    }

    // Fallback to database
    const dbSession = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
    });

    if (!dbSession || dbSession.expiresAt < new Date()) {
      return null;
    }

    // Restore to Redis
    const session: SessionInfo = {
      userId: dbSession.userId,
      refreshToken: dbSession.token,
      deviceName: dbSession.deviceName || '',
      userAgent: dbSession.userAgent || '',
      ipAddress: dbSession.ipAddress || '',
      createdAt: dbSession.createdAt,
      lastUsedAt: dbSession.lastUsedAt || dbSession.createdAt,
      expiresAt: dbSession.expiresAt,
    };

    await redisClient.setEx(
      sessionKey,
      Math.floor((dbSession.expiresAt.getTime() - Date.now()) / 1000),
      JSON.stringify(session)
    );

    return session;
  }

  /**
   * Validate session and check for suspicious activity
   */
  async validateSession(
    refreshToken: string,
    currentUserAgent: string,
    currentIpAddress: string
  ): Promise<{ valid: boolean; reason?: string; session?: SessionInfo }> {
    const session = await this.getSession(refreshToken);

    if (!session) {
      return { valid: false, reason: 'Session not found or expired' };
    }

    // Check expiry
    if (new Date(session.expiresAt) < new Date()) {
      await this.revokeSession(refreshToken, 'expired');
      return { valid: false, reason: 'Session expired' };
    }

    // Check for suspicious activity
    const suspiciousReasons: string[] = [];

    // IP change detection (allow some variance for mobile networks)
    const originalIpPrefix = session.ipAddress.split('.').slice(0, 2).join('.');
    const currentIpPrefix = currentIpAddress.split('.').slice(0, 2).join('.');
    
    if (originalIpPrefix !== currentIpPrefix) {
      suspiciousReasons.push('IP address changed significantly');
    }

    // User agent change detection
    const normalizeUA = (ua: string) => ua.toLowerCase().replace(/[\d.]+/g, 'X');
    if (normalizeUA(session.userAgent) !== normalizeUA(currentUserAgent)) {
      suspiciousReasons.push('User agent changed');
    }

    // If both IP and UA changed, it's highly suspicious
    if (suspiciousReasons.length >= 2) {
      logger.warn('Suspicious session activity detected', {
        userId: session.userId,
        reasons: suspiciousReasons,
        originalIp: session.ipAddress,
        currentIp: currentIpAddress,
      });

      await this.revokeSession(refreshToken, 'suspicious_activity');

      // Log audit event
      await this.logSecurityEvent(session.userId, 'SESSION_HIJACK_ATTEMPT', {
        reasons: suspiciousReasons,
        originalIp: session.ipAddress,
        currentIp: currentIpAddress,
        originalUA: session.userAgent,
        currentUA: currentUserAgent,
      });

      return {
        valid: false,
        reason: 'Session revoked due to suspicious activity',
      };
    }

    // Update last used
    await this.updateSessionActivity(refreshToken, currentIpAddress);

    return { valid: true, session };
  }

  /**
   * Update session last used time
   */
  async updateSessionActivity(refreshToken: string, ipAddress?: string): Promise<void> {
    const session = await this.getSession(refreshToken);
    if (!session) return;

    session.lastUsedAt = new Date();
    if (ipAddress) {
      session.ipAddress = ipAddress;
    }

    const sessionKey = `${SESSION_PREFIX}${refreshToken}`;
    const ttl = Math.floor((new Date(session.expiresAt).getTime() - Date.now()) / 1000);
    
    if (ttl > 0) {
      await redisClient.setEx(sessionKey, ttl, JSON.stringify(session));
    }

    // Update database
    await prisma.refreshToken.update({
      where: { token: refreshToken },
      data: {
        lastUsedAt: session.lastUsedAt,
        ipAddress: session.ipAddress,
      },
    }).catch(() => {}); // Ignore if not found
  }

  /**
   * Revoke a specific session
   */
  async revokeSession(refreshToken: string, reason: string = 'logout'): Promise<void> {
    const session = await this.getSession(refreshToken);

    // Remove from Redis
    const sessionKey = `${SESSION_PREFIX}${refreshToken}`;
    await redisClient.del(sessionKey);

    if (session) {
      // Remove from user's session list
      const userSessionsKey = `${USER_SESSIONS_PREFIX}${session.userId}`;
      await redisClient.sRem(userSessionsKey, refreshToken);
    }

    // Delete from database instead of updating revokedAt
    await prisma.refreshToken.delete({
      where: { token: refreshToken },
    }).catch(() => {}); // Ignore if not found

    logger.info('Session revoked', { refreshToken: refreshToken.substring(0, 10), reason });
  }

  /**
   * Revoke all sessions for a user (logout all devices)
   */
  async revokeAllUserSessions(userId: string, reason: string = 'logout_all'): Promise<number> {
    const userSessionsKey = `${USER_SESSIONS_PREFIX}${userId}`;
    const tokens = await redisClient.sMembers(userSessionsKey);

    // Revoke each session
    for (const token of tokens) {
      await this.revokeSession(token, reason);
    }

    // Clear user sessions set
    await redisClient.del(userSessionsKey);

    // Delete all from database
    const result = await prisma.refreshToken.deleteMany({
      where: { userId },
    });

    logger.info('All user sessions revoked', { userId, count: tokens.length, reason });

    return result.count;
  }

  /**
   * Get all active sessions for a user
   */
  async getUserSessions(userId: string): Promise<SessionInfo[]> {
    const sessions: SessionInfo[] = [];

    // Get from database (more reliable)
    const dbSessions = await prisma.refreshToken.findMany({
      where: {
        userId,
        expiresAt: { gt: new Date() },
      },
      orderBy: { lastUsedAt: 'desc' },
    });

    for (const dbSession of dbSessions) {
      sessions.push({
        userId: dbSession.userId,
        refreshToken: dbSession.token.substring(0, 10) + '...', // Masked
        deviceName: dbSession.deviceName || '',
        userAgent: dbSession.userAgent || '',
        ipAddress: dbSession.ipAddress || '',
        createdAt: dbSession.createdAt,
        lastUsedAt: dbSession.lastUsedAt || dbSession.createdAt,
        expiresAt: dbSession.expiresAt,
      });
    }

    return sessions;
  }

  /**
   * Clean up expired sessions
   */
  async cleanupExpiredSessions(): Promise<number> {
    const result = await prisma.refreshToken.deleteMany({
      where: {
        expiresAt: { lt: new Date() },
      },
    });

    logger.info('Cleaned up expired sessions', { count: result.count });

    return result.count;
  }

  /**
   * Log security event
   */
  private async logSecurityEvent(
    userId: string,
    action: string,
    metadata: Record<string, unknown>
  ): Promise<void> {
    try {
      await prisma.auditLog.create({
        data: {
          userId,
          action: action as any, // Cast to AuditAction enum
          details: metadata as object,
          ipAddress: (metadata.currentIp as string) || '',
          userAgent: (metadata.currentUA as string) || '',
        },
      });
    } catch (error) {
      logger.error('Failed to log security event', { error, userId, action });
    }
  }
}

export const sessionService = new SessionService();
