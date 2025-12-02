/**
 * Audit Service
 * 
 * Handles audit logging for security-critical events.
 * 
 * @module services/audit
 */

import { PrismaClient, AuditAction, Prisma } from '@prisma/client';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

// ============================================
// TYPES
// ============================================

export interface AuditEntry {
  userId?: string;
  action: AuditAction;
  ipAddress?: string;
  userAgent?: string;
  method?: string;
  path?: string;
  details?: Record<string, unknown>;
  success?: boolean;
  errorMessage?: string;
}

export interface AuditQueryFilters {
  userId?: string;
  action?: AuditAction;
  ipAddress?: string;
  success?: boolean;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}

export interface AuditLogRecord {
  id: string;
  userId: string | null;
  action: AuditAction;
  ipAddress: string | null;
  userAgent: string | null;
  method: string | null;
  path: string | null;
  details: Record<string, unknown> | null;
  success: boolean;
  errorMessage: string | null;
  createdAt: Date;
}

// ============================================
// PII MASKING
// ============================================

const PII_FIELDS = ['email', 'password', 'token', 'secret', 'creditCard', 'ssn', 'phone'];

/**
 * Masks PII fields in audit entry details.
 */
function maskPII(details: Record<string, unknown>): Record<string, unknown> {
  const masked = { ...details };

  for (const key of Object.keys(masked)) {
    const lowerKey = key.toLowerCase();
    
    // Check if field contains PII
    if (PII_FIELDS.some(pii => lowerKey.includes(pii))) {
      const value = masked[key];
      if (typeof value === 'string') {
        masked[key] = maskString(value);
      } else {
        masked[key] = '[REDACTED]';
      }
    }

    // Recursively mask nested objects
    if (typeof masked[key] === 'object' && masked[key] !== null) {
      masked[key] = maskPII(masked[key] as Record<string, unknown>);
    }
  }

  return masked;
}

/**
 * Masks a string value, showing only first and last characters.
 */
function maskString(value: string): string {
  if (value.length <= 4) return '****';
  return `${value[0]}***${value[value.length - 1]}`;
}

// ============================================
// AUDIT SERVICE
// ============================================

class AuditService {
  /**
   * Creates an audit log entry.
   */
  async log(entry: AuditEntry): Promise<void> {
    try {
      // Mask PII in details
      const maskedDetails = entry.details ? maskPII(entry.details) : null;

      await prisma.auditLog.create({
        data: {
          userId: entry.userId,
          action: entry.action,
          ipAddress: entry.ipAddress,
          userAgent: entry.userAgent,
          method: entry.method,
          path: entry.path,
          details: maskedDetails as Prisma.InputJsonValue ?? undefined,
          success: entry.success ?? true,
          errorMessage: entry.errorMessage
        }
      });

      // Also log to application logger for real-time monitoring
      logger.info('Audit event', {
        action: entry.action,
        userId: entry.userId,
        success: entry.success,
        ipAddress: entry.ipAddress
      });
    } catch (error) {
      logger.error('Failed to create audit log', { error, entry });
    }
  }

