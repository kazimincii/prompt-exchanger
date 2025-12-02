/**
 * Token Service
 * 
 * Handles JWT token generation, validation, and device tracking.
 * 
 * @module services/token
 */

import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { Redis } from 'ioredis';
import { getJWTConfig } from '../config/jwt';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

// ============================================
// TYPES
// ============================================

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  type: 'access' | 'refresh';
}

export interface DeviceInfo {
  ipAddress: string;
  userAgent: string;
  deviceName?: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface RefreshTokenRecord {
  id: string;
  userId: string;
  token: string;
  ipAddress: string | null;
  userAgent: string | null;
  deviceName: string | null;
  lastUsedAt: Date;
  expiresAt: Date;
  createdAt: Date;
}

// ============================================
// TOKEN SERVICE
// ============================================

class TokenService {
  private redis: Redis | null = null;
  private blacklistPrefix = 'token:blacklist:';

  /**
   * Initialize Redis connection for token blacklist.
   */
  initRedis(client: Redis): void {
    this.redis = client;
    logger.info('Token service Redis initialized');
  }

  /**
   * Generates access and refresh token pair.
   */
  async generateTokenPair(
    userId: string,
    email: string,
    role: string,
    deviceInfo: DeviceInfo
  ): Promise<TokenPair> {
    const config = getJWTConfig();

    // Generate access token
    const accessPayload: TokenPayload = {
      userId,
      email,
      role,
      type: 'access'
    };

    const accessToken = jwt.sign(accessPayload, config.accessSecret, {
      expiresIn: this.parseExpiresIn(config.accessExpiresIn)
    });

    // Generate refresh token
    const refreshPayload: TokenPayload = {
      userId,
      email,
      role,
      type: 'refresh'
    };

    const refreshToken = jwt.sign(refreshPayload, config.refreshSecret, {
      expiresIn: this.parseExpiresIn(config.refreshExpiresIn)
    });

    // Store refresh token with device info
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await prisma.refreshToken.create({
      data: {
        userId,
        token: refreshToken,
        ipAddress: deviceInfo.ipAddress,
        userAgent: deviceInfo.userAgent,
        deviceName: deviceInfo.deviceName || this.parseDeviceName(deviceInfo.userAgent),
        expiresAt
      }
    });

    logger.info('Token pair generated', { userId, deviceName: deviceInfo.deviceName });

    return {
      accessToken,
      refreshToken,
      expiresIn: this.parseExpiresIn(config.accessExpiresIn)
    };
  }

  /**
   * Validates access token.
   */
  validateAccessToken(token: string): TokenPayload | null {
    try {
      const config = getJWTConfig();
      const payload = jwt.verify(token, config.accessSecret) as TokenPayload;
      
      if (payload.type !== 'access') {
        return null;
      }

      return payload;
    } catch (error) {
      return null;
    }
  }

  /**
   * Validates refresh token and checks device info.
   */
  async validateRefreshToken(
    token: string,
    deviceInfo: DeviceInfo
  ): Promise<{ valid: boolean; suspicious: boolean; payload?: TokenPayload }> {
    try {
      const config = getJWTConfig();
      const payload = jwt.verify(token, config.refreshSecret) as TokenPayload;

      if (payload.type !== 'refresh') {
        return { valid: false, suspicious: false };
      }

      // Check if token is blacklisted
      if (await this.isBlacklisted(token)) {
        logger.warn('Blacklisted refresh token used', { userId: payload.userId });
        return { valid: false, suspicious: true };
      }

      // Find token in database
      const storedToken = await prisma.refreshToken.findUnique({
        where: { token }
      });

      if (!storedToken) {
        return { valid: false, suspicious: false };
      }

      // Check expiration
      if (storedToken.expiresAt < new Date()) {
        await prisma.refreshToken.delete({ where: { id: storedToken.id } });
        return { valid: false, suspicious: false };
      }

      // Check for suspicious activity (IP/UA change)
      const suspicious = this.detectSuspiciousActivity(storedToken, deviceInfo);

      // Update last used
      await prisma.refreshToken.update({
        where: { id: storedToken.id },
        data: {
          lastUsedAt: new Date(),
          ipAddress: deviceInfo.ipAddress,
          userAgent: deviceInfo.userAgent
        }
      });

      return { valid: true, suspicious, payload };
    } catch (error) {
      return { valid: false, suspicious: false };
    }
  }

  /**
   * Refreshes token pair.
   */
  async refreshTokens(
    refreshToken: string,
    deviceInfo: DeviceInfo
  ): Promise<TokenPair | null> {
    const validation = await this.validateRefreshToken(refreshToken, deviceInfo);

    if (!validation.valid || !validation.payload) {
      return null;
    }

    // If suspicious, revoke all tokens and require re-login
    if (validation.suspicious) {
      await this.revokeAllUserTokens(validation.payload.userId);
      logger.warn('Suspicious refresh token use - all tokens revoked', {
        userId: validation.payload.userId
      });
      return null;
    }

    // Blacklist old refresh token
    await this.addToBlacklist(refreshToken);

    // Delete old token from database
    await prisma.refreshToken.deleteMany({
      where: { token: refreshToken }
    });

    // Generate new token pair
    return this.generateTokenPair(
      validation.payload.userId,
      validation.payload.email,
      validation.payload.role,
      deviceInfo
    );
  }


