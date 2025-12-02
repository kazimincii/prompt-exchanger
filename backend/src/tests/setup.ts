import { PrismaClient } from '@prisma/client';

// ============================================
// TEST SETUP
// ============================================

const prisma = new PrismaClient();

/**
 * Clean up database before tests
 */
export async function cleanupDatabase() {
  // Delete in correct order (respect foreign key constraints)
  await prisma.auditLog.deleteMany({});
  await prisma.templateLike.deleteMany({});
  await prisma.promptHistory.deleteMany({});
  await prisma.image.deleteMany({});
  await prisma.video.deleteMany({});
  await prisma.transaction.deleteMany({});
  await prisma.job.deleteMany({});
  await prisma.template.deleteMany({});
  await prisma.refreshToken.deleteMany({});
  await prisma.user.deleteMany({});
}

/**
 * Create test user
 */
export async function createTestUser(email: string, password: string = 'Test1234!') {
  const bcrypt = require('bcrypt');
  const passwordHash = await bcrypt.hash(password, 10);

  return await prisma.user.create({
    data: {
      email,
      username: email.split('@')[0],
      passwordHash,
      credits: 1000,
      isEmailVerified: true,
    },
  });
}

/**
 * Generate JWT token for test user
 */
export function generateTestToken(userId: string, email: string): string {
  const jwt = require('jsonwebtoken');
  return jwt.sign(
    { userId, email, role: 'USER' },
    process.env.JWT_ACCESS_SECRET || 'test-secret',
    { expiresIn: '1h' }
  );
}

/**
 * Setup test environment
 */
export async function setupTests() {
  // Set test environment
  process.env.NODE_ENV = 'test';
  process.env.JWT_ACCESS_SECRET = 'test-secret-key-for-testing-only-min-32-chars';
  process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-key-for-testing-only-min-32-chars';

  await cleanupDatabase();
}

/**
 * Teardown test environment
 */
export async function teardownTests() {
  await cleanupDatabase();
  await prisma.$disconnect();
}

export { prisma };
/* eslint-disable @typescript-eslint/no-var-requires */
