/**
 * Signed URL Service
 * Upload erişim kontrolü için imzalı URL'ler
 */

import crypto from 'crypto';
import { logger } from '../utils/logger';

export interface SignedUrlOptions {
  expiresIn?: number;  // Seconds, default 3600 (1 hour)
  allowedIp?: string;
  userId?: string;
  maxDownloads?: number;
  metadata?: Record<string, string>;
}

export interface SignedUrlData {
  url: string;
  signature: string;
  expiresAt: Date;
  resourceId: string;
  options: SignedUrlOptions;
}

// Secret key for signing (in production, use environment variable)
const SIGNING_SECRET = process.env.URL_SIGNING_SECRET || 'your-signing-secret-key-min-32-chars';

// Track download counts
const downloadCounts = new Map<string, number>();

/**
 * Generate a signed URL for a resource
 */
export function generateSignedUrl(
  baseUrl: string,
  resourcePath: string,
  options: SignedUrlOptions = {}
): SignedUrlData {
  const expiresIn = options.expiresIn || 3600; // Default 1 hour
  const expiresAt = new Date(Date.now() + expiresIn * 1000);
  const resourceId = crypto.randomUUID();
  
  // Build signature payload
  const payload = {
    path: resourcePath,
    exp: expiresAt.getTime(),
    rid: resourceId,
    ip: options.allowedIp,
    uid: options.userId,
    max: options.maxDownloads,
  };
  
  // Generate signature
  const payloadString = JSON.stringify(payload);
  const signature = crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(payloadString)
    .digest('base64url');
  
  // Build signed URL
  const params = new URLSearchParams({
    sig: signature,
    exp: expiresAt.getTime().toString(),
    rid: resourceId,
  });
  
  if (options.allowedIp) {
    params.set('ip', Buffer.from(options.allowedIp).toString('base64url'));
  }
  
  if (options.userId) {
    params.set('uid', options.userId);
  }
  
  if (options.maxDownloads) {
    params.set('max', options.maxDownloads.toString());
  }
  
  const url = `${baseUrl}${resourcePath}?${params.toString()}`;
  
  logger.debug('Generated signed URL', {
    resourceId,
    expiresAt: expiresAt.toISOString(),
    path: resourcePath,
  });
  
  return {
    url,
    signature,
    expiresAt,
    resourceId,
    options,
  };
}

/**
 * Verify a signed URL
 */
export function verifySignedUrl(
  resourcePath: string,
  signature: string,
  params: {
    exp: string;
    rid: string;
    ip?: string;
    uid?: string;
    max?: string;
  },
  requestContext?: {
    clientIp?: string;
    userId?: string;
  }
): { valid: boolean; error?: string } {
  // Check expiration
  const expTime = parseInt(params.exp);
  if (isNaN(expTime) || Date.now() > expTime) {
    return { valid: false, error: 'URL expired' };
  }
  
  // Decode IP if present
  const allowedIp = params.ip 
    ? Buffer.from(params.ip, 'base64url').toString() 
    : undefined;
  
  // Build expected payload
  const payload = {
    path: resourcePath,
    exp: expTime,
    rid: params.rid,
    ip: allowedIp,
    uid: params.uid,
    max: params.max ? parseInt(params.max) : undefined,
  };
  
  // Verify signature
  const payloadString = JSON.stringify(payload);
  const expectedSignature = crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(payloadString)
    .digest('base64url');
  
  if (!crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  )) {
    return { valid: false, error: 'Invalid signature' };
  }
  
  // Check IP restriction
  if (allowedIp && requestContext?.clientIp) {
    if (requestContext.clientIp !== allowedIp) {
      return { valid: false, error: 'IP address not allowed' };
    }
  }
  
  // Check user restriction
  if (params.uid && requestContext?.userId) {
    if (requestContext.userId !== params.uid) {
      return { valid: false, error: 'User not authorized' };
    }
  }
  
  // Check download limit
  if (params.max) {
    const maxDownloads = parseInt(params.max);
    const currentDownloads = downloadCounts.get(params.rid) || 0;
    
    if (currentDownloads >= maxDownloads) {
      return { valid: false, error: 'Download limit exceeded' };
    }
    
    // Increment download count
    downloadCounts.set(params.rid, currentDownloads + 1);
  }
  
  return { valid: true };
}

/**
 * Express middleware for signed URL verification
 */
