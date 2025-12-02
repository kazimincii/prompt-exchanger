import { prisma, setupTests, teardownTests, cleanupDatabase } from './setup';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

// Import Jest globals
import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';

// ============================================
// AUTH SERVICE TESTS
// ============================================

describe('Auth Service', () => {
  beforeAll(async () => {
    await setupTests();
  });

  afterAll(async () => {
    await teardownTests();
  });

  beforeEach(async () => {
    await cleanupDatabase();
  });

  describe('User Registration', () => {
    it('should create a new user with hashed password', async () => {
      const email = 'test@example.com';
      const password = 'Test1234!';
      const passwordHash = await bcrypt.hash(password, 10);

      const user = await prisma.user.create({
        data: {
          email,
          username: 'testuser',
          passwordHash,
          credits: 100,
        },
      });

      expect(user).toBeDefined();
      expect(user.email).toBe(email);
      expect(user.passwordHash).not.toBe(password);
      expect(await bcrypt.compare(password, user.passwordHash)).toBe(true);
    });

    it('should not allow duplicate emails', async () => {
      const email = 'duplicate@example.com';
      const passwordHash = await bcrypt.hash('Test1234!', 10);

      await prisma.user.create({
        data: {
          email,
          username: 'user1',
          passwordHash,
          credits: 100,
        },
      });

      await expect(
        prisma.user.create({
          data: {
            email,
            username: 'user2',
            passwordHash,
            credits: 100,
          },
        })
      ).rejects.toThrow();
    });

    it('should not allow duplicate usernames', async () => {
      const username = 'sameusername';
      const passwordHash = await bcrypt.hash('Test1234!', 10);

      await prisma.user.create({
        data: {
          email: 'user1@example.com',
          username,
          passwordHash,
          credits: 100,
        },
      });

      await expect(
        prisma.user.create({
          data: {
            email: 'user2@example.com',
            username,
            passwordHash,
            credits: 100,
          },
        })
      ).rejects.toThrow();
    });
  });

  describe('Password Validation', () => {
    it('should validate correct password', async () => {
      const password = 'CorrectPassword123!';
      const hash = await bcrypt.hash(password, 10);

      const isValid = await bcrypt.compare(password, hash);
      expect(isValid).toBe(true);
    });

    it('should reject incorrect password', async () => {
      const password = 'CorrectPassword123!';
      const hash = await bcrypt.hash(password, 10);

      const isValid = await bcrypt.compare('WrongPassword', hash);
      expect(isValid).toBe(false);
    });
  });

  describe('JWT Token Generation', () => {
    const secret = 'test-secret-key-for-testing-only-min-32-chars';

    it('should generate valid access token', () => {
      const payload = { userId: '123', email: 'test@example.com', role: 'USER' };
      const token = jwt.sign(payload, secret, { expiresIn: '1h' });

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');

      const decoded = jwt.verify(token, secret) as typeof payload;
      expect(decoded.userId).toBe(payload.userId);
      expect(decoded.email).toBe(payload.email);
    });

    it('should reject expired tokens', async () => {
      const payload = { userId: '123', email: 'test@example.com' };
      const token = jwt.sign(payload, secret, { expiresIn: '1ms' });

      // Wait for token to expire
      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(() => jwt.verify(token, secret)).toThrow();
    });

    it('should reject tokens with invalid signature', () => {
      const payload = { userId: '123', email: 'test@example.com' };
      const token = jwt.sign(payload, secret);

      expect(() => jwt.verify(token, 'wrong-secret-key-different-from-original')).toThrow();
    });
  });

  describe('Refresh Token', () => {
    it('should create refresh token for user', async () => {
      const passwordHash = await bcrypt.hash('Test1234!', 10);
      const user = await prisma.user.create({
        data: {
          email: 'refresh@example.com',
          username: 'refreshuser',
          passwordHash,
          credits: 100,
        },
      });

      const refreshToken = await prisma.refreshToken.create({
        data: {
          token: 'test-refresh-token-hash',
          userId: user.id,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        },
      });

      expect(refreshToken).toBeDefined();
      expect(refreshToken.userId).toBe(user.id);
    });

    it('should delete refresh token on logout', async () => {
      const passwordHash = await bcrypt.hash('Test1234!', 10);
      const user = await prisma.user.create({
        data: {
          email: 'logout@example.com',
          username: 'logoutuser',
          passwordHash,
          credits: 100,
        },
      });

      await prisma.refreshToken.create({
        data: {
          token: 'token-to-delete',
          userId: user.id,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });

      await prisma.refreshToken.deleteMany({
        where: { userId: user.id },
      });

      const tokens = await prisma.refreshToken.findMany({
        where: { userId: user.id },
      });

      expect(tokens.length).toBe(0);
    });
  });

  describe('Email Verification', () => {
    it('should mark user as verified', async () => {
      const passwordHash = await bcrypt.hash('Test1234!', 10);
      const user = await prisma.user.create({
        data: {
          email: 'verify@example.com',
          username: 'verifyuser',
          passwordHash,
          credits: 100,
          isEmailVerified: false,
        },
      });

      expect(user.isEmailVerified).toBe(false);

      const updatedUser = await prisma.user.update({
        where: { id: user.id },
        data: { isEmailVerified: true },
      });

      expect(updatedUser.isEmailVerified).toBe(true);
    });
  });
});
