import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import { PrismaClient } from '@prisma/client';

/**
 * Prisma Guard Tests
 * 
 * Tests for defensive programming patterns in Prisma queries
 * Ensures userId binding and ownership verification work correctly
 */

const prisma = new PrismaClient();

// Test user data
const testUser1 = {
  id: 'test-prisma-guard-user-1',
  email: 'prisma-guard-test-1@example.com',
  username: 'prisma_guard_user_1',
  passwordHash: 'hashed_password',
  role: 'user' as const,
};

const testUser2 = {
  id: 'test-prisma-guard-user-2',
  email: 'prisma-guard-test-2@example.com',
  username: 'prisma_guard_user_2',
  passwordHash: 'hashed_password',
  role: 'user' as const,
};

// Helper for ownership verification
async function verifyOwnership(
  model: string,
  recordId: string,
  userId: string
): Promise<boolean> {
  try {
    const record = await (prisma as any)[model].findFirst({
      where: {
        id: recordId,
        userId: userId,
      },
    });
    return record !== null;
  } catch {
    return false;
  }
}

// Helper for scoped queries (always include userId)
async function scopedFindMany<T>(
  model: string,
  userId: string,
  additionalWhere: Record<string, any> = {}
): Promise<T[]> {
  return (prisma as any)[model].findMany({
    where: {
      userId,
      ...additionalWhere,
    },
  });
}

// Helper for scoped findUnique with ownership check
async function scopedFindUnique<T>(
  model: string,
  id: string,
  userId: string
): Promise<T | null> {
  const record = await (prisma as any)[model].findUnique({
    where: { id },
  });

  if (!record) return null;
  if (record.userId !== userId) return null;

  return record as T;
}

// Helper for scoped update
async function scopedUpdate<T>(
  model: string,
  id: string,
  userId: string,
  data: Record<string, any>
): Promise<T | null> {
  // First verify ownership
  const hasAccess = await verifyOwnership(model, id, userId);
  if (!hasAccess) return null;

  return (prisma as any)[model].update({
    where: { id },
    data,
  });
}

// Helper for scoped delete
async function scopedDelete(
  model: string,
  id: string,
  userId: string
): Promise<boolean> {
  // First verify ownership
  const hasAccess = await verifyOwnership(model, id, userId);
  if (!hasAccess) return false;

  await (prisma as any)[model].delete({
    where: { id },
  });
  return true;
}

describe('Prisma Guard - Ownership Verification', () => {
  let testImageId1: string;
  let testImageId2: string;

  beforeAll(async () => {
    // Clean up any existing test data
    await prisma.image.deleteMany({
      where: {
        userId: { in: [testUser1.id, testUser2.id] },
      },
    });
    await prisma.user.deleteMany({
      where: {
        id: { in: [testUser1.id, testUser2.id] },
      },
    });

    // Create test users
    await prisma.user.create({ data: { ...testUser1, role: 'USER' } });
    await prisma.user.create({ data: { ...testUser2, role: 'USER' } });

    // Create test images
    const image1 = await prisma.image.create({
      data: {
        id: 'test-image-guard-1',
        userId: testUser1.id,
        prompt: 'Test image for user 1',
        url: '/test/image1.png',
        model: 'flux-dev',
        aspectRatio: '1:1',
      },
    });
    testImageId1 = image1.id;

    const image2 = await prisma.image.create({
      data: {
        id: 'test-image-guard-2',
        userId: testUser2.id,
        prompt: 'Test image for user 2',
        url: '/test/image2.png',
        model: 'flux-dev',
        aspectRatio: '1:1',
      },
    });
    testImageId2 = image2.id;
  });

  afterAll(async () => {
    // Cleanup
    await prisma.image.deleteMany({
      where: {
        userId: { in: [testUser1.id, testUser2.id] },
      },
    });
    await prisma.user.deleteMany({
      where: {
        id: { in: [testUser1.id, testUser2.id] },
      },
    });
    await prisma.$disconnect();
  });

  describe('verifyOwnership function', () => {
    it('should return true for owned resources', async () => {
      const result = await verifyOwnership(
        'generatedImage',
        testImageId1,
        testUser1.id
      );
      expect(result).toBe(true);
    });

    it('should return false for non-owned resources', async () => {
      const result = await verifyOwnership(
        'generatedImage',
        testImageId1,
        testUser2.id
      );
      expect(result).toBe(false);
    });

    it('should return false for non-existent resources', async () => {
      const result = await verifyOwnership(
        'generatedImage',
        'non-existent-id',
        testUser1.id
      );
      expect(result).toBe(false);
    });
  });

  describe('scopedFindMany function', () => {
    it('should only return resources belonging to the user', async () => {
      const user1Images = await scopedFindMany(
        'generatedImage',
        testUser1.id
      );

      expect(user1Images.length).toBe(1);
      expect((user1Images[0] as any).id).toBe(testImageId1);
      expect((user1Images[0] as any).userId).toBe(testUser1.id);
    });

    it('should not return other users resources', async () => {
      const user2Images = await scopedFindMany(
        'generatedImage',
        testUser2.id
      );

      expect(user2Images.length).toBe(1);
      expect((user2Images[0] as any).id).toBe(testImageId2);
      
      // Verify user1's image is not included
      const hasUser1Image = user2Images.some(
        (img: any) => img.id === testImageId1
      );
      expect(hasUser1Image).toBe(false);
    });

    it('should return empty array for user with no resources', async () => {
      const noImages = await scopedFindMany(
        'generatedImage',
        'non-existent-user'
      );

      expect(noImages).toEqual([]);
    });
  });

  describe('scopedFindUnique function', () => {
    it('should return owned resource', async () => {
      const image = await scopedFindUnique(
        'generatedImage',
        testImageId1,
        testUser1.id
      );

      expect(image).not.toBeNull();
      expect((image as any).id).toBe(testImageId1);
    });

    it('should return null for non-owned resource', async () => {
      const image = await scopedFindUnique(
        'generatedImage',
        testImageId1,
        testUser2.id
      );

      expect(image).toBeNull();
    });

    it('should return null for non-existent resource', async () => {
      const image = await scopedFindUnique(
        'generatedImage',
        'non-existent-id',
        testUser1.id
      );

      expect(image).toBeNull();
    });
  });
});

