import { PrismaClient, Prisma, Job } from '@prisma/client';
import { logger } from '../utils/logger';
import { withTransaction, deductCredits, refundCredits, addCredits } from '../utils/prismaTransaction';

const prisma = new PrismaClient();

// Extended Job type with metadata (will be synced after prisma generate)
type JobWithMetadata = Job & { metadata?: Record<string, unknown> | null };

// ============================================
// CREDIT SERVICE
// Centralized credit management with consistency guarantees
// ============================================
// Credit costs per provider
export const CREDIT_COSTS = {
  midjourney: 10,
  dalle: 8,
  'stable-diffusion': 5,
  flux: 6,
  runway: 20,
  pika: 15,
  sora: 25,
} as const;

// Credit packages for purchase
export const CREDIT_PACKAGES = [
  { id: 'starter', credits: 50, price: 499, currency: 'usd', name: 'Starter Pack' },
  { id: 'basic', credits: 150, price: 999, currency: 'usd', name: 'Basic Pack' },
  { id: 'pro', credits: 500, price: 2499, currency: 'usd', name: 'Pro Pack' },
  { id: 'enterprise', credits: 2000, price: 7999, currency: 'usd', name: 'Enterprise Pack' },
] as const;

export interface CreditBalance {
  available: number;
  pending: number;
  total: number;
  isUnlimited: boolean;
}

export interface CreditHistory {
  id: string;
  type: 'CREDIT' | 'DEBIT';
  amount: number;
  reason: string;
  balanceAfter: number;
  createdAt: Date;
}

class CreditService {
  /**
   * Get user credit balance with pending calculations
   */
  async getBalance(userId: string): Promise<CreditBalance> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { credits: true, role: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Admin users have unlimited credits
    const isUnlimited = user.role === 'ADMIN';

    // Get pending jobs to calculate reserved credits
    const pendingJobs = await prisma.job.findMany({
      where: {
        userId,
        status: { in: ['PENDING', 'PROCESSING'] },
      },
    }) as JobWithMetadata[];

    // Calculate pending (reserved) credits
    const pending = pendingJobs.reduce((sum, job) => {
      const jobMetadata = job.metadata as Record<string, unknown> | null;
      return sum + ((jobMetadata?.creditCost as number) || 0);
    }, 0);

    return {
      available: Math.max(0, user.credits - pending),
      pending,
      total: user.credits,
      isUnlimited,
    };
  }

  /**
   * Check if user has enough credits for an operation
   */
  async hasEnoughCredits(userId: string, amount: number): Promise<boolean> {
    const balance = await this.getBalance(userId);
    
    if (balance.isUnlimited) return true;
    
    return balance.available >= amount;
  }

  /**
   * Get credit cost for a specific provider
   */
  getCreditCost(provider: string): number {
    return CREDIT_COSTS[provider as keyof typeof CREDIT_COSTS] || 5;
  }

  /**
   * Deduct credits for an operation
   */
  async deduct(
    userId: string,
    amount: number,
    reason: string,
    _jobId?: string
  ): Promise<{ success: boolean; balanceAfter?: number; error?: string }> {
    // Check for admin (unlimited credits)
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (user?.role === 'ADMIN') {
      logger.info('Admin user - skipping credit deduction', { userId, amount });
      return { success: true, balanceAfter: -1 }; // -1 indicates unlimited
    }

    const result = await deductCredits(userId, amount, reason);
    return { success: true, balanceAfter: result.balanceAfter };
  }

  /**
   * Refund credits (failed job, cancellation, etc.)
   */
  async refund(
    userId: string,
    amount: number,
    reason: string,
    _jobId?: string
  ): Promise<{ success: boolean; balanceAfter?: number; error?: string }> {
    const result = await refundCredits(userId, amount, reason);
    return { success: true, balanceAfter: result.balanceAfter };
  }

  /**
   * Add credits (purchase, bonus, referral, etc.)
   */
  async add(
    userId: string,
    amount: number,
    reason: string,
    _metadata?: Record<string, unknown>
  ): Promise<{ success: boolean; balanceAfter?: number; error?: string }> {
    const result = await addCredits(userId, amount, reason);
    return { success: true, balanceAfter: result.balanceAfter };
  }

