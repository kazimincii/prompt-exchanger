/**
 * Ownership Middleware
 * 
 * Verifies resource ownership before allowing access.
 * 
 * @module middleware/ownership
 */

import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

type ResourceType = 'image' | 'video' | 'template' | 'collection' | 'job';

/**
 * Creates middleware that verifies resource ownership.
 */
export function requireOwnership(resourceType: ResourceType, paramName: string = 'id') {
  return async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user?.id;
    const resourceId = req.params[paramName];

    if (!userId) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    if (!resourceId) {
      return res.status(400).json({ success: false, error: 'Resource ID required' });
    }

    try {
      const isOwner = await verifyOwnership(resourceType, resourceId, userId);
      
      if (!isOwner) {
        logger.warn('Ownership verification failed', { resourceType, resourceId, userId });
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      next();
    } catch (error) {
      logger.error('Ownership check error', { resourceType, resourceId, error });
      return res.status(500).json({ success: false, error: 'Internal error' });
    }
  };
}

/**
 * Verifies if a user owns a resource.
 */
async function verifyOwnership(
  resourceType: ResourceType,
  resourceId: string,
  userId: string
): Promise<boolean> {
  switch (resourceType) {
    case 'image': {
      const image = await prisma.image.findFirst({
        where: { id: resourceId, userId }
      });
      return !!image;
    }

    case 'video': {
      const video = await prisma.video.findFirst({
        where: { id: resourceId, userId }
      });
      return !!video;
    }

    case 'template': {
      const template = await prisma.template.findFirst({
        where: { id: resourceId, userId }
      });
      return !!template;
    }

    case 'collection': {
      const collection = await prisma.collection.findFirst({
        where: { id: resourceId, userId }
      });
      return !!collection;
    }

    case 'job': {
      const job = await prisma.job.findFirst({
        where: { id: resourceId, userId }
      });
      return !!job;
    }

    default:
      return false;
  }
}

/**
 * Validates bulk operation ownership.
 */
export async function validateBulkOwnership(
  userId: string,
  resourceType: ResourceType,
  ids: string[]
): Promise<{ valid: boolean; invalidIds: string[] }> {
  const invalidIds: string[] = [];

  for (const id of ids) {
    const isOwner = await verifyOwnership(resourceType, id, userId);
    if (!isOwner) {
      invalidIds.push(id);
    }
  }

  return {
    valid: invalidIds.length === 0,
    invalidIds
  };
}

export default requireOwnership;
