import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { redis } from '../config/redis';
import { logger } from '../utils/logger';
import { z } from 'zod';
import crypto from 'crypto';

// Validation schemas
const createApiKeySchema = z.object({
  name: z.string().min(1).max(100),
  permissions: z.array(z.string()).default([]),
  expiresInDays: z.number().int().min(1).max(365).optional(),
});

const updateApiKeySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  permissions: z.array(z.string()).optional(),
  expiresInDays: z.number().int().min(1).max(365).optional(),
});

export class ApiKeysController {
  /**
   * Generate a secure API key
   */
  private generateSecureKey(): string {
    const randomBytes = crypto.randomBytes(32);
    const key = randomBytes.toString('base64url');
    return `flux_pk_${key}`;
  }

  /**
   * Hash API key for storage
   */
  private hashKey(key: string): string {
    return crypto.createHash('sha256').update(key).digest('hex');
  }

  /**
   * Create new API key
   * POST /api/keys
   */
  async createApiKey(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const validated = createApiKeySchema.parse(req.body);

      // Check if user has reached maximum API keys (limit to 10)
      const existingCount = await prisma.apiKey.count({
        where: { userId },
      });

      if (existingCount >= 10) {
        return res.status(400).json({
          error: 'API key limit reached',
          message: 'Maximum 10 API keys allowed per user. Please delete unused keys.'
        });
      }

      // Generate API key
      const plainKey = this.generateSecureKey();
      const hashedKey = this.hashKey(plainKey);

      // Calculate expiration date
      const expiresAt = validated.expiresInDays
        ? new Date(Date.now() + validated.expiresInDays * 24 * 60 * 60 * 1000)
        : null;

      // Create API key record
      const apiKey = await prisma.apiKey.create({
        data: {
          user: { connect: { id: userId } },
          name: validated.name,
          key: hashedKey,
          secret: hashedKey,
          scopes: validated.permissions,
          permissions: validated.permissions,
          expiresAt,
        },
        select: {
          id: true,
          name: true,
          permissions: true,
          expiresAt: true,
          createdAt: true,
          lastUsedAt: true,
        },
      });

      logger.info(`API key created: ${apiKey.id} for user ${userId}`);

      // Return the plain key ONLY once (cannot be retrieved again)
      res.status(201).json({
        ...apiKey,
        key: plainKey, // Only time the plain key is shown
        warning: 'Save this key securely. It will not be shown again.',
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Validation failed', details: error.errors });
      }
      logger.error('Failed to create API key', error);
      res.status(500).json({ error: 'Failed to create API key' });
    }
  }