export function signedUrlMiddleware() {
  return (req: any, res: any, next: any) => {
    const { sig, exp, rid, ip, uid, max } = req.query;
    
    // Skip if no signature (allow unsigned for authenticated users if configured)
    if (!sig) {
      return next();
    }
    
    const resourcePath = req.path;
    const clientIp = req.ip || req.connection?.remoteAddress;
    const userId = req.user?.id;
    
    const result = verifySignedUrl(
      resourcePath,
      sig as string,
      { exp: exp as string, rid: rid as string, ip: ip as string, uid: uid as string, max: max as string },
      { clientIp, userId }
    );
    
    if (!result.valid) {
      logger.warn('Signed URL verification failed', {
        error: result.error,
        path: resourcePath,
        ip: clientIp,
      });
      
      return res.status(403).json({
        error: 'Access denied',
        message: result.error,
      });
    }
    
    next();
  };
}

/**
 * Generate upload URL with temporary write access
 */
export function generateUploadUrl(
  baseUrl: string,
  uploadPath: string,
  options: {
    expiresIn?: number;
    maxSize?: number;
    allowedTypes?: string[];
    userId: string;
  }
): {
  uploadUrl: string;
  resourceUrl: string;
  expiresAt: Date;
  uploadToken: string;
} {
  const expiresIn = options.expiresIn || 900; // Default 15 minutes
  const expiresAt = new Date(Date.now() + expiresIn * 1000);
  const uploadToken = crypto.randomBytes(32).toString('base64url');
  
  // Build upload token payload
  const payload = {
    path: uploadPath,
    exp: expiresAt.getTime(),
    uid: options.userId,
    maxSize: options.maxSize,
    types: options.allowedTypes,
    token: uploadToken,
  };
  
  const signature = crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(JSON.stringify(payload))
    .digest('base64url');
  
  const params = new URLSearchParams({
    upload: '1',
    sig: signature,
    exp: expiresAt.getTime().toString(),
    uid: options.userId,
    token: uploadToken,
  });
  
  if (options.maxSize) {
    params.set('maxSize', options.maxSize.toString());
  }
  
  if (options.allowedTypes) {
    params.set('types', options.allowedTypes.join(','));
  }
  
  return {
    uploadUrl: `${baseUrl}${uploadPath}?${params.toString()}`,
    resourceUrl: `${baseUrl}${uploadPath}`,
    expiresAt,
    uploadToken,
  };
}

/**
 * Verify upload URL
 */
export function verifyUploadUrl(
  uploadPath: string,
  params: {
    sig: string;
    exp: string;
    uid: string;
    token: string;
    maxSize?: string;
    types?: string;
  },
  requestContext: {
    userId?: string;
    contentLength?: number;
    contentType?: string;
  }
): { valid: boolean; error?: string } {
  // Check expiration
  const expTime = parseInt(params.exp);
  if (isNaN(expTime) || Date.now() > expTime) {
    return { valid: false, error: 'Upload URL expired' };
  }
  
  // Check user
  if (params.uid && requestContext.userId !== params.uid) {
    return { valid: false, error: 'User not authorized' };
  }
  
  // Check file size
  if (params.maxSize && requestContext.contentLength) {
    const maxSize = parseInt(params.maxSize);
    if (requestContext.contentLength > maxSize) {
      return { valid: false, error: 'File too large' };
    }
  }
  
  // Check content type
  if (params.types && requestContext.contentType) {
    const allowedTypes = params.types.split(',');
    const contentType = requestContext.contentType.split(';')[0];
    
    if (!allowedTypes.includes(contentType)) {
      return { valid: false, error: 'File type not allowed' };
    }
  }
  
  // Verify signature
  const payload = {
    path: uploadPath,
    exp: expTime,
    uid: params.uid,
    maxSize: params.maxSize ? parseInt(params.maxSize) : undefined,
    types: params.types?.split(','),
    token: params.token,
  };
  
  const expectedSignature = crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(JSON.stringify(payload))
    .digest('base64url');
  
  if (!crypto.timingSafeEqual(
    Buffer.from(params.sig),
    Buffer.from(expectedSignature)
  )) {
    return { valid: false, error: 'Invalid signature' };
  }
  
  return { valid: true };
}

// Cleanup old download counts periodically
setInterval(() => {
  // Clean entries when cache gets too large
  if (downloadCounts.size > 10000) {
    downloadCounts.clear();
    logger.info('Cleared download count cache');
  }
}, 3600000); // Every hour

export const signedUrlService = {
  generateSignedUrl,
  verifySignedUrl,
  signedUrlMiddleware,
  generateUploadUrl,
  verifyUploadUrl,
};
