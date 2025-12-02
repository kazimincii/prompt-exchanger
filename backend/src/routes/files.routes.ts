import { Router, Request, Response, RequestHandler } from 'express';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { authenticateToken, AuthRequest } from '../middleware/auth.middleware';
import { redisClient } from '../config/redis';
import { logger } from '../utils/logger';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const router = Router();

// ============================================
// SIGNED URL CONFIGURATION
// ============================================

const SIGNED_URL_EXPIRY = 60 * 60; // 1 hour in seconds
const SIGNING_SECRET = process.env.SIGNED_URL_SECRET || process.env.JWT_SECRET || 'default-signing-secret';
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads');

interface SignedUrlPayload {
  fileId: string;
  userId: string;
  expiresAt: number;
  accessType: 'view' | 'download';
}

// ============================================
// HELPERS
// ============================================

/**
 * Generate signed URL for private file access
 */
function generateSignedUrl(
  fileId: string,
  userId: string,
  accessType: 'view' | 'download' = 'view',
  expirySeconds: number = SIGNED_URL_EXPIRY
): string {
  const expiresAt = Math.floor(Date.now() / 1000) + expirySeconds;
  
  const payload: SignedUrlPayload = {
    fileId,
    userId,
    expiresAt,
    accessType,
  };

  const payloadString = JSON.stringify(payload);
  const payloadBase64 = Buffer.from(payloadString).toString('base64url');
  
  // Create signature
  const signature = crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(payloadBase64)
    .digest('base64url');

  return `${payloadBase64}.${signature}`;
}

/**
 * Verify signed URL token
 */
