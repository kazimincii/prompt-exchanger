/**
 * Session Security Service
 * Session/Refresh token IP ve User-Agent korumas
 */

import crypto from 'crypto';
import { logger } from '../utils/logger';

export interface SessionFingerprint {
  ip: string;
  userAgent: string;
  hash: string;
  createdAt: Date;
}

export interface SessionValidation {
  valid: boolean;
  reason?: string;
  riskLevel: 'low' | 'medium' | 'high';
  requiresReauth?: boolean;
}

export interface SessionConfig {
  strictIpCheck: boolean;
  strictUaCheck: boolean;
  allowIpChange: boolean;
  maxIpChanges: number;
  sessionTimeout: number;  // seconds
  refreshTokenTimeout: number;  // seconds
}

// Default configuration
const defaultConfig: SessionConfig = {
  strictIpCheck: false,  // Allow IP changes by default (mobile users)
  strictUaCheck: true,   // Strict UA check
  allowIpChange: true,
  maxIpChanges: 3,       // Max IP changes per session
  sessionTimeout: 3600,  // 1 hour
  refreshTokenTimeout: 604800, // 7 days
};

// In-memory session store (production: use Redis)
const sessionStore = new Map<string, {
  fingerprint: SessionFingerprint;
  ipHistory: string[];
  lastActivity: Date;
  config: SessionConfig;
}>();

/**
 * Generate fingerprint hash from IP and User-Agent
 */
export function generateFingerprint(ip: string, userAgent: string): SessionFingerprint {
  const hash = crypto
    .createHash('sha256')
    .update(`${ip}:${userAgent}`)
    .digest('hex')
    .slice(0, 32);
  
  return {
    ip,
    userAgent,
    hash,
    createdAt: new Date(),
  };
}

/**
 * Create a new session with fingerprint
 */
export function createSession(
  sessionId: string,
  ip: string,
  userAgent: string,
  config?: Partial<SessionConfig>
): SessionFingerprint {
  const fingerprint = generateFingerprint(ip, userAgent);
  const sessionConfig = { ...defaultConfig, ...config };
  
  sessionStore.set(sessionId, {
    fingerprint,
    ipHistory: [ip],
    lastActivity: new Date(),
    config: sessionConfig,
  });
  
  logger.info('Session created with fingerprint', {
    sessionId: sessionId.slice(0, 8) + '...',
    fingerprintHash: fingerprint.hash,
  });
  
  return fingerprint;
}

/**
 * Validate session against current request
 */
export function validateSession(
  sessionId: string,
  currentIp: string,
  currentUserAgent: string
): SessionValidation {
  const session = sessionStore.get(sessionId);
  
  if (!session) {
    return {
      valid: false,
      reason: 'Session not found',
      riskLevel: 'high',
      requiresReauth: true,
    };
  }
  
  const { fingerprint, ipHistory, lastActivity, config } = session;
  
  // Check session timeout
  const now = new Date();
  const timeSinceActivity = (now.getTime() - lastActivity.getTime()) / 1000;
  
  if (timeSinceActivity > config.sessionTimeout) {
    return {
      valid: false,
      reason: 'Session expired',
      riskLevel: 'low',
      requiresReauth: true,
    };
  }
  
  // Check User-Agent
  if (config.strictUaCheck) {
    // Normalize User-Agent for comparison (ignore minor version changes)
    const normalizedOriginal = normalizeUserAgent(fingerprint.userAgent);
    const normalizedCurrent = normalizeUserAgent(currentUserAgent);
    
    if (normalizedOriginal !== normalizedCurrent) {
      logger.warn('User-Agent mismatch detected', {
        sessionId: sessionId.slice(0, 8) + '...',
        original: normalizedOriginal.slice(0, 50),
        current: normalizedCurrent.slice(0, 50),
      });
      
      return {
        valid: false,
        reason: 'User-Agent mismatch',
        riskLevel: 'high',
        requiresReauth: true,
      };
    }
  }
  
  // Check IP
  if (currentIp !== fingerprint.ip) {
    if (config.strictIpCheck) {
      return {
        valid: false,
        reason: 'IP address changed',
        riskLevel: 'high',
        requiresReauth: true,
      };
    }
    
    if (config.allowIpChange) {
      // Track IP changes
      if (!ipHistory.includes(currentIp)) {
        if (ipHistory.length >= config.maxIpChanges) {
          logger.warn('Max IP changes exceeded', {
            sessionId: sessionId.slice(0, 8) + '...',
            ipCount: ipHistory.length,
          });
          
          return {
            valid: false,
            reason: 'Too many IP changes',
            riskLevel: 'high',
            requiresReauth: true,
          };
        }
        
        // Add new IP to history
        ipHistory.push(currentIp);
        session.ipHistory = ipHistory;
        
        logger.info('New IP added to session', {
          sessionId: sessionId.slice(0, 8) + '...',
          newIp: currentIp.slice(0, 10) + '...',
          totalIps: ipHistory.length,
        });
        
        return {
          valid: true,
          reason: 'IP changed but within limits',
          riskLevel: 'medium',
        };
      }
    }
  }
  
  // Update last activity
  session.lastActivity = now;
  sessionStore.set(sessionId, session);
  
  return {
    valid: true,
    riskLevel: 'low',
  };
}

