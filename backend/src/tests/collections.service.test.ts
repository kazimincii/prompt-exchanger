import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('Collections Service', () => {
  let testUserId: string;
  let testCollectionId: string;

  beforeAll(async () => {
    const user = await prisma.user.create({
      data: {
        email: 'collection-test@example.com',
        passwordHash: 'hashed',
      },
    });
    testUserId = user.id;
  });

  afterAll(async () => {
    await prisma.collection.deleteMany({ where: { userId: testUserId } });
    await prisma.user.delete({ where: { id: testUserId } });
    await prisma.$disconnect();
  });

  it('should create a collection', async () => {
    const collection = await prisma.collection.create({
      data: {
        name: 'Test Collection',
        description: 'Test description',
        userId: testUserId,
      },
    });

    testCollectionId = collection.id;

    expect(collection.name).toBe('Test Collection');
    expect(collection.userId).toBe(testUserId);
  });

  it('should list user collections', async () => {
    const collections = await prisma.collection.findMany({
      where: { userId: testUserId },
    });

    expect(collections.length).toBeGreaterThan(0);
    expect(collections[0].userId).toBe(testUserId);
  });

  it('should update collection', async () => {
    const updated = await prisma.collection.update({
      where: { id: testCollectionId },
      data: { name: 'Updated Collection' },
    });

    expect(updated.name).toBe('Updated Collection');
  });

  it('should delete collection', async () => {
    await prisma.collection.delete({ where: { id: testCollectionId } });

    const deleted = await prisma.collection.findUnique({ where: { id: testCollectionId } });
    expect(deleted).toBeNull();
  });
});