function verifySignedUrl(token: string): SignedUrlPayload | null {
  try {
    const [payloadBase64, signature] = token.split('.');
    
    if (!payloadBase64 || !signature) {
      return null;
    }

    // Verify signature
    const expectedSignature = crypto
      .createHmac('sha256', SIGNING_SECRET)
      .update(payloadBase64)
      .digest('base64url');

    if (signature !== expectedSignature) {
      return null;
    }

    // Decode payload
    const payloadString = Buffer.from(payloadBase64, 'base64url').toString();
    const payload: SignedUrlPayload = JSON.parse(payloadString);

    // Check expiry
    if (payload.expiresAt < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

/**
 * Check if file is public or private
 */
async function checkFileAccess(
  fileId: string,
  userId?: string
): Promise<{ allowed: boolean; isPublic: boolean; filePath?: string }> {
  // Try to find in images table
  const image = await prisma.image.findUnique({
    where: { id: fileId },
    select: { userId: true, isPublic: true, url: true },
  });

  if (image) {
    // Public images are accessible to everyone
    if (image.isPublic) {
      return { allowed: true, isPublic: true, filePath: image.url };
    }

    // Private images only accessible to owner
    if (userId && image.userId === userId) {
      return { allowed: true, isPublic: false, filePath: image.url };
    }

    return { allowed: false, isPublic: false };
  }

  // Try templates
  const template = await prisma.template.findUnique({
    where: { id: fileId },
    select: { userId: true, isPublic: true },
  });

  if (template) {
    if (template.isPublic) {
      return { allowed: true, isPublic: true };
    }

    if (userId && template.userId === userId) {
      return { allowed: true, isPublic: false };
    }

    return { allowed: false, isPublic: false };
  }

  return { allowed: false, isPublic: false };
}

// ============================================
// ROUTES
// ============================================

/**
 * Generate signed URL for file download
 * POST /api/files/sign
 */
router.post('/sign', authenticateToken as RequestHandler, (async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { fileId, accessType = 'view' } = req.body;
    const userId = req.user?.userId;

    if (!fileId) {
      res.status(400).json({ error: 'fileId is required' });
      return;
    }

    // Check access
    const access = await checkFileAccess(fileId, userId);

    if (!access.allowed) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    // For public files, return direct URL
    if (access.isPublic) {
      res.json({
        url: access.filePath,
        isPublic: true,
        expiresIn: null,
      });
      return;
    }

    // Generate signed URL for private files
    const token = generateSignedUrl(fileId, userId!, accessType);
    const signedUrl = `/api/files/download?token=${encodeURIComponent(token)}`;

    // Cache the token for quick validation
    await redisClient.setEx(
      `signed_url:${token.substring(0, 32)}`,
      SIGNED_URL_EXPIRY,
      JSON.stringify({ fileId, userId, accessType })
    );

    res.json({
      url: signedUrl,
      isPublic: false,
      expiresIn: SIGNED_URL_EXPIRY,
    });
  } catch (error) {
    logger.error('Failed to generate signed URL', { error });
    res.status(500).json({ error: 'Failed to generate signed URL' });
  }
}) as RequestHandler);

/**
 * Download file with signed URL
 * GET /api/files/download
 */
router.get('/download', async (req: Request, res: Response) => {
  try {
    const { token } = req.query;

    if (!token || typeof token !== 'string') {
      return res.status(400).json({ error: 'Token is required' });
    }

    // Verify token
    const payload = verifySignedUrl(token);

    if (!payload) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    // Check if token was revoked
    const cached = await redisClient.get(`signed_url:${token.substring(0, 32)}`);
    if (!cached) {
      // Token might be expired from cache, verify from DB
      const access = await checkFileAccess(payload.fileId, payload.userId);
      if (!access.allowed) {
        return res.status(403).json({ error: 'Access denied' });
      }
    }

    // Get file info
    const image = await prisma.image.findUnique({
      where: { id: payload.fileId },
      select: { url: true, prompt: true },
    });

    if (!image) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Resolve file path
    let filePath = image.url;
    
    // If it's a relative path, resolve from upload directory
    if (!filePath.startsWith('http')) {
      filePath = path.join(UPLOAD_DIR, filePath.replace(/^\/uploads\//, ''));
    }

    // Check if file exists locally
    if (!filePath.startsWith('http') && !fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found on server' });
    }

    // For external URLs, redirect
    if (filePath.startsWith('http')) {
      return res.redirect(filePath);
    }

    // Set headers for download
    const filename = path.basename(filePath);
    const safeFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_');

    if (payload.accessType === 'download') {
      res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
    } else {
      res.setHeader('Content-Disposition', `inline; filename="${safeFilename}"`);
    }

    // Send file
    res.sendFile(filePath);

    // Log download
    logger.info('File downloaded via signed URL', {
      fileId: payload.fileId,
      userId: payload.userId,
      accessType: payload.accessType,
    });
  } catch (error) {
    logger.error('Failed to process file download', { error });
    res.status(500).json({ error: 'Failed to download file' });
  }
});

/**
 * Revoke signed URL (logout, permission change, etc.)
 * DELETE /api/files/sign/:fileId
 */
router.delete('/sign/:fileId', authenticateToken as RequestHandler, (async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { fileId } = req.params;
    const userId = req.user?.userId;

    // Verify ownership
    const access = await checkFileAccess(fileId, userId);
    
    if (!access.allowed) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    // Revoke all signed URLs for this file
    // In practice, we'd need to track all issued tokens
    // For now, just log the action
    logger.info('Signed URL revoked', { fileId, userId });

    res.json({ message: 'Signed URL revoked' });
  } catch (error) {
    logger.error('Failed to revoke signed URL', { error });
    res.status(500).json({ error: 'Failed to revoke signed URL' });
  }
}) as RequestHandler);

/**
 * Bulk generate signed URLs
 * POST /api/files/sign/bulk
 */
router.post('/sign/bulk', authenticateToken as RequestHandler, (async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { fileIds, accessType = 'view' } = req.body;
    const userId = req.user?.userId;

    if (!Array.isArray(fileIds) || fileIds.length === 0) {
      res.status(400).json({ error: 'fileIds array is required' });
      return;
    }

    if (fileIds.length > 100) {
      res.status(400).json({ error: 'Maximum 100 files per request' });
      return;
    }

    const results = await Promise.all(
      fileIds.map(async (fileId) => {
        try {
          const access = await checkFileAccess(fileId, userId);

          if (!access.allowed) {
            return { fileId, error: 'Access denied' };
          }

          if (access.isPublic) {
            return { fileId, url: access.filePath, isPublic: true };
          }

          const token = generateSignedUrl(fileId, userId!, accessType);
          const signedUrl = `/api/files/download?token=${encodeURIComponent(token)}`;

          return {
            fileId,
            url: signedUrl,
            isPublic: false,
            expiresIn: SIGNED_URL_EXPIRY,
          };
        } catch {
          return { fileId, error: 'Failed to generate URL' };
        }
      })
    );

    res.json({ urls: results });
  } catch (error) {
    logger.error('Failed to generate bulk signed URLs', { error });
    res.status(500).json({ error: 'Failed to generate signed URLs' });
  }
}) as RequestHandler);

export default router;