/**
 * Normalize User-Agent for comparison
 */
function normalizeUserAgent(ua: string): string {
  // Extract browser and OS, ignore version numbers
  return ua
    .toLowerCase()
    .replace(/\d+\.\d+(\.\d+)?/g, 'X.X') // Replace version numbers
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Refresh session (extend timeout)
 */
export function refreshSession(sessionId: string): boolean {
  const session = sessionStore.get(sessionId);
  
  if (!session) {
    return false;
  }
  
  session.lastActivity = new Date();
  sessionStore.set(sessionId, session);
  
  return true;
}

/**
 * Invalidate session
 */
export function invalidateSession(sessionId: string): boolean {
  return sessionStore.delete(sessionId);
}

/**
 * Get session info
 */
export function getSessionInfo(sessionId: string): {
  fingerprint: SessionFingerprint;
  ipHistory: string[];
  lastActivity: Date;
  isActive: boolean;
} | null {
  const session = sessionStore.get(sessionId);
  
  if (!session) {
    return null;
  }
  
  const now = new Date();
  const timeSinceActivity = (now.getTime() - session.lastActivity.getTime()) / 1000;
  
  return {
    fingerprint: session.fingerprint,
    ipHistory: session.ipHistory,
    lastActivity: session.lastActivity,
    isActive: timeSinceActivity <= session.config.sessionTimeout,
  };
}

/**
 * Express middleware for session validation
 */
export function sessionSecurityMiddleware(_config?: Partial<SessionConfig>) {
  return (req: any, res: any, next: any) => {
    // Get session ID from token or cookie
    const sessionId = req.sessionId || req.user?.sessionId;
    
    if (!sessionId) {
      return next(); // No session to validate
    }
    
    const clientIp = req.ip || req.connection?.remoteAddress || 'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';
    
    const validation = validateSession(sessionId, clientIp, userAgent);
    
    if (!validation.valid) {
      logger.warn('Session validation failed', {
        sessionId: sessionId.slice(0, 8) + '...',
        reason: validation.reason,
        riskLevel: validation.riskLevel,
      });
      
      if (validation.requiresReauth) {
        return res.status(401).json({
          error: 'Session invalid',
          reason: validation.reason,
          requiresReauth: true,
        });
      }
    }
    
    // Add validation info to request
    req.sessionValidation = validation;
    
    next();
  };
}

/**
 * Validate refresh token with additional security
 */
export function validateRefreshToken(
  _refreshToken: string,
  currentIp: string,
  currentUserAgent: string,
  storedFingerprint: SessionFingerprint
): SessionValidation {
  // For refresh tokens, be stricter
  const uaMatch = normalizeUserAgent(storedFingerprint.userAgent) === 
                  normalizeUserAgent(currentUserAgent);  if (!uaMatch) {
    return {
      valid: false,
      reason: 'Refresh token: User-Agent mismatch',
      riskLevel: 'high',
      requiresReauth: true,
    };
  }
  
  // Allow some IP flexibility for refresh tokens (mobile users)
  // But log it for monitoring
  if (currentIp !== storedFingerprint.ip) {
    logger.info('Refresh token used from different IP', {
      originalIp: storedFingerprint.ip.slice(0, 10) + '...',
      currentIp: currentIp.slice(0, 10) + '...',
    });
  }
  
  return {
    valid: true,
    riskLevel: currentIp !== storedFingerprint.ip ? 'medium' : 'low',
  };
}

// Cleanup expired sessions periodically
setInterval(() => {
  const now = new Date();
  let cleaned = 0;
  
  for (const [sessionId, session] of sessionStore) {
    const timeSinceActivity = (now.getTime() - session.lastActivity.getTime()) / 1000;
    
    if (timeSinceActivity > session.config.refreshTokenTimeout) {
      sessionStore.delete(sessionId);
      cleaned++;
    }
  }
  
  if (cleaned > 0) {
    logger.info(`Cleaned ${cleaned} expired sessions`);
  }
}, 3600000); // Every hour

export const sessionSecurity = {
  generateFingerprint,
  createSession,
  validateSession,
  refreshSession,
  invalidateSession,
  getSessionInfo,
  sessionSecurityMiddleware,
  validateRefreshToken,
};
