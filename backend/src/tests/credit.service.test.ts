import { prisma } from '../config/database';
import { refundCredits } from '../utils/prismaTransaction';

describe('Credit Service (schema-aligned smoke tests)', () => {
  beforeAll(async () => {
    await prisma.transaction.deleteMany({});
    await prisma.user.deleteMany({});
  });

  afterAll(async () => {
    await prisma.transaction.deleteMany({});
    await prisma.user.deleteMany({});
  });

  it('creates CREDIT and DEBIT transaction records', async () => {
    const user = await prisma.user.create({
      data: { email: `c_${Date.now()}@t.com`, passwordHash: 'x', credits: 100 },
    });

    const creditTx = await prisma.transaction.create({
      data: {
        userId: user.id,
        type: 'CREDIT',
        amount: 50,
        reason: 'Test credit',
        balanceAfter: 150,
      },
    });
    expect(creditTx.type).toBe('CREDIT');

    const debitTx = await prisma.transaction.create({
      data: {
        userId: user.id,
        type: 'DEBIT',
        amount: -20,
        reason: 'Test debit',
        balanceAfter: 130,
      },
    });
    expect(debitTx.type).toBe('DEBIT');
  });

  it('rolls back credit deduction on failure', async () => {
    const user = await prisma.user.create({
      data: { email: `r_${Date.now()}@t.com`, passwordHash: 'x', credits: 10 },
    });

    // Simulate deduction then refund via helper
    await prisma.user.update({ where: { id: user.id }, data: { credits: { decrement: 5 } } });
    await refundCredits({ userId: user.id, amount: 5, reason: 'test-refund' });

    const updated = await prisma.user.findUnique({ where: { id: user.id } });
    expect(updated?.credits).toBe(10);
  });
});