  /**
   * Reserve credits for a pending operation
   */
  async reserve(
    userId: string,
    amount: number,
    jobId: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      await withTransaction(async (tx) => {
        // Check available credits
        const user = await tx.user.findUnique({
          where: { id: userId },
          select: { credits: true },
        });

        if (!user) {
          throw new Error('User not found');
        }

        if (user.credits < amount) {
          throw new Error('Insufficient credits');
        }

        // Update job inputData with reserved credits info (metadata workaround)
        await tx.job.update({
          where: { id: jobId },
          data: {
            inputData: {
              creditCost: amount,
              reserved: true,
              reservedAt: new Date().toISOString(),
            },
          },
        });
      });

      logger.info('Credits reserved', { userId, amount, jobId });
      return { success: true };
    } catch (error) {
      logger.error('Failed to reserve credits', { userId, amount, jobId, error });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Commit reserved credits (deduct after successful operation)
   */
  async commitReservation(
    userId: string,
    jobId: string,
    reason: string
  ): Promise<{ success: boolean; balanceAfter?: number; error?: string }> {
    try {
      const result = await withTransaction(async (tx) => {
        // Get reserved amount from job
        const job = await tx.job.findUnique({
          where: { id: jobId },
        });

        if (!job) {
          throw new Error('Job not found');
        }

        const inputData = job.inputData as Record<string, unknown> | null;
        const amount = (inputData?.creditCost as number) || 0;

        if (!amount) {
          throw new Error('No credits reserved for this job');
        }

        // Deduct credits
        const user = await tx.user.update({
          where: { id: userId },
          data: { credits: { decrement: amount } },
          select: { credits: true },
        });

        // Create transaction record
        await tx.transaction.create({
          data: {
            userId,
            type: 'DEBIT',
            amount,
            reason: `${reason} [Job: ${jobId}]`,
            balanceAfter: user.credits,
          },
        });

        // Update job inputData
        await tx.job.update({
          where: { id: jobId },
          data: {
            inputData: {
              ...(inputData || {}),
              reserved: false,
              committedAt: new Date().toISOString(),
            },
          },
        });

        return { balanceAfter: user.credits, amount };
      });

      logger.info('Credit reservation committed', { userId, jobId, amount: result.amount });
      return { success: true, balanceAfter: result.balanceAfter };
    } catch (error) {
      logger.error('Failed to commit credit reservation', { userId, jobId, error });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Release reserved credits (cancel reservation)
   */
  async releaseReservation(
    userId: string,
    jobId: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      await withTransaction(async (tx) => {
        const job = await tx.job.findUnique({
          where: { id: jobId },
        });

        if (!job) {
          throw new Error('Job not found');
        }

        const inputData = job.inputData as Record<string, unknown> | null;

        // Clear reservation
        await tx.job.update({
          where: { id: jobId },
          data: {
            inputData: {
              ...(inputData || {}),
              reserved: false,
              releasedAt: new Date().toISOString(),
            },
          },
        });
      });

      logger.info('Credit reservation released', { userId, jobId });
      return { success: true };
    } catch (error) {
      logger.error('Failed to release credit reservation', { userId, jobId, error });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get credit history for a user
   */
  async getHistory(
    userId: string,
    options: {
      limit?: number;
      offset?: number;
      type?: 'CREDIT' | 'DEBIT';
      startDate?: Date;
      endDate?: Date;
    } = {}
  ): Promise<{ transactions: CreditHistory[]; total: number }> {
    const { limit = 20, offset = 0, type, startDate, endDate } = options;

    const where: Prisma.TransactionWhereInput = {
      userId,
      ...(type && { type }),
      ...(startDate && { createdAt: { gte: startDate } }),
      ...(endDate && { createdAt: { lte: endDate } }),
    };

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
        select: {
          id: true,
          type: true,
          amount: true,
          reason: true,
          balanceAfter: true,
          createdAt: true,
        },
      }),
      prisma.transaction.count({ where }),
    ]);

    return { transactions, total };
  }

