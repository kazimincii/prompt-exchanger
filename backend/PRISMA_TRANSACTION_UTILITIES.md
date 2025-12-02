# Prisma Transaction Utilities Documentation

## Overview

The Prisma transaction utilities provide a robust, reusable set of functions for handling database transactions with automatic retry logic, credit operations, and common transaction patterns.

**Location**: `backend/src/utils/prismaTransaction.ts`

---

## Core Utilities

### 1. `withTransaction()`

Execute any function within a Prisma transaction with automatic retry on retryable errors.

**Signature**:
```typescript
async function withTransaction<T>(
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
  options?: TransactionOptions
): Promise<T>
```

**Options**:
- `maxRetries` (default: 3) - Maximum number of retry attempts
- `timeout` (default: 10000ms) - Transaction timeout
- `isolationLevel` - Prisma transaction isolation level

**Features**:
- ✅ Automatic retry on deadlocks and timeouts
- ✅ Exponential backoff (100ms, 200ms, 400ms, etc.)
- ✅ Detailed error logging
- ✅ Retryable error detection

**Example**:
```typescript
const result = await withTransaction(async (tx) => {
  const user = await tx.user.update({
    where: { id: userId },
    data: { credits: { decrement: 10 } },
  });

  const transaction = await tx.transaction.create({
    data: {
      userId,
      type: 'CREDIT_DEDUCTION',
      amount: 10,
      balanceAfter: user.credits,
    },
  });

  return { user, transaction };
}, { maxRetries: 5, timeout: 15000 });
```

---

## Credit Operation Helpers

### 2. `deductCredits()`

Deduct credits from a user with automatic validation and transaction recording.

**Signature**:
```typescript
async function deductCredits(data: CreditDeductionData): Promise<CreditDeductionResult>

interface CreditDeductionData {
  userId: string;
  amount: number;
  reason: string;
  jobId?: string;
  metadata?: any;
}
```

**Features**:
- ✅ Checks user exists
- ✅ Validates sufficient credits
- ✅ Atomic credit deduction
- ✅ Creates transaction record
- ✅ Returns new balance

**Example**:
```typescript
const result = await deductCredits({
  userId: 'user-123',
  amount: 5,
  reason: 'Image generation with FLUX',
  jobId: 'job-456',
  metadata: { provider: 'FLUX', resolution: '1024x1024' },
});

if (result.success) {
  console.log(`Credits deducted. New balance: ${result.balanceAfter}`);
} else {
  console.error(`Failed: ${result.error}`);
}
```

### 3. `refundCredits()`

Refund credits to a user (typically after a failed operation).

**Signature**:
```typescript
async function refundCredits(data: CreditDeductionData): Promise<CreditDeductionResult>
```

**Example**:
```typescript
const result = await refundCredits({
  userId: 'user-123',
  amount: 5,
  reason: 'Refund for failed image generation',
  jobId: 'job-456',
});
```

### 4. `addCredits()`

Add credits to a user (purchases, bonuses, promotions).

**Signature**:
```typescript
async function addCredits(
  userId: string,
  amount: number,
  reason: string,
  metadata?: any
): Promise<CreditDeductionResult>
```

**Example**:
```typescript
const result = await addCredits(
  'user-123',
  100,
  'Credit purchase - Starter Pack',
  { stripePaymentId: 'pi_123', package: 'starter' }
);
```

---

## Common Transaction Patterns

### 5. `createJobWithCreditDeduction()`

Create a job and deduct credits in a single atomic transaction.

**Signature**:
```typescript
async function createJobWithCreditDeduction(
  userId: string,
  jobData: Prisma.JobCreateInput,
  creditCost: number,
  reason: string
)
```

**Features**:
- ✅ Validates user exists
- ✅ Checks sufficient credits
- ✅ Creates job record
- ✅ Deducts credits
- ✅ Creates transaction record
- ✅ All in single atomic transaction

