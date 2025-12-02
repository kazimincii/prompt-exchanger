import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();

describe('API Keys Service', () => {
  let testUserId: string;
  let testApiKey: string;

  beforeAll(async () => {
    const user = await prisma.user.create({
      data: {
        email: 'apikey-test@example.com',
        passwordHash: 'hashed',
      },
    });
    testUserId = user.id;
  });

  afterAll(async () => {
    await prisma.apiKey.deleteMany({ where: { userId: testUserId } });
    await prisma.user.delete({ where: { id: testUserId } });
    await prisma.$disconnect();
  });

  it('should generate API key', () => {
    testApiKey = `sk_test_${crypto.randomBytes(32).toString('hex')}`;
    expect(testApiKey).toMatch(/^sk_test_/);
    expect(testApiKey.length).toBe(72);
  });

  it('should create API key record', async () => {
    const apiKey = await prisma.apiKey.create({
      data: {
        key: testApiKey,
        name: 'Test Key',
        userId: testUserId,
        secret: 'test-secret-hash',
        scopes: ['read:images'],
        isActive: true,
      },
    });

    expect(apiKey.key).toBe(testApiKey);
    expect(apiKey.isActive).toBe(true);
  });

  it('should validate API key', async () => {
    const found = await prisma.apiKey.findUnique({
      where: { key: testApiKey },
    });

    expect(found).not.toBeNull();
    expect(found?.userId).toBe(testUserId);
  });

  it('should track API key usage', async () => {
    await prisma.apiKey.update({
      where: { key: testApiKey },
      data: {
        lastUsedAt: new Date(),
      },
    });

    const updated = await prisma.apiKey.findUnique({
      where: { key: testApiKey },
    });

    expect(updated?.lastUsedAt).not.toBeNull();
  });

  it('should revoke API key', async () => {
    await prisma.apiKey.update({
      where: { key: testApiKey },
      data: { isActive: false },
    });

    const revoked = await prisma.apiKey.findUnique({
      where: { key: testApiKey },
    });

    expect(revoked?.isActive).toBe(false);
  });
});
