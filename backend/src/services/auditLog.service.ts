import { PrismaClient, AuditAction } from '@prisma/client';
import { Request } from 'express';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

// ============================================
// AUDIT LOG SERVICE
// ============================================

interface AuditLogInput {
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

class AuditLogService {
  /**
   * Create audit log entry
   */
  async log(input: AuditLogInput): Promise<void> {
    try {
      await prisma.auditLog.create({
        data: {
          userId: input.userId,
          action: input.action,
          ipAddress: input.ipAddress,
          userAgent: input.userAgent,
          method: input.method,
          path: input.path,
          details: input.details as object,
          success: input.success !== undefined ? input.success : true,
          errorMessage: input.errorMessage,
        },
      });
    } catch (error) {
      // Don't throw - audit logging should not break the application
      logger.error('Failed to create audit log:', error);
    }
  }

  /**
   * Log from Express request
   */
  async logFromRequest(
    req: Request,
    action: AuditAction,
    details?: Record<string, unknown>,
    success: boolean = true,
    errorMessage?: string
  ): Promise<void> {
    await this.log({
      userId: (req as any).user?.userId,
      action,
      ipAddress: req.ip || req.socket.remoteAddress,
      userAgent: req.get('user-agent'),
      method: req.method,
      path: req.path,
      details,
      success,
      errorMessage,
    });
  }

  /**
   * Log successful login
   */
  async logLogin(req: Request, _userId: string, email: string): Promise<void> {
    await this.logFromRequest(req, 'LOGIN_SUCCESS', { email }, true);
  }

  /**
   * Log failed login
   */
  async logLoginFailed(req: Request, email: string, reason: string): Promise<void> {
    await this.logFromRequest(req, 'LOGIN_FAILED', { email }, false, reason);
  }

  /**
   * Log logout
   */
  async logLogout(req: Request, _userId: string): Promise<void> {
    await this.logFromRequest(req, 'LOGOUT', {}, true);
  }

  /**
   * Log registration
   */
  async logRegister(req: Request, _userId: string, email: string): Promise<void> {
    await this.logFromRequest(req, 'REGISTER', { email }, true);
  }

  /**
   * Log password change
   */
  async logPasswordChange(req: Request, _userId: string): Promise<void> {
    await this.logFromRequest(req, 'PASSWORD_CHANGE', {}, true);
  }

  /**
   * Log password reset
   */
  async logPasswordReset(req: Request, email: string): Promise<void> {
    await this.logFromRequest(req, 'PASSWORD_RESET', { email }, true);
  }

  /**
   * Log image generation
   */
  async logImageGenerate(
    req: Request,
    _userId: string,
    imageId: string,
    provider: string
  ): Promise<void> {
    await this.logFromRequest(req, 'IMAGE_GENERATE', { imageId, provider }, true);
  }

  /**
   * Log image deletion
   */
  async logImageDelete(req: Request, _userId: string, imageId: string): Promise<void> {
    await this.logFromRequest(req, 'IMAGE_DELETE', { imageId }, true);
  }

  /**
   * Log template creation
   */
  async logTemplateCreate(req: Request, _userId: string, templateId: string): Promise<void> {
    await this.logFromRequest(req, 'TEMPLATE_CREATE', { templateId }, true);
  }

  /**
   * Log template update
   */
  async logTemplateUpdate(req: Request, _userId: string, templateId: string): Promise<void> {
    await this.logFromRequest(req, 'TEMPLATE_UPDATE', { templateId }, true);
  }

  /**
   * Log template deletion
   */
  async logTemplateDelete(req: Request, _userId: string, templateId: string): Promise<void> {
    await this.logFromRequest(req, 'TEMPLATE_DELETE', { templateId }, true);
  }

  /**
   * Log credit purchase
   */
  async logCreditPurchase(req: Request, _userId: string, amount: number): Promise<void> {
    await this.logFromRequest(req, 'CREDIT_PURCHASE', { amount }, true);
  }

  /**
   * Log credit deduction
   */
  async logCreditDeduct(req: Request, _userId: string, amount: number, reason: string): Promise<void> {
    await this.logFromRequest(req, 'CREDIT_DEDUCT', { amount, reason }, true);
  }

  /**
   * Log credit refund
   */
  async logCreditRefund(req: Request, _userId: string, amount: number, reason: string): Promise<void> {
    await this.logFromRequest(req, 'CREDIT_REFUND', { amount, reason }, true);
  }

  /**
   * Get audit logs for user
   */
  async getUserLogs(userId: string, limit: number = 50, offset: number = 0) {
    return await prisma.auditLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });
  }

  /**
   * Get failed login attempts for IP
   */
  async getFailedLoginsByIP(ipAddress: string, since: Date) {
    return await prisma.auditLog.count({
      where: {
        action: 'LOGIN_FAILED',
        ipAddress,
        success: false,
        createdAt: { gte: since },
      },
    });
  }

  /**
   * Get suspicious activity report
   */
  async getSuspiciousActivity(hours: number = 24) {
    const since = new Date();
    since.setHours(since.getHours() - hours);

    const failedLogins = await prisma.auditLog.groupBy({
      by: ['ipAddress'],
      where: {
        action: 'LOGIN_FAILED',
        success: false,
        createdAt: { gte: since },
      },
      _count: true,
      having: {
        ipAddress: {
          _count: {
            gt: 5, // More than 5 failed attempts
          },
        },
      },
    });

    return failedLogins;
  }
}

export const auditLogService = new AuditLogService();