  /**
   * Adds token to blacklist.
   */
  async addToBlacklist(token: string): Promise<void> {
    if (!this.redis) {
      logger.warn('Redis not available for token blacklist');
      return;
    }

    try {
      const config = getJWTConfig();
      const ttl = this.parseExpiresIn(config.refreshExpiresIn);
      
      await this.redis.setex(
        `${this.blacklistPrefix}${token}`,
        ttl,
        '1'
      );
    } catch (error) {
      logger.error('Failed to blacklist token', { error });
    }
  }

  /**
   * Checks if token is blacklisted.
   */
  async isBlacklisted(token: string): Promise<boolean> {
    if (!this.redis) return false;

    try {
      const result = await this.redis.get(`${this.blacklistPrefix}${token}`);
      return result === '1';
    } catch (error) {
      logger.error('Failed to check token blacklist', { error });
      return false;
    }
  }

  /**
   * Revokes all tokens for a user (logout-all).
   */
  async revokeAllUserTokens(userId: string): Promise<number> {
    // Get all refresh tokens for user
    const tokens = await prisma.refreshToken.findMany({
      where: { userId },
      select: { token: true }
    });

    // Blacklist all tokens
    for (const { token } of tokens) {
      await this.addToBlacklist(token);
    }

    // Delete from database
    const result = await prisma.refreshToken.deleteMany({
      where: { userId }
    });

    logger.info('All user tokens revoked', { userId, count: result.count });

    return result.count;
  }

  /**
   * Revokes a specific refresh token.
   */
  async revokeToken(token: string): Promise<boolean> {
    await this.addToBlacklist(token);
    
    const result = await prisma.refreshToken.deleteMany({
      where: { token }
    });

    return result.count > 0;
  }

  /**
   * Gets all active sessions for a user.
   */
  async getUserSessions(userId: string): Promise<RefreshTokenRecord[]> {
    return prisma.refreshToken.findMany({
      where: {
        userId,
        expiresAt: { gt: new Date() }
      },
      orderBy: { lastUsedAt: 'desc' }
    });
  }

  /**
   * Detects suspicious activity based on IP/UA changes.
   */
  private detectSuspiciousActivity(
    storedToken: RefreshTokenRecord,
    currentDevice: DeviceInfo
  ): boolean {
    // No previous device info - not suspicious
    if (!storedToken.ipAddress && !storedToken.userAgent) {
      return false;
    }

    // Check for significant IP change (different /16 subnet)
    if (storedToken.ipAddress && currentDevice.ipAddress) {
      const storedParts = storedToken.ipAddress.split('.');
      const currentParts = currentDevice.ipAddress.split('.');
      
      // If first two octets differ significantly, flag as suspicious
      if (storedParts[0] !== currentParts[0] || storedParts[1] !== currentParts[1]) {
        logger.warn('Suspicious IP change detected', {
          storedIP: storedToken.ipAddress,
          currentIP: currentDevice.ipAddress
        });
        return true;
      }
    }

    // Check for significant UA change (different browser/OS)
    if (storedToken.userAgent && currentDevice.userAgent) {
      const storedBrowser = this.extractBrowser(storedToken.userAgent);
      const currentBrowser = this.extractBrowser(currentDevice.userAgent);
      
      if (storedBrowser !== currentBrowser) {
        logger.warn('Suspicious browser change detected', {
          storedBrowser,
          currentBrowser
        });
        return true;
      }
    }

    return false;
  }

  /**
   * Extracts browser name from user agent.
   */
  private extractBrowser(userAgent: string): string {
    if (userAgent.includes('Chrome')) return 'Chrome';
    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Safari')) return 'Safari';
    if (userAgent.includes('Edge')) return 'Edge';
    if (userAgent.includes('Opera')) return 'Opera';
    return 'Unknown';
  }

  /**
   * Parses device name from user agent.
   */
  private parseDeviceName(userAgent: string): string {
    const browser = this.extractBrowser(userAgent);
    
    let os = 'Unknown';
    if (userAgent.includes('Windows')) os = 'Windows';
    else if (userAgent.includes('Mac')) os = 'macOS';
    else if (userAgent.includes('Linux')) os = 'Linux';
    else if (userAgent.includes('Android')) os = 'Android';
    else if (userAgent.includes('iPhone') || userAgent.includes('iPad')) os = 'iOS';

    return `${browser} on ${os}`;
  }

  /**
   * Parses expiration string to seconds.
   */
  private parseExpiresIn(expiresIn: string): number {
    const match = expiresIn.match(/^(\d+)([smhd])$/);
    if (!match) return 900; // Default 15 minutes

    const value = parseInt(match[1]);
    const unit = match[2];

    switch (unit) {
      case 's': return value;
      case 'm': return value * 60;
      case 'h': return value * 3600;
      case 'd': return value * 86400;
      default: return 900;
    }
  }
}

// Export singleton
export const tokenService = new TokenService();
export default tokenService;
