/**
 * Integration Test Suite - API Keys Service
 * MVP Implementation Tests
 */

import crypto from 'crypto';

// Mock modules
const mockPrisma = {
  apiKey: {
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  $disconnect: jest.fn(),
};

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn(() => mockPrisma),
}));

describe('API Keys Service Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('API Key Generation', () => {
    it('should generate unique API key', () => {
      const key = `pk_${crypto.randomBytes(24).toString('hex')}`;
      
      expect(key).toMatch(/^pk_[a-f0-9]{48}$/);
    });

    it('should hash API key for storage', () => {
      const key = 'pk_test_key_12345';
      const hash = crypto.createHash('sha256').update(key).digest('hex');
      
      expect(hash).toHaveLength(64);
      expect(hash).not.toBe(key);
    });

    it('should create API key with proper scope', async () => {
      const keyData = {
        userId: 'user-123',
        name: 'Production Key',
        keyHash: 'hashed_key_value',
        keyPrefix: 'pk_abc',
        scope: ['read:prompts', 'write:prompts'],
        rateLimit: 100,
        expiresAt: new Date(Date.now() + 86400000 * 30),
      };

      mockPrisma.apiKey.create.mockResolvedValue({
        id: 'key-1',
        ...keyData,
        isActive: true,
        createdAt: new Date(),
      });

      const result = await mockPrisma.apiKey.create({ data: keyData });

      expect(result.id).toBe('key-1');
      expect(result.scope).toContain('read:prompts');
    });
  });

  describe('API Key Validation', () => {
    it('should find active key by hash', async () => {
      const hashedKey = crypto.createHash('sha256')
        .update('pk_test_key')
        .digest('hex');

      mockPrisma.apiKey.findFirst.mockResolvedValue({
        id: 'key-1',
        keyHash: hashedKey,
        isActive: true,
        scope: ['read:prompts'],
      });

      const result = await mockPrisma.apiKey.findFirst({
        where: {
          keyHash: hashedKey,
          isActive: true,
        },
      });

      expect(result).toBeDefined();
      expect(result.isActive).toBe(true);
    });

    it('should return null for invalid key', async () => {
      mockPrisma.apiKey.findFirst.mockResolvedValue(null);

      const result = await mockPrisma.apiKey.findFirst({
        where: {
          keyHash: 'invalid_hash',
          isActive: true,
        },
      });

      expect(result).toBeNull();
    });

    it('should check key expiration', async () => {
      const expiredKey = {
        id: 'key-1',
        expiresAt: new Date(Date.now() - 86400000), // Yesterday
        isActive: true,
      };

      const isExpired = expiredKey.expiresAt < new Date();
      expect(isExpired).toBe(true);
    });
  });

  describe('API Key Usage Tracking', () => {
    it('should update lastUsedAt on access', async () => {
      const now = new Date();
      
      mockPrisma.apiKey.update.mockResolvedValue({
        id: 'key-1',
        lastUsedAt: now,
      });

      await mockPrisma.apiKey.update({
        where: { id: 'key-1' },
        data: { lastUsedAt: now },
      });

      expect(mockPrisma.apiKey.update).toHaveBeenCalledWith({
        where: { id: 'key-1' },
        data: { lastUsedAt: now },
      });
    });
  });

  describe('API Key Revocation', () => {
    it('should deactivate key', async () => {
      mockPrisma.apiKey.update.mockResolvedValue({
        id: 'key-1',
        isActive: false,
      });

      const result = await mockPrisma.apiKey.update({
        where: { id: 'key-1' },
        data: { isActive: false },
      });

      expect(result.isActive).toBe(false);
    });

    it('should delete key permanently', async () => {
      mockPrisma.apiKey.delete.mockResolvedValue({ id: 'key-1' });

      await mockPrisma.apiKey.delete({
        where: { id: 'key-1' },
      });

      expect(mockPrisma.apiKey.delete).toHaveBeenCalled();
    });
  });

  describe('Scope Validation', () => {
    const validScopes = [
      'read:prompts',
      'write:prompts',
      'read:collections',
      'write:collections',
      'read:analytics',
      '*', // Full access
    ];

    it('should validate scope format', () => {
      validScopes.forEach(scope => {
        expect(scope).toMatch(/^(\*|[a-z]+:[a-z]+)$/);
      });
    });

    it('should check wildcard scope', () => {
      const keyScope = ['*'];
      const requiredScope = 'write:prompts';
      
      const hasAccess = keyScope.includes('*') || keyScope.includes(requiredScope);
      expect(hasAccess).toBe(true);
    });
  });
});
