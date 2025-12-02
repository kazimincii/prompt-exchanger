/**
 * Signed URL Utilities
 * 
 * Generates and validates signed URLs for private file access.
 * 
 * @module utils/signedUrl
 */

import crypto from 'crypto';
import { logger } from './logger';

// ============================================
// CONFIGURATION
// ============================================

const SIGNING_SECRET = process.env.URL_SIGNING_SECRET || 'dev-signing-secret';
const DEFAULT_EXPIRY_SECONDS = 3600; // 1 hour

// ============================================
// TYPES
// ============================================

export interface SignedUrlOptions {
  expiresIn?: number; // seconds
  userId?: string;
}

export interface SignedUrlData {
  url: string;
  expires: number;
  signature: string;
}

// ============================================
// SIGNING FUNCTIONS
// ============================================

/**
 * Generates a signed URL for private file access.
 */
export function generateSignedUrl(
  baseUrl: string,
  filePath: string,
  options: SignedUrlOptions = {}
): SignedUrlData {
  const { expiresIn = DEFAULT_EXPIRY_SECONDS, userId } = options;
  
  const expires = Math.floor(Date.now() / 1000) + expiresIn;
  
  // Create signature payload
  const payload = [filePath, expires, userId].filter(Boolean).join(':');
  
  // Generate HMAC signature
  const signature = crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(payload)
    .digest('hex');

  // Build URL with query params
  const url = new URL(filePath, baseUrl);
  url.searchParams.set('expires', expires.toString());
  url.searchParams.set('signature', signature);
  if (userId) {
    url.searchParams.set('uid', userId);
  }

  return {
    url: url.toString(),
    expires,
    signature
  };
}

/**
 * Validates a signed URL.
 */
export function validateSignedUrl(
  filePath: string,
  expires: string | number,
  signature: string,
  userId?: string
): { valid: boolean; reason?: string } {
  // Check expiration
  const expiresNum = typeof expires === 'string' ? parseInt(expires) : expires;
  const now = Math.floor(Date.now() / 1000);
  
  if (expiresNum < now) {
    return { valid: false, reason: 'URL has expired' };
  }

  // Recreate signature
  const payload = [filePath, expiresNum, userId].filter(Boolean).join(':');
  const expectedSignature = crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(payload)
    .digest('hex');

  // Constant-time comparison to prevent timing attacks
  if (!crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  )) {
    return { valid: false, reason: 'Invalid signature' };
  }

  return { valid: true };
}

/**
 * Express middleware for validating signed URLs.
 */
export function requireSignedUrl(
  req: { query: Record<string, string>; path: string },
  res: { status: (code: number) => { json: (data: unknown) => void } },
  next: () => void
): void {
  const { expires, signature, uid } = req.query;

  if (!expires || !signature) {
    res.status(403).json({
      success: false,
      error: 'MISSING_SIGNATURE',
      message: 'This resource requires a signed URL'
    });
    return;
  }

  const validation = validateSignedUrl(req.path, expires, signature, uid);

  if (!validation.valid) {
    logger.warn('Invalid signed URL access attempt', {
      path: req.path,
      reason: validation.reason
    });
    
    res.status(403).json({
      success: false,
      error: 'INVALID_SIGNATURE',
      message: validation.reason
    });
    return;
  }

  next();
}

/**
 * Generates a short-lived signed URL for immediate use.
 */
export function generateTemporaryUrl(
  baseUrl: string,
  filePath: string,
  userId?: string
): string {
  const { url } = generateSignedUrl(baseUrl, filePath, {
    expiresIn: 300, // 5 minutes
    userId
  });
  return url;
}

/**
 * Generates a download URL with content-disposition header hint.
 */
export function generateDownloadUrl(
  baseUrl: string,
  filePath: string,
  filename: string,
  options: SignedUrlOptions = {}
): string {
  const { url } = generateSignedUrl(baseUrl, filePath, options);
  const downloadUrl = new URL(url);
  downloadUrl.searchParams.set('download', filename);
  return downloadUrl.toString();
}

export default {
  generateSignedUrl,
  validateSignedUrl,
  requireSignedUrl,
  generateTemporaryUrl,
  generateDownloadUrl
};