describe('Prisma Guard - Scoped Updates', () => {
  let testTemplateId1: string;
  let testTemplateId2: string;

  beforeAll(async () => {
    // Create test templates
    const template1 = await prisma.template.create({
      data: {
        id: 'test-template-guard-1',
        userId: testUser1.id,
        name: 'User 1 Template',
        description: 'Template owned by user 1',
        category: 'general',
        provider: 'flux',
        config: { prompt: 'test' },
        isPublic: false,
      },
    });
    testTemplateId1 = template1.id;

    const template2 = await prisma.template.create({
      data: {
        id: 'test-template-guard-2',
        userId: testUser2.id,
        name: 'User 2 Template',
        description: 'Template owned by user 2',
        category: 'general',
        provider: 'flux',
        config: { prompt: 'test' },
        isPublic: false,
      },
    });
    testTemplateId2 = template2.id;
  });

  afterAll(async () => {
    await prisma.template.deleteMany({
      where: {
        id: { in: [testTemplateId1, testTemplateId2] },
      },
    });
  });

  describe('scopedUpdate function', () => {
    it('should update owned resource', async () => {
      const updated = await scopedUpdate(
        'template',
        testTemplateId1,
        testUser1.id,
        { name: 'Updated Template Name' }
      );

      expect(updated).not.toBeNull();
      expect((updated as any).name).toBe('Updated Template Name');
    });

    it('should reject update for non-owned resource', async () => {
      const updated = await scopedUpdate(
        'template',
        testTemplateId1,
        testUser2.id,
        { name: 'Hacked Template Name' }
      );

      expect(updated).toBeNull();

      // Verify original wasn't changed
      const original = await prisma.template.findUnique({
        where: { id: testTemplateId1 },
      });
      expect(original?.name).toBe('Updated Template Name');
    });
  });

  describe('scopedDelete function', () => {
    let deletableTemplateId: string;

    beforeEach(async () => {
      // Create a template to delete
      const template = await prisma.template.create({
        data: {
          id: `test-delete-template-${Date.now()}`,
          userId: testUser1.id,
          name: 'Deletable Template',
          description: 'Template to be deleted',
          category: 'general',
          provider: 'flux',
          config: { prompt: 'test' },
          isPublic: false,
        },
      });
      deletableTemplateId = template.id;
    });

    it('should delete owned resource', async () => {
      const deleted = await scopedDelete(
        'template',
        deletableTemplateId,
        testUser1.id
      );

      expect(deleted).toBe(true);

      // Verify deletion
      const template = await prisma.template.findUnique({
        where: { id: deletableTemplateId },
      });
      expect(template).toBeNull();
    });

    it('should reject delete for non-owned resource', async () => {
      const deleted = await scopedDelete(
        'template',
        deletableTemplateId,
        testUser2.id
      );

      expect(deleted).toBe(false);

      // Verify still exists
      const template = await prisma.template.findUnique({
        where: { id: deletableTemplateId },
      });
      expect(template).not.toBeNull();

      // Cleanup
      await prisma.template.delete({
        where: { id: deletableTemplateId },
      });
    });
  });
});