  /**
   * Get credit usage statistics
   */
  async getUsageStats(userId: string, days: number = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const [credits, debits, dailyUsage] = await Promise.all([
      // Total credits
      prisma.transaction.aggregate({
        where: {
          userId,
          type: 'CREDIT',
          createdAt: { gte: since },
        },
        _sum: { amount: true },
        _count: true,
      }),

      // Total debits
      prisma.transaction.aggregate({
        where: {
          userId,
          type: 'DEBIT',
          createdAt: { gte: since },
        },
        _sum: { amount: true },
        _count: true,
      }),

      // Daily usage
      prisma.$queryRaw<Array<{ date: string; total: number }>>`
        SELECT DATE(createdAt) as date, SUM(amount) as total
        FROM Transaction
        WHERE userId = ${userId}
          AND type = 'DEBIT'
          AND createdAt >= ${since}
        GROUP BY DATE(createdAt)
        ORDER BY date DESC
      `,
    ]);

    return {
      period: `${days} days`,
      credits: {
        total: credits._sum.amount || 0,
        count: credits._count,
      },
      debits: {
        total: debits._sum.amount || 0,
        count: debits._count,
      },
      net: (credits._sum.amount || 0) - (debits._sum.amount || 0),
      dailyUsage,
    };
  }

  /**
   * Apply bonus credits (signup, referral, promotion, etc.)
   */
  async applyBonus(
    userId: string,
    bonusType: 'signup' | 'referral' | 'promotion' | 'loyalty',
    customAmount?: number
  ): Promise<{ success: boolean; amount: number; error?: string }> {
    const bonusAmounts = {
      signup: 10,
      referral: 20,
      promotion: 50,
      loyalty: 30,
    };

    const amount = customAmount || bonusAmounts[bonusType];
    const reason = `${bonusType.charAt(0).toUpperCase() + bonusType.slice(1)} bonus`;

    const result = await this.add(userId, amount, reason, { bonusType });

    return {
      success: result.success,
      amount,
      error: result.error,
    };
  }

  /**
   * Transfer credits between users
   */
  async transfer(
    fromUserId: string,
    toUserId: string,
    amount: number,
    reason?: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      await withTransaction(async (tx) => {
        // Check sender balance
        const sender = await tx.user.findUnique({
          where: { id: fromUserId },
          select: { credits: true },
        });

        if (!sender || sender.credits < amount) {
          throw new Error('Insufficient credits');
        }

        // Deduct from sender
        const updatedSender = await tx.user.update({
          where: { id: fromUserId },
          data: { credits: { decrement: amount } },
          select: { credits: true },
        });

        // Add to receiver
        const updatedReceiver = await tx.user.update({
          where: { id: toUserId },
          data: { credits: { increment: amount } },
          select: { credits: true },
        });

        // Create transaction records
        await tx.transaction.createMany({
          data: [
            {
              userId: fromUserId,
              type: 'DEBIT',
              amount,
              reason: reason || `Transfer to user ${toUserId}`,
              balanceAfter: updatedSender.credits,
            },
            {
              userId: toUserId,
              type: 'CREDIT',
              amount,
              reason: reason || `Transfer from user ${fromUserId}`,
              balanceAfter: updatedReceiver.credits,
            },
          ],
        });
      });

      logger.info('Credits transferred', { fromUserId, toUserId, amount });
      return { success: true };
    } catch (error) {
      logger.error('Credit transfer failed', { fromUserId, toUserId, amount, error });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get credit packages available for purchase
   */
  getPackages() {
    return CREDIT_PACKAGES;
  }

  /**
   * Validate a purchase and add credits
   */
  async processPurchase(
    userId: string,
    packageId: string,
    paymentIntentId: string
  ): Promise<{ success: boolean; credits?: number; error?: string }> {
    const pkg = CREDIT_PACKAGES.find((p) => p.id === packageId);

    if (!pkg) {
      return { success: false, error: 'Invalid package' };
    }

    const result = await this.add(userId, pkg.credits, `Purchased ${pkg.name}`, {
      packageId,
      paymentIntentId,
      price: pkg.price,
    });

    return {
      success: result.success,
      credits: result.success ? pkg.credits : undefined,
      error: result.error,
    };
  }
}

export const creditService = new CreditService();