  /**
   * List user's API keys
   * GET /api/keys
   */
  async listApiKeys(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;

      const apiKeys = await prisma.apiKey.findMany({
        where: { userId },
        select: {
          id: true,
          name: true,
          permissions: true,
          lastUsedAt: true,
          expiresAt: true,
          createdAt: true,
          // Never return the actual key
        },
        orderBy: { createdAt: 'desc' },
      });

      // Add expiration status
      const keysWithStatus = apiKeys.map((key) => ({
        ...key,
        isExpired: key.expiresAt ? new Date(key.expiresAt) < new Date() : false,
        daysUntilExpiry: key.expiresAt
          ? Math.ceil((new Date(key.expiresAt).getTime() - Date.now()) / (24 * 60 * 60 * 1000))
          : null,
      }));

      res.json({
        data: keysWithStatus,
        total: keysWithStatus.length,
      });
    } catch (error) {
      logger.error('Failed to list API keys', error);
      res.status(500).json({ error: 'Failed to fetch API keys' });
    }
  }

  /**
   * Get API key details by ID
   * GET /api/keys/:id
   */
  async getApiKeyById(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const { id } = req.params;

      const apiKey = await prisma.apiKey.findFirst({
        where: {
          id,
          userId,
        },
        select: {
          id: true,
          name: true,
          permissions: true,
          lastUsedAt: true,
          expiresAt: true,
          createdAt: true,
        },
      });

      if (!apiKey) {
        return res.status(404).json({ error: 'API key not found' });
      }

      const isExpired = apiKey.expiresAt ? new Date(apiKey.expiresAt) < new Date() : false;
      const daysUntilExpiry = apiKey.expiresAt
        ? Math.ceil((new Date(apiKey.expiresAt).getTime() - Date.now()) / (24 * 60 * 60 * 1000))
        : null;

      res.json({
        ...apiKey,
        isExpired,
        daysUntilExpiry,
      });
    } catch (error) {
      logger.error('Failed to get API key', error);
      res.status(500).json({ error: 'Failed to fetch API key' });
    }
  }

  /**
   * Update API key (name, permissions, expiry)
   * PATCH /api/keys/:id
   */
  async updateApiKey(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const { id } = req.params;
      const validated = updateApiKeySchema.parse(req.body);

      // Check ownership
      const existing = await prisma.apiKey.findFirst({
        where: { id, userId },
      });

      if (!existing) {
        return res.status(404).json({ error: 'API key not found' });
      }

      // Build update data
      const updateData: any = {};

      if (validated.name) {
        updateData.name = validated.name;
      }

      if (validated.permissions) {
        updateData.permissions = validated.permissions;
        updateData.scopes = validated.permissions;
      }

      if (validated.expiresInDays) {
        updateData.expiresAt = new Date(
          Date.now() + validated.expiresInDays * 24 * 60 * 60 * 1000
        );
      }

      const apiKey = await prisma.apiKey.update({
        where: { id },
        data: updateData,
        select: {
          id: true,
          name: true,
          permissions: true,
          lastUsedAt: true,
          expiresAt: true,
          createdAt: true,
        },
      });

      logger.info(`API key updated: ${id} by user ${userId}`);
      res.json(apiKey);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Validation failed', details: error.errors });
      }
      logger.error('Failed to update API key', error);
      res.status(500).json({ error: 'Failed to update API key' });
    }
  }

  /**
   * Revoke (delete) API key
   * DELETE /api/keys/:id
   */
  async revokeApiKey(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const { id } = req.params;

      // Check ownership
      const existing = await prisma.apiKey.findFirst({
        where: { id, userId },
      });

      if (!existing) {
        return res.status(404).json({ error: 'API key not found' });
      }

      await prisma.apiKey.delete({
        where: { id },
      });

      logger.info(`API key revoked: ${id} by user ${userId}`);
      res.json({
        success: true,
        message: 'API key revoked successfully'
      });
    } catch (error) {
      logger.error('Failed to revoke API key', error);
      res.status(500).json({ error: 'Failed to revoke API key' });
    }
  }

  /**
   * Rotate API key (revoke old, create new with same settings)
   * POST /api/keys/:id/rotate
   */
  async rotateApiKey(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const { id } = req.params;

      // Get existing key
      const existing = await prisma.apiKey.findFirst({
        where: { id, userId },
      });

      if (!existing) {
        return res.status(404).json({ error: 'API key not found' });
      }

      // Generate new key
      const plainKey = this.generateSecureKey();
      const hashedKey = this.hashKey(plainKey);

      // Update in transaction (revoke old, create new)
      const newApiKey = await prisma.$transaction(async (tx) => {
        // Delete old key
        await tx.apiKey.delete({
          where: { id },
        });

        // Create new key with same settings
        return tx.apiKey.create({
          data: {
            user: { connect: { id: userId } },
            name: existing.name,
            key: hashedKey,
            secret: hashedKey,
            permissions: existing.permissions as string[],
            scopes: existing.permissions as string[],
            expiresAt: existing.expiresAt,
          },
          select: {
            id: true,
            name: true,
            permissions: true,
            expiresAt: true,
            createdAt: true,
            lastUsedAt: true,
          },
        });
      });

      logger.info(`API key rotated: ${id} -> ${newApiKey.id} by user ${userId}`);

      // Return the new plain key ONLY once
      res.json({
        ...newApiKey,
        key: plainKey,
        warning: 'Save this new key securely. The old key has been revoked.',
      });
    } catch (error) {
      logger.error('Failed to rotate API key', error);
      res.status(500).json({ error: 'Failed to rotate API key' });
    }
  }

  /**
   * Validate API key (internal use by auth middleware)
   * This method is used by authentication middleware to validate incoming API keys
   */
  async validateApiKey(key: string): Promise<{ userId: string; permissions: any } | null> {
    try {
      const hashedKey = this.hashKey(key);

      const apiKey = await prisma.apiKey.findFirst({
        where: { 
          secret: hashedKey,
          isActive: true,
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              isEmailVerified: true,
              role: true,
            },
          },
        },
      });

      // Check if key exists
      if (!apiKey) {
        return null;
      }

      // Check if user email is verified
      if (!apiKey.user.isEmailVerified) {
        logger.warn('API key used by unverified user', { userId: apiKey.userId });
        return null;
      }

      // Check if key is expired
      if (apiKey.expiresAt && new Date(apiKey.expiresAt) < new Date()) {
        return null;
      }

      // Update last used timestamp (fire and forget)
      prisma.apiKey
        .update({
          where: { id: apiKey.id },
          data: { lastUsedAt: new Date() },
        })
        .catch((err) => logger.error('Failed to update API key lastUsedAt', err));

      return {
        userId: apiKey.userId,
        permissions: apiKey.permissions,
      };
    } catch (error) {
      logger.error('Failed to validate API key', error);
      return null;
    }
  }

  /**
   * Get API key usage stats
   * GET /api/keys/:id/stats
   */
  async getApiKeyStats(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const { id } = req.params;

      // Check ownership
      const apiKey = await prisma.apiKey.findFirst({
        where: { id, userId },
      });

      if (!apiKey) {
        return res.status(404).json({ error: 'API key not found' });
      }

      // Get usage stats from Redis (set by apiKey.middleware.ts)
      const today = new Date().toISOString().split('T')[0];
      const analyticsKey = `api_usage:${id}:${today}`;
      
      let todayStats = {
        totalRequests: 0,
        successfulRequests: 0,
        failedRequests: 0,
        avgResponseTime: 0,
      };

      try {
        const redisStats = await redis.hGetAll(analyticsKey);
        if (redisStats && Object.keys(redisStats).length > 0) {
          const totalRequests = parseInt(redisStats.total_requests || '0');
          const totalResponseTime = parseFloat(redisStats.total_response_time || '0');
          const status2xx = parseInt(redisStats.status_200 || '0') + parseInt(redisStats.status_201 || '0');
          const status4xx = parseInt(redisStats.status_400 || '0') + parseInt(redisStats.status_401 || '0') + parseInt(redisStats.status_403 || '0') + parseInt(redisStats.status_404 || '0');
          const status5xx = parseInt(redisStats.status_500 || '0');

          todayStats = {
            totalRequests,
            successfulRequests: status2xx,
            failedRequests: status4xx + status5xx,
            avgResponseTime: totalRequests > 0 ? Math.round(totalResponseTime / totalRequests) : 0,
          };
        }
      } catch (redisError) {
        logger.warn('Failed to get Redis stats for API key', { id, error: redisError });
      }

      // Get audit log stats for historical data
      const totalAuditRequests = await prisma.auditLog.count({
        where: {
          userId,
          action: 'API_KEY_ACCESS',
          details: {
            path: ['keyId'],
            equals: id,
          },
        },
      });

      const stats = {
        keyId: id,
        keyName: apiKey.name,
        today: todayStats,
        allTime: {
          totalRequests: totalAuditRequests,
        },
        lastUsedAt: apiKey.lastUsedAt,
        createdAt: apiKey.createdAt,
        daysActive: Math.ceil(
          (Date.now() - new Date(apiKey.createdAt).getTime()) / (24 * 60 * 60 * 1000)
        ),
        isExpired: apiKey.expiresAt ? new Date(apiKey.expiresAt) < new Date() : false,
        expiresAt: apiKey.expiresAt,
      };

      res.json({ success: true, data: stats });
    } catch (error) {
      logger.error('Failed to get API key stats', error);
      res.status(500).json({ error: 'Failed to fetch API key stats' });
    }
  }
}

export const apiKeysController = new ApiKeysController();
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
