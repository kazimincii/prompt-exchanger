/* eslint-disable */
import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { z } from 'zod';

const prisma = new PrismaClient() as any;

// Validation schemas
const createCollectionSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  isPublic: z.boolean().default(false),
});

const updateCollectionSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  isPublic: z.boolean().optional(),
});

const addItemSchema = z.object({
  imageId: z.string().uuid(),
  order: z.number().int().min(0).optional(),
});

const reorderItemsSchema = z.object({
  items: z.array(z.object({
    id: z.string().uuid(),
    order: z.number().int().min(0),
  })),
});

export class CollectionsController {
  /**
   * Create a new collection
   * POST /api/collections
   */
  async createCollection(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const validated = createCollectionSchema.parse(req.body);

      const collection = await prisma.collection.create({
        data: {
          ...validated,
          userId,
        },
        include: {
          _count: {
            select: { items: true },
          },
        },
      });

      logger.info(`Collection created: ${collection.id} by user ${userId}`);
      res.status(201).json(collection);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Validation failed', details: error.errors });
      }
      logger.error('Failed to create collection', error);
      res.status(500).json({ error: 'Failed to create collection' });
    }
  }

  /**
   * Get user's collections
   * GET /api/collections?limit=20&offset=0
   */
  async getCollections(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const [collections, total] = await Promise.all([
        prisma.collection.findMany({
          where: { userId },
          include: {
            _count: {
              select: { items: true },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: limit,
          skip: offset,
        }),
        prisma.collection.count({ where: { userId } }),
      ]);

      res.json({
        data: collections,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + collections.length < total,
        },
      });
    } catch (error) {
      logger.error('Failed to get collections', error);
      res.status(500).json({ error: 'Failed to fetch collections' });
    }
  }

  /**
   * Get collection by ID with items
   * GET /api/collections/:id
   */
  async getCollectionById(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const { id } = req.params;

      const collection = await prisma.collection.findFirst({
        where: {
          id,
          OR: [
            { userId }, // Owner can access
            { isPublic: true }, // Anyone can access public collections
          ],
        },
        include: {
          items: {
            include: {
              image: {
                select: {
                  id: true,
                  url: true,
                  thumbnailUrl: true,
                  prompt: true,
                  model: true,
                  width: true,
                  height: true,
                  createdAt: true,
                },
              },
            },
            orderBy: { order: 'asc' },
          },
          user: {
            select: {
              id: true,
              username: true,
              avatarUrl: true,
            },
          },
          _count: {
            select: { items: true },
          },
        },
      });

      if (!collection) {
        return res.status(404).json({ error: 'Collection not found' });
      }

      res.json(collection);
    } catch (error) {
      logger.error('Failed to get collection', error);
      res.status(500).json({ error: 'Failed to fetch collection' });
    }
  }

  /**
   * Update collection
   * PATCH /api/collections/:id
   */
  async updateCollection(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const { id } = req.params;
      const validated = updateCollectionSchema.parse(req.body);

      // Check ownership
      const existing = await prisma.collection.findFirst({
        where: { id, userId },
      });

      if (!existing) {
        return res.status(404).json({ error: 'Collection not found' });
      }

      const collection = await prisma.collection.update({
        where: { id },
        data: validated,
        include: {
          _count: {
            select: { items: true },
          },
        },
      });

      logger.info(`Collection updated: ${id} by user ${userId}`);
      res.json(collection);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Validation failed', details: error.errors });
      }
      logger.error('Failed to update collection', error);
      res.status(500).json({ error: 'Failed to update collection' });
    }
  }

  /**
   * Delete collection
   * DELETE /api/collections/:id
   */
  async deleteCollection(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const { id } = req.params;

      // Check ownership
      const existing = await prisma.collection.findFirst({
        where: { id, userId },
      });

      if (!existing) {
        return res.status(404).json({ error: 'Collection not found' });
      }

      await prisma.collection.delete({
        where: { id },
      });

      logger.info(`Collection deleted: ${id} by user ${userId}`);
      res.json({ success: true, message: 'Collection deleted successfully' });
    } catch (error) {
      logger.error('Failed to delete collection', error);
      res.status(500).json({ error: 'Failed to delete collection' });
    }
  }

  /**
   * Add item to collection
   * POST /api/collections/:id/items
   */
  async addItem(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const { id } = req.params;
      const validated = addItemSchema.parse(req.body);

      // Check collection ownership
      const collection = await prisma.collection.findFirst({
        where: { id, userId },
      });

      if (!collection) {
        return res.status(404).json({ error: 'Collection not found' });
      }

      // Check if image exists
      const image = await prisma.image.findUnique({
        where: { id: validated.imageId },
      });

      if (!image) {
        return res.status(404).json({ error: 'Image not found' });
      }

      // Get current max order if order not provided
      let order = validated.order;
      if (order === undefined) {
        const maxOrderItem = await prisma.collectionItem.findFirst({
          where: { collectionId: id },
          orderBy: { order: 'desc' },
          select: { order: true },
        });
        order = (maxOrderItem?.order ?? -1) + 1;
      }

      const item = await prisma.collectionItem.create({
        data: {
          collectionId: id,
          userId,
          imageId: validated.imageId,
          order,
        },
        include: {
          image: {
            select: {
              id: true,
              url: true,
              thumbnailUrl: true,
              prompt: true,
              model: true,
              width: true,
              height: true,
              createdAt: true,
            },
          },
        },
      });

      logger.info(`Item added to collection: ${id} by user ${userId}`);
      res.status(201).json(item);
    } catch (error: any) {
      if (error.code === 'P2002') {
        return res.status(400).json({ error: 'Image already in collection' });
      }
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Validation failed', details: error.errors });
      }
      logger.error('Failed to add item to collection', error);
      res.status(500).json({ error: 'Failed to add item' });
    }
  }

  /**
   * Remove item from collection
   * DELETE /api/collections/:id/items/:itemId
   */
  async removeItem(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const { id, itemId } = req.params;

      // Check if item exists and belongs to user's collection
      const item = await prisma.collectionItem.findFirst({
        where: {
          id: itemId,
          collectionId: id,
          userId,
        },
      });

      if (!item) {
        return res.status(404).json({ error: 'Item not found in collection' });
      }

      await prisma.collectionItem.delete({
        where: { id: itemId },
      });

      logger.info(`Item removed from collection: ${id} by user ${userId}`);
      res.json({ success: true, message: 'Item removed successfully' });
    } catch (error) {
      logger.error('Failed to remove item from collection', error);
      res.status(500).json({ error: 'Failed to remove item' });
    }
  }

  /**
   * Reorder items in collection
   * PUT /api/collections/:id/reorder
   */
  async reorderItems(req: Request, res: Response) {
    try {
      const userId = (req as any).user.userId;
      const { id } = req.params;
      const validated = reorderItemsSchema.parse(req.body);

      // Check collection ownership
      const collection = await prisma.collection.findFirst({
        where: { id, userId },
      });

      if (!collection) {
        return res.status(404).json({ error: 'Collection not found' });
      }

      // Update all items in a transaction
      await prisma.$transaction(
        validated.items.map((item) =>
          prisma.collectionItem.update({
            where: { id: item.id },
            data: { order: item.order },
          })
        )
      );

      logger.info(`Items reordered in collection: ${id} by user ${userId}`);
      res.json({ success: true, message: 'Items reordered successfully' });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Validation failed', details: error.errors });
      }
      logger.error('Failed to reorder items', error);
      res.status(500).json({ error: 'Failed to reorder items' });
    }
  }

  /**
   * Get public collections (discover)
   * GET /api/collections/public?limit=20&offset=0
   */
  async getPublicCollections(req: Request, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const [collections, total] = await Promise.all([
        prisma.collection.findMany({
          where: { isPublic: true },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatarUrl: true,
              },
            },
            items: {
              take: 4,
              orderBy: { order: 'asc' },
              include: {
                image: {
                  select: {
                    id: true,
                    url: true,
                    thumbnailUrl: true,
                  },
                },
              },
            },
            _count: {
              select: { items: true },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: limit,
          skip: offset,
        }),
        prisma.collection.count({ where: { isPublic: true } }),
      ]);

      res.json({
        data: collections,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + collections.length < total,
        },
      });
    } catch (error) {
      logger.error('Failed to get public collections', error);
      res.status(500).json({ error: 'Failed to fetch public collections' });
    }
  }
}

export const collectionsController = new CollectionsController();
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
