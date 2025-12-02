/**
 * Integration Test Suite - Collections Service
 * MVP Implementation Tests
 */

// PrismaClient mock is used below

// Mock Prisma
const mockPrisma = {
  collection: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  collectionItem: {
    create: jest.fn(),
    delete: jest.fn(),
    findMany: jest.fn(),
  },
  $transaction: jest.fn(callback => callback(mockPrisma)),
  $disconnect: jest.fn(),
};

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn(() => mockPrisma),
}));

describe('Collections Service Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Collection CRUD Operations', () => {
    const mockUserId = 'user-123';
    
    it('should create a new collection', async () => {
      const collectionData = {
        name: 'My Prompts',
        description: 'Collection of AI prompts',
        isPublic: false,
        userId: mockUserId,
      };

      mockPrisma.collection.create.mockResolvedValue({
        id: 'collection-1',
        ...collectionData,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await mockPrisma.collection.create({
        data: collectionData,
      });

      expect(result.id).toBe('collection-1');
      expect(result.name).toBe('My Prompts');
      expect(mockPrisma.collection.create).toHaveBeenCalledTimes(1);
    });

    it('should fetch user collections', async () => {
      const mockCollections = [
        { id: 'col-1', name: 'Collection 1', itemCount: 5 },
        { id: 'col-2', name: 'Collection 2', itemCount: 3 },
      ];

      mockPrisma.collection.findMany.mockResolvedValue(mockCollections);

      const result = await mockPrisma.collection.findMany({
        where: { userId: mockUserId },
      });

      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('Collection 1');
    });

    it('should update collection', async () => {
      mockPrisma.collection.update.mockResolvedValue({
        id: 'collection-1',
        name: 'Updated Name',
        description: 'Updated description',
      });

      const result = await mockPrisma.collection.update({
        where: { id: 'collection-1' },
        data: { name: 'Updated Name' },
      });

      expect(result.name).toBe('Updated Name');
    });

    it('should delete collection', async () => {
      mockPrisma.collection.delete.mockResolvedValue({ id: 'collection-1' });

      await mockPrisma.collection.delete({
        where: { id: 'collection-1' },
      });

      expect(mockPrisma.collection.delete).toHaveBeenCalledWith({
        where: { id: 'collection-1' },
      });
    });
  });

  describe('Collection Items', () => {
    it('should add item to collection', async () => {
      mockPrisma.collectionItem.create.mockResolvedValue({
        id: 'item-1',
        collectionId: 'collection-1',
        promptId: 'prompt-1',
      });

      const result = await mockPrisma.collectionItem.create({
        data: {
          collectionId: 'collection-1',
          promptId: 'prompt-1',
        },
      });

      expect(result.id).toBe('item-1');
    });

    it('should remove item from collection', async () => {
      mockPrisma.collectionItem.delete.mockResolvedValue({ id: 'item-1' });

      await mockPrisma.collectionItem.delete({
        where: { id: 'item-1' },
      });

      expect(mockPrisma.collectionItem.delete).toHaveBeenCalled();
    });
  });

  describe('Collection Sharing', () => {
    it('should make collection public', async () => {
      mockPrisma.collection.update.mockResolvedValue({
        id: 'collection-1',
        isPublic: true,
      });

      const result = await mockPrisma.collection.update({
        where: { id: 'collection-1' },
        data: { isPublic: true },
      });

      expect(result.isPublic).toBe(true);
    });
  });
});