**Example**:
```typescript
const { job, creditsUsed, remainingCredits } = await createJobWithCreditDeduction(
  userId,
  {
    userId,
    type: 'IMAGE_GENERATION',
    status: 'PENDING',
    prompt: 'A beautiful sunset',
    model: 'FLUX',
    aspectRatio: '1024x1024',
    inputData: { width: 1024, height: 1024, quality: 'high' } as any,
  },
  5,
  'Image generation with FLUX'
);
```

**Used in**:
- [imageGeneration.service.ts:68-85](src/services/imageGeneration.service.ts#L68-L85)
- [videoGeneration.service.ts:68-88](src/services/videoGeneration.service.ts#L68-L88)

### 6. `completeJobWithResult()`

Mark a job as completed and create the result (image/video) in a single transaction.

**Signature**:
```typescript
async function completeJobWithResult<T extends 'image' | 'video'>(
  jobId: string,
  resultType: T,
  resultData: T extends 'image' ? Prisma.ImageCreateInput : Prisma.VideoCreateInput
)
```

**Example**:
```typescript
const { job, result } = await completeJobWithResult(
  'job-123',
  'image',
  {
    userId: 'user-123',
    jobId: 'job-123',
    prompt: 'A beautiful sunset',
    model: 'FLUX',
    url: '/uploads/images/sunset.png',
    width: 1024,
    height: 1024,
    aspectRatio: '1024x1024',
  }
);
```

### 7. `failJobWithRefund()`

Mark a job as failed and refund credits in a single atomic transaction.

**Signature**:
```typescript
async function failJobWithRefund(
  jobId: string,
  userId: string,
  creditAmount: number,
  errorMessage: string
)
```

**Features**:
- ✅ Updates job status to FAILED
- ✅ Sets error message
- ✅ Sets completedAt timestamp
- ✅ Refunds credits to user
- ✅ Creates refund transaction record

**Example**:
```typescript
try {
  // ... image generation logic
} catch (error) {
  await failJobWithRefund(
    job.id,
    userId,
    creditCost,
    error instanceof Error ? error.message : 'Unknown error'
  );
  throw error;
}
```

**Used in**:
- [imageGeneration.service.ts:137-142](src/services/imageGeneration.service.ts#L137-L142)
- [videoGeneration.service.ts:144-149](src/services/videoGeneration.service.ts#L144-L149)

---

## Advanced Utilities

### 8. `batchOperation()`

Execute multiple operations in a single transaction.

**Signature**:
```typescript
async function batchOperation<T, R>(
  items: T[],
  operation: (item: T, tx: Prisma.TransactionClient) => Promise<R>,
  options?: TransactionOptions
): Promise<R[]>
```

**Example**:
```typescript
const userIds = ['user-1', 'user-2', 'user-3'];

const results = await batchOperation(
  userIds,
  async (userId, tx) => {
    return await tx.user.update({
      where: { id: userId },
      data: { credits: { increment: 10 } },
    });
  }
);

console.log(`Updated ${results.length} users`);
```

### 9. `conditionalTransaction()`

Execute a transaction only if a condition is met.

**Signature**:
```typescript
async function conditionalTransaction<T>(
  condition: (tx: Prisma.TransactionClient) => Promise<boolean>,
  operation: (tx: Prisma.TransactionClient) => Promise<T>,
  options?: TransactionOptions
): Promise<{ executed: boolean; result?: T }>
```

**Example**:
```typescript
const result = await conditionalTransaction(
  async (tx) => {
    const user = await tx.user.findUnique({ where: { id: userId } });
    return user && user.credits >= 10;
  },
  async (tx) => {
    return await tx.user.update({
      where: { id: userId },
      data: { credits: { decrement: 10 } },
    });
  }
);

if (result.executed) {
  console.log('Credits deducted');
} else {
  console.log('Insufficient credits, transaction skipped');
}
```

---

## Statistics & Reporting

### 10. `getUserTransactionStats()`

Get aggregated transaction statistics for a user.

**Signature**:
```typescript
async function getUserTransactionStats(userId: string, days: number = 30)
```

**Returns**:
```typescript
[
  { type: 'CREDIT_DEDUCTION', totalAmount: 50, count: 10 },
  { type: 'CREDIT_REFUND', totalAmount: 10, count: 2 },
  { type: 'CREDIT_PURCHASE', totalAmount: 100, count: 1 },
]
```

**Example**:
```typescript
const stats = await getUserTransactionStats('user-123', 30);

stats.forEach(stat => {
  console.log(`${stat.type}: ${stat.totalAmount} credits across ${stat.count} transactions`);
});
```

### 11. `getUserRecentTransactions()`

Get recent transactions for a user with job details.

**Signature**:
```typescript
async function getUserRecentTransactions(userId: string, limit: number = 10)
```

**Example**:
```typescript
const transactions = await getUserRecentTransactions('user-123', 20);

transactions.forEach(tx => {
  console.log(`${tx.type}: ${tx.amount} credits - ${tx.reason}`);
  if (tx.job) {
    console.log(`  Job: ${tx.job.type} (${tx.job.status})`);
  }
});
```

---

## Error Handling

### Retryable Errors

The utilities automatically retry on these errors:

**Prisma Error Codes**:
- `P2034` - Transaction conflict
- `P2028` - Transaction API error

**Error Messages**:
- `deadlock`
- `timeout`
- `lock wait timeout`
- `serialization failure`

### Non-Retryable Errors

These errors are thrown immediately without retry:
- Validation errors (user not found, insufficient credits)
- Business logic errors
- Unknown errors

---

## Best Practices

### ✅ DO

1. **Use transaction helpers for credit operations**
   ```typescript
   // Good
   await createJobWithCreditDeduction(userId, jobData, cost, reason);

   // Bad
   await prisma.user.update({ ... });
   await prisma.job.create({ ... });
   await prisma.transaction.create({ ... });
   ```

2. **Always provide descriptive reasons**
   ```typescript
   await deductCredits({
     userId,
     amount: 5,
     reason: 'Image generation with FLUX - 1024x1024 high quality',
   });
   ```

3. **Use metadata for tracking**
   ```typescript
   await addCredits(userId, 100, 'Credit purchase', {
     package: 'starter',
     stripePaymentId: 'pi_123',
     promoCode: 'WELCOME10',
   });
   ```

4. **Handle errors gracefully**
   ```typescript
   const result = await deductCredits({ ... });
   if (!result.success) {
     return res.status(400).json({ error: result.error });
   }
   ```

### ❌ DON'T

1. **Don't manually handle credit operations**
   ```typescript
   // Bad - race conditions possible
   const user = await prisma.user.findUnique({ ... });
   if (user.credits >= cost) {
     await prisma.user.update({ ... });
     await prisma.transaction.create({ ... });
   }
   ```

2. **Don't forget to refund on failure**
   ```typescript
   // Bad - user loses credits on failure
   await deductCredits({ ... });
   try {
     await generateImage();
   } catch (error) {
     throw error; // Credits not refunded!
   }

   // Good
   try {
     await generateImage();
   } catch (error) {
     await failJobWithRefund(jobId, userId, cost, error.message);
     throw error;
   }
   ```

3. **Don't nest transactions**
   ```typescript
   // Bad - can cause deadlocks
   await withTransaction(async (tx1) => {
     await withTransaction(async (tx2) => {
       // Nested transaction
     });
   });
   ```

---

## Migration Guide

### Before (Old Code)
```typescript
// imageGeneration.service.ts (old)
const user = await prisma.user.findUnique({ where: { id: userId } });
if (!user || user.credits < cost) {
  throw new Error('Insufficient credits');
}

const job = await prisma.job.create({ data: { ... } });

const updatedUser = await prisma.user.update({
  where: { id: userId },
  data: { credits: { decrement: cost } },
});

await prisma.transaction.create({
  data: {
    userId,
    type: 'DEBIT',
    amount: cost,
    reason: 'Image generation',
    balanceAfter: updatedUser.credits,
  },
});
```

### After (New Code)
```typescript
// imageGeneration.service.ts (new)
import { createJobWithCreditDeduction, failJobWithRefund } from '../utils/prismaTransaction';

const { job, remainingCredits } = await createJobWithCreditDeduction(
  userId,
  { userId, type: 'IMAGE_GENERATION', ... },
  cost,
  'Image generation with FLUX'
);

try {
  // ... generation logic
} catch (error) {
  await failJobWithRefund(job.id, userId, cost, error.message);
  throw error;
}
```

**Benefits**:
- ✅ 50% less code
- ✅ Atomic transactions (no race conditions)
- ✅ Automatic retry on deadlocks
- ✅ Consistent error handling
- ✅ Better logging
- ✅ Automatic refunds on failure

---

## Testing

### Unit Tests
```typescript
import { deductCredits, refundCredits } from '../utils/prismaTransaction';

describe('Credit Operations', () => {
  it('should deduct credits successfully', async () => {
    const result = await deductCredits({
      userId: testUser.id,
      amount: 5,
      reason: 'Test deduction',
    });

    expect(result.success).toBe(true);
    expect(result.balanceAfter).toBe(95); // Started with 100
  });

  it('should fail when insufficient credits', async () => {
    const result = await deductCredits({
      userId: testUser.id,
      amount: 1000,
      reason: 'Test deduction',
    });

    expect(result.success).toBe(false);
    expect(result.error).toBe('Insufficient credits');
  });
});
```

### Integration Tests
```typescript
it('should refund credits on job failure', async () => {
  const initialCredits = 100;

  const { job } = await createJobWithCreditDeduction(
    userId,
    jobData,
    10,
    'Test job'
  );

  await failJobWithRefund(job.id, userId, 10, 'Test failure');

  const user = await prisma.user.findUnique({ where: { id: userId } });
  expect(user.credits).toBe(initialCredits); // Credits refunded
});
```

---

## Performance Considerations

### Transaction Timeout

Default timeout is **10 seconds**. For long-running operations:

```typescript
await withTransaction(async (tx) => {
  // Long operation
}, { timeout: 30000 }); // 30 seconds
```

### Retry Backoff

Exponential backoff prevents thundering herd:
- Attempt 1: 100ms delay
- Attempt 2: 200ms delay
- Attempt 3: 400ms delay

### Lock Contention

Avoid lock contention by:
1. Keeping transactions short
2. Using optimistic locking where possible
3. Ordering operations consistently
4. Using appropriate isolation levels

---

## Monitoring & Logging

All transaction operations are logged with:

```typescript
logger.info('Credits deducted successfully', {
  userId,
  amount,
  balanceAfter,
});

logger.error('Failed to deduct credits', {
  userId,
  amount,
  error: error.message,
});

logger.warn('Transaction failed, retrying (1/3)', {
  error: error.message,
  attempt,
});
```

View logs with:
```bash
# Development
npm run dev

# Production
pm2 logs flux-ai-backend
```

---

## Related Documentation

- [Prisma Transactions](https://www.prisma.io/docs/concepts/components/prisma-client/transactions)
- [Error Handling Guide](./ERROR_HANDLING.md)
- [Credit System](./CREDIT_SYSTEM.md)
- [Job Queue System](./JOB_QUEUE.md)

---

## Support

For questions or issues:
1. Check the examples in this documentation
2. Review existing usage in `imageGeneration.service.ts` and `videoGeneration.service.ts`
3. Check logs for detailed error messages
4. Open an issue on GitHub

---

## Changelog

### v1.0.0 (2025-01-27)
- ✅ Initial implementation
- ✅ Core transaction helpers
- ✅ Credit operation utilities
- ✅ Common transaction patterns
- ✅ Automatic retry logic
- ✅ Comprehensive documentation
- ✅ Migration of image and video services
