/**
 * Prisma Transaction Utilities
 * 
 * Provides transaction wrapper with retry on deadlock.
 * 
 * @module utils/prismaTransaction
 */

import { PrismaClient, Prisma } from '@prisma/client';
import { logger } from './logger';

const prisma = new PrismaClient();

// ============================================
// TYPES
// ============================================

export interface TransactionOptions {
  maxRetries?: number;
  retryDelay?: number;
  timeout?: number;
}

const DEFAULT_OPTIONS: Required<TransactionOptions> = {
  maxRetries: 3,
  retryDelay: 100,
  timeout: 30000
};

// ============================================
// TRANSACTION WRAPPER
// ============================================

/**
 * Executes a transaction with retry on deadlock.
 * Uses exponential backoff for retries.
 */
export async function withTransaction<T>(
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
  options: TransactionOptions = {}
): Promise<T> {
  const { maxRetries, retryDelay, timeout } = { ...DEFAULT_OPTIONS, ...options };
  
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await prisma.$transaction(fn, {
        timeout,
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable
      });
      
      return result;
      
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      
      // Check if it's a deadlock error
      if (isDeadlockError(error)) {
        if (attempt < maxRetries) {
          const delay = retryDelay * Math.pow(2, attempt);
          logger.warn('Transaction deadlock, retrying', {
            attempt: attempt + 1,
            maxRetries,
            delay
          });
          await sleep(delay);
          continue;
        }
      }
      
      // Not a deadlock or max retries reached
      throw error;
    }
  }
  
  throw lastError || new Error('Transaction failed');
}

/**
 * Checks if an error is a deadlock error.
 */
function isDeadlockError(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    // P2034 is the deadlock error code
    return error.code === 'P2034';
  }
  
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    return message.includes('deadlock') || message.includes('lock wait timeout');
  }
  
  return false;
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ============================================
// CREDIT OPERATIONS
// ============================================

/**
 * Deducts credits from a user.
 */
export async function deductCredits(
  userId: string,
  amount: number,
  reason: string
): Promise<{ balanceAfter: number }> {
  return withTransaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: userId },
      data: { credits: { decrement: amount } }
    });
    
    if (user.credits < 0) {
      throw new Error('Insufficient credits');
    }
    
    await tx.creditTransaction.create({
      data: {
        userId,
        amount: -amount,
        type: 'purchase',
        status: 'completed',
        metadata: { reason }
      }
    });
    
    return { balanceAfter: user.credits };
  });
}

/**
 * Refunds credits to a user.
 */
export async function refundCredits(
  userId: string,
  amount: number,
  reason: string
): Promise<{ balanceAfter: number }> {
  return withTransaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: userId },
      data: { credits: { increment: amount } }
    });
    
    await tx.creditTransaction.create({
      data: {
        userId,
        amount,
        type: 'refund',
        status: 'completed',
        metadata: { reason }
      }
    });
    
    return { balanceAfter: user.credits };
  });
}

/**
 * Adds credits to a user.
 */
export async function addCredits(
  userId: string,
  amount: number,
  reason: string
): Promise<{ balanceAfter: number }> {
  return withTransaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: userId },
      data: { credits: { increment: amount } }
    });
    
    await tx.creditTransaction.create({
      data: {
        userId,
        amount,
        type: 'purchase',
        status: 'completed',
        metadata: { reason }
      }
    });
    
    return { balanceAfter: user.credits };
  });
}

/**
 * Creates a job with credit deduction in a single transaction.
 */
export async function createJobWithCreditDeduction(
  userId: string,
  jobData: {
    type: string;
    prompt: string;
    provider: string;
    creditCost: number;
    requestId?: string;
  }
): Promise<{ jobId: string; balanceAfter: number }> {
  return withTransaction(async (tx) => {
    // Check and deduct credits
    const user = await tx.user.update({
      where: { id: userId },
      data: { credits: { decrement: jobData.creditCost } }
    });
    
    if (user.credits < 0) {
      throw new Error('Insufficient credits');
    }
    
    // Create job
    const job = await tx.job.create({
      data: {
        userId,
        type: jobData.type as any,
        status: 'PENDING',
        prompt: jobData.prompt,
        metadata: {
          provider: jobData.provider,
          creditCost: jobData.creditCost,
          requestId: jobData.requestId
        }
      }
    });
    
    // Record transaction
    await tx.creditTransaction.create({
      data: {
        userId,
        amount: -jobData.creditCost,
        type: 'purchase',
        status: 'completed',
        metadata: {
          jobId: job.id,
          reason: `Job created: ${jobData.type}`
        }
      }
    });
    
    return { jobId: job.id, balanceAfter: user.credits };
  });
}

/**
 * Completes a job with result storage.
 */
export async function completeJobWithResult(
  jobId: string,
  resultData: Record<string, unknown>
): Promise<void> {
  await prisma.job.update({
    where: { id: jobId },
    data: {
      status: 'COMPLETED',
      completedAt: new Date(),
      resultData: resultData as Prisma.InputJsonValue
    }
  });
}

/**
 * Fails a job and refunds credits.
 */
export async function failJobWithRefund(
  jobId: string,
  userId: string,
  creditCost: number,
  reason: string
): Promise<{ balanceAfter: number }> {
  return withTransaction(async (tx) => {
    // Refund credits
    const user = await tx.user.update({
      where: { id: userId },
      data: { credits: { increment: creditCost } }
    });
    
    // Update job
    await tx.job.update({
      where: { id: jobId },
      data: {
        status: 'FAILED',
        error: reason,
        completedAt: new Date()
      }
    });
    
    // Record refund
    await tx.creditTransaction.create({
      data: {
        userId,
        amount: creditCost,
        type: 'refund',
        status: 'completed',
        metadata: {
          jobId,
          reason,
          balanceAfter: user.credits
        }
      }
    });
    
    return { balanceAfter: user.credits };
  });
}

export default { withTransaction, createJobWithCreditDeduction, completeJobWithResult, failJobWithRefund };