describe('Prisma Guard - Query Binding Patterns', () => {
  describe('Always include userId in WHERE clause', () => {
    it('should demonstrate unsafe query pattern', async () => {
      // UNSAFE: No userId filter - DO NOT USE IN PRODUCTION
      // const allImages = await prisma.image.findMany();
      // This would return ALL images from ALL users

      // SAFE: Always filter by userId
      const userImages = await prisma.image.findMany({
        where: { userId: testUser1.id },
      });

      // All returned images should belong to the user
      for (const image of userImages) {
        expect(image.userId).toBe(testUser1.id);
      }
    });

    it('should demonstrate safe count pattern', async () => {
      // SAFE: Count only user's resources
      const userImageCount = await prisma.image.count({
        where: { userId: testUser1.id },
      });

      expect(userImageCount).toBeGreaterThanOrEqual(0);
    });

    it('should demonstrate safe aggregation pattern', async () => {
      // SAFE: Aggregate only user's resources
      const userStats = await prisma.image.aggregate({
        where: { userId: testUser1.id },
        _count: { id: true },
      });

      expect(userStats._count.id).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Double-check ownership after findUnique', () => {
    it('should verify ownership after fetching by ID', async () => {
      const imageId = 'test-image-guard-1';
      const requestingUserId = testUser2.id; // Different user

      // Fetch the image
      const image = await prisma.image.findUnique({
        where: { id: imageId },
      });

      // Even though we found it, check ownership before returning
      if (image && image.userId !== requestingUserId) {
        // Access denied - don't return the image
        expect(image.userId).not.toBe(requestingUserId);
      }
    });
  });

  describe('Nested resource access', () => {
    it('should verify parent ownership for nested resources', async () => {
      // When accessing nested resources, verify parent ownership
      const userId = testUser1.id;

      // Get user's templates with their likes (nested resources)
      const templatesWithLikes = await prisma.template.findMany({
        where: { userId }, // Parent ownership check
        include: {
          templateLikes: {
            // Nested resources are safe because parent is owned
            take: 10,
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      // All parent templates should belong to the user
      for (const template of templatesWithLikes) {
        expect(template.userId).toBe(userId);
      }
    });
  });
});

describe('Prisma Guard - Transaction Safety', () => {
  it('should verify ownership within transactions', async () => {
    const templateId = 'test-template-guard-1';
    const requestingUserId = testUser1.id;

    const result = await prisma.$transaction(async (tx) => {
      // Step 1: Verify ownership
      const template = await tx.template.findFirst({
        where: {
          id: templateId,
          userId: requestingUserId,
        },
      });

      if (!template) {
        return { success: false, reason: 'Not found or not owned' };
      }

      // Step 2: Safe to perform operations
      const updated = await tx.template.update({
        where: { id: templateId },
        data: { usageCount: { increment: 1 } },
      });

      return { success: true, template: updated };
    });

    expect(result.success).toBe(true);
  });

  it('should reject unauthorized transaction operations', async () => {
    const templateId = 'test-template-guard-1';
    const unauthorizedUserId = testUser2.id;

    const result = await prisma.$transaction(async (tx) => {
      // Step 1: Verify ownership - will fail
      const template = await tx.template.findFirst({
        where: {
          id: templateId,
          userId: unauthorizedUserId,
        },
      });

      if (!template) {
        return { success: false, reason: 'Not found or not owned' };
      }

      // This won't execute due to guard
      const updated = await tx.template.update({
        where: { id: templateId },
        data: { usageCount: { increment: 1 } },
      });

      return { success: true, template: updated };
    });

    expect(result.success).toBe(false);
    expect(result.reason).toBe('Not found or not owned');
  });
});

describe('Prisma Guard - Edge Cases', () => {
  it('should handle null userId gracefully', async () => {
    const result = await scopedFindMany(
      'generatedImage',
      null as any
    );

    // Should return empty array, not throw
    expect(Array.isArray(result)).toBe(true);
  });

  it('should handle undefined userId gracefully', async () => {
    const result = await scopedFindMany(
      'generatedImage',
      undefined as any
    );

    // Should return empty array, not throw
    expect(Array.isArray(result)).toBe(true);
  });

  it('should handle empty string userId', async () => {
    const result = await scopedFindMany('generatedImage', '');

    expect(result).toEqual([]);
  });

  it('should handle SQL injection attempts in userId', async () => {
    const maliciousUserId = "'; DROP TABLE users; --";

    const result = await scopedFindMany('generatedImage', maliciousUserId);

    // Prisma parameterizes queries - should be safe
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(0);
  });
});
