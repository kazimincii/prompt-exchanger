import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

// ============================================
// IP BLOCKING MIDDLEWARE
// ============================================

interface BlockedIP {
  ip: string;
  reason: string;
  blockedAt: Date;
  expiresAt: Date;
  failedAttempts: number;
}

interface FailedAttempt {
  count: number;
  firstAttempt: Date;
  lastAttempt: Date;
}

// In-memory stores (use Redis in production for distributed systems)
const blockedIPs = new Map<string, BlockedIP>();
const failedAttempts = new Map<string, FailedAttempt>();

// Configuration
const CONFIG = {
  maxFailedAttempts: 10, // Block after 10 failed attempts
  failedAttemptWindow: 15 * 60 * 1000, // 15 minutes window
  blockDuration: 60 * 60 * 1000, // 1 hour block
  permanentBlockThreshold: 50, // Permanent block after 50 total failures
};

/**
 * Check if IP is blocked
 */
export function isIPBlocked(ip: string): BlockedIP | null {
  const blocked = blockedIPs.get(ip);
  
  if (!blocked) return null;
  
  // Check if block has expired
  if (new Date() > blocked.expiresAt) {
    blockedIPs.delete(ip);
    return null;
  }
  
  return blocked;
}

/**
 * Block an IP address
 */
export function blockIP(ip: string, reason: string, duration?: number): void {
  const blockDuration = duration || CONFIG.blockDuration;
  const now = new Date();
  
  const existing = blockedIPs.get(ip);
  const failedCount = existing?.failedAttempts || 0;
  
  blockedIPs.set(ip, {
    ip,
    reason,
    blockedAt: now,
    expiresAt: new Date(now.getTime() + blockDuration),
    failedAttempts: failedCount + 1,
  });
  
  logger.warn('IP blocked', {
    ip,
    reason,
    duration: blockDuration,
    totalFailedAttempts: failedCount + 1,
  });
}

/**
 * Unblock an IP address
 */
export function unblockIP(ip: string): boolean {
  const wasBlocked = blockedIPs.has(ip);
  blockedIPs.delete(ip);
  failedAttempts.delete(ip);
  
  if (wasBlocked) {
    logger.info('IP unblocked', { ip });
  }
  
  return wasBlocked;
}

/**
 * Record a failed attempt for an IP
 */
export function recordFailedAttempt(ip: string, reason: string): void {
  const now = new Date();
  const existing = failedAttempts.get(ip);
  
  if (!existing || (now.getTime() - existing.firstAttempt.getTime()) > CONFIG.failedAttemptWindow) {
    // Start new window
    failedAttempts.set(ip, {
      count: 1,
      firstAttempt: now,
      lastAttempt: now,
    });
  } else {
    // Increment existing
    existing.count++;
    existing.lastAttempt = now;
    
    // Check if should block
    if (existing.count >= CONFIG.maxFailedAttempts) {
      const blocked = blockedIPs.get(ip);
      const totalFailures = (blocked?.failedAttempts || 0) + existing.count;
      
      // Permanent block for repeat offenders
      const duration = totalFailures >= CONFIG.permanentBlockThreshold
        ? 24 * 60 * 60 * 1000 // 24 hours
        : CONFIG.blockDuration;
      
      blockIP(ip, reason, duration);
      failedAttempts.delete(ip);
    }
  }
}

/**
 * Record a successful attempt (reset failed attempts)
 */
export function recordSuccessfulAttempt(ip: string): void {
  failedAttempts.delete(ip);
}

/**
 * Get blocked IPs list (for admin)
 */
export function getBlockedIPs(): BlockedIP[] {
  const now = new Date();
  const result: BlockedIP[] = [];
  
  blockedIPs.forEach((blocked, ip) => {
    if (now <= blocked.expiresAt) {
      result.push(blocked);
    } else {
      blockedIPs.delete(ip);
    }
  });
  
  return result;
}

/**
 * IP Blocking Middleware
 */
export function ipBlockingMiddleware(req: Request, res: Response, next: NextFunction): void {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  
  const blocked = isIPBlocked(ip);
  
  if (blocked) {
    logger.warn('Blocked IP attempted access', {
      ip,
      path: req.path,
      method: req.method,
      reason: blocked.reason,
      expiresAt: blocked.expiresAt,
    });
    
    res.status(403).json({
      error: 'Forbidden',
      message: 'Your IP address has been temporarily blocked due to suspicious activity.',
      code: 'IP_BLOCKED',
      expiresAt: blocked.expiresAt.toISOString(),
    });
    return;
  }
  
  next();
}

/**
 * Auth failure tracking middleware
 * Use after auth routes to track failed login attempts
 */
export function trackAuthFailure(req: Request, res: Response, next: NextFunction): void {
  const originalJson = res.json.bind(res);
  
  res.json = function(body: any) {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    
    // Track failed auth attempts (401, 403 responses)
    if (res.statusCode === 401 || res.statusCode === 403) {
      recordFailedAttempt(ip, 'auth_failure');
    } else if (res.statusCode >= 200 && res.statusCode < 300) {
      // Successful auth - reset failed attempts
      recordSuccessfulAttempt(ip);
    }
    
    return originalJson(body);
  };
  
  next();
}

/**
 * Suspicious activity detector
 */
export function detectSuspiciousActivity(req: Request, res: Response, next: NextFunction): void {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const userAgent = req.headers['user-agent'] || '';
  
  // Check for suspicious patterns
  const suspiciousPatterns = [
    /sqlmap/i,
    /nikto/i,
    /nmap/i,
    /masscan/i,
    /burp/i,
    /owasp/i,
    /dirbuster/i,
    /gobuster/i,
  ];
  
  const isSuspiciousUA = suspiciousPatterns.some(pattern => pattern.test(userAgent));
  
  if (isSuspiciousUA) {
    logger.warn('Suspicious user agent detected', {
      ip,
      userAgent,
      path: req.path,
    });
    
    recordFailedAttempt(ip, 'suspicious_user_agent');
  }
  
  // Check for SQL injection patterns in query/body
  const checkForSQLi = (obj: any): boolean => {
    if (!obj) return false;
    const str = JSON.stringify(obj).toLowerCase();
    const sqliPatterns = [
      /union\s+select/i,
      /or\s+1\s*=\s*1/i,
      /'\s*or\s*'/i,
      /;\s*drop\s+table/i,
      /;\s*delete\s+from/i,
      /xp_cmdshell/i,
      /exec\s*\(/i,
    ];
    return sqliPatterns.some(pattern => pattern.test(str));
  };
  
  if (checkForSQLi(req.query) || checkForSQLi(req.body)) {
    logger.warn('Potential SQL injection attempt', {
      ip,
      path: req.path,
      method: req.method,
    });
    
    recordFailedAttempt(ip, 'sqli_attempt');
    
    res.status(400).json({
      error: 'Bad Request',
      message: 'Invalid input detected',
      code: 'INVALID_INPUT',
    });
    return;
  }
  
  next();
}

export default {
  ipBlockingMiddleware,
  trackAuthFailure,
  detectSuspiciousActivity,
  blockIP,
  unblockIP,
  isIPBlocked,
  getBlockedIPs,
  recordFailedAttempt,
  recordSuccessfulAttempt,
};