  /**
   * Queries audit logs with filters.
   */
  async query(filters: AuditQueryFilters): Promise<{
    logs: AuditLogRecord[];
    total: number;
  }> {
    const where: Record<string, unknown> = {};

    if (filters.userId) where.userId = filters.userId;
    if (filters.action) where.action = filters.action;
    if (filters.ipAddress) where.ipAddress = filters.ipAddress;
    if (filters.success !== undefined) where.success = filters.success;

    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) (where.createdAt as Record<string, Date>).gte = filters.startDate;
      if (filters.endDate) (where.createdAt as Record<string, Date>).lte = filters.endDate;
    }

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: filters.limit || 50,
        skip: filters.offset || 0
      }),
      prisma.auditLog.count({ where })
    ]);

    return {
      logs: logs.map(log => ({
        ...log,
        details: log.details as Record<string, unknown> | null
      })),
      total
    };
  }


  /**
   * Logs a failed login attempt.
   */
  async logFailedLogin(
    email: string,
    ipAddress: string,
    userAgent: string,
    reason: string
  ): Promise<void> {
    await this.log({
      action: 'LOGIN_FAILED',
      ipAddress,
      userAgent,
      details: { email: maskString(email), reason },
      success: false,
      errorMessage: reason
    });
  }

  /**
   * Logs a successful login.
   */
  async logSuccessfulLogin(
    userId: string,
    ipAddress: string,
    userAgent: string
  ): Promise<void> {
    await this.log({
      userId,
      action: 'LOGIN_SUCCESS',
      ipAddress,
      userAgent,
      success: true
    });
  }

  /**
   * Logs a resource deletion.
   */
  async logDeletion(
    userId: string,
    resourceType: string,
    resourceId: string,
    ipAddress: string
  ): Promise<void> {
    await this.log({
      userId,
      action: this.getDeleteAction(resourceType),
      ipAddress,
      details: { resourceType, resourceId },
      success: true
    });
  }

  /**
   * Logs a rate limit violation.
   */
  async logRateLimitViolation(
    ipAddress: string,
    endpoint: string,
    userId?: string
  ): Promise<void> {
    await this.log({
      userId,
      action: 'API_KEY_ACCESS', // Using existing action for rate limit
      ipAddress,
      path: endpoint,
      details: { type: 'rate_limit_exceeded', endpoint },
      success: false,
      errorMessage: 'Rate limit exceeded'
    });
  }

  /**
   * Logs suspicious activity.
   */
  async logSuspiciousActivity(
    userId: string,
    activityType: string,
    details: Record<string, unknown>,
    ipAddress: string
  ): Promise<void> {
    await this.log({
      userId,
      action: 'LOGIN_FAILED', // Using existing action for suspicious activity
      ipAddress,
      details: { type: 'suspicious_activity', activityType, ...details },
      success: false,
      errorMessage: `Suspicious activity: ${activityType}`
    });

    logger.warn('Suspicious activity detected', {
      userId,
      activityType,
      ipAddress
    });
  }

  /**
   * Logs credit operations.
   */
  async logCreditOperation(
    userId: string,
    operation: 'purchase' | 'deduct' | 'refund',
    amount: number,
    reason: string,
    ipAddress?: string
  ): Promise<void> {
    const action = operation === 'purchase' 
      ? 'CREDIT_PURCHASE' 
      : operation === 'refund' 
        ? 'CREDIT_REFUND' 
        : 'CREDIT_DEDUCT';

    await this.log({
      userId,
      action,
      ipAddress,
      details: { amount, reason },
      success: true
    });
  }

  /**
   * Gets recent failed login attempts for an IP.
   */
  async getRecentFailedLogins(
    ipAddress: string,
    minutes: number = 15
  ): Promise<number> {
    const since = new Date(Date.now() - minutes * 60 * 1000);

    return prisma.auditLog.count({
      where: {
        action: 'LOGIN_FAILED',
        ipAddress,
        createdAt: { gte: since }
      }
    });
  }

  /**
   * Gets user's recent activity.
   */
  async getUserActivity(
    userId: string,
    limit: number = 20
  ): Promise<AuditLogRecord[]> {
    const logs = await prisma.auditLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit
    });

    return logs.map(log => ({
      ...log,
      details: log.details as Record<string, unknown> | null
    }));
  }

  /**
   * Maps resource type to delete action.
   */
  private getDeleteAction(resourceType: string): AuditAction {
    switch (resourceType.toLowerCase()) {
      case 'image': return 'IMAGE_DELETE';
      case 'template': return 'TEMPLATE_DELETE';
      default: return 'IMAGE_DELETE';
    }
  }
}

// Export singleton
export const auditService = new AuditService();
export default auditService;
