import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { logger } from '../utils/logger';

// Extend Request type locally if needed, or cast req to any/AuthRequest
// Assuming express.d.ts extends Request with user property matching AuthRequest

export const createTemplate = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { name, description, category, config, provider, tags, isPublic } = req.body;

    const template = await prisma.template.create({
      data: {
        userId,
        name,
        description,
        category,
        config,
        provider,
        tags,
        isPublic: isPublic || false,
      },
    });

    res.status(201).json(template);
  } catch (error) {
    logger.error('Error creating template:', error);
    res.status(500).json({ message: 'Error creating template' });
  }
};

export const getTemplates = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { public: isPublicQuery, category, search } = req.query;

    const where: any = {};

    if (isPublicQuery === 'true') {
      where.isPublic = true;
    } else if (userId) {
      where.OR = [
        { userId },
        { isPublic: true }
      ];
    } else {
      where.isPublic = true;
    }

    if (category) {
      where.category = category as string;
    }

    if (search) {
      const searchStr = search as string;
      where.AND = [
        {
          OR: [
            { name: { contains: searchStr, mode: 'insensitive' } },
            { description: { contains: searchStr, mode: 'insensitive' } },
            { tags: { has: searchStr } }
          ]
        }
      ];
    }

    const templates = await prisma.template.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            username: true,
            avatar: true
          }
        }
      }
    });

    res.json(templates);
  } catch (error) {
    logger.error('Error fetching templates:', error);
    res.status(500).json({ message: 'Error fetching templates' });
  }
};

export const getTemplateById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const template = await prisma.template.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            username: true,
            avatar: true
          }
        }
      }
    });

    if (!template) {
      return res.status(404).json({ message: 'Template not found' });
    }

    // Check visibility
    if (!template.isPublic && template.userId !== (req as any).user?.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(template);
  } catch (error) {
    logger.error('Error fetching template:', error);
    res.status(500).json({ message: 'Error fetching template' });
  }
};

export const updateTemplate = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const existingTemplate = await prisma.template.findUnique({
      where: { id },
    });

    if (!existingTemplate) {
      return res.status(404).json({ message: 'Template not found' });
    }

    if (existingTemplate.userId !== userId) {
      return res.status(403).json({ message: 'You can only update your own templates' });
    }

    const updatedTemplate = await prisma.template.update({
      where: { id },
      data: req.body,
    });

    res.json(updatedTemplate);
  } catch (error) {
    logger.error('Error updating template:', error);
    res.status(500).json({ message: 'Error updating template' });
  }
};

export const deleteTemplate = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const existingTemplate = await prisma.template.findUnique({
      where: { id },
    });

    if (!existingTemplate) {
      return res.status(404).json({ message: 'Template not found' });
    }

    if (existingTemplate.userId !== userId) {
      return res.status(403).json({ message: 'You can only delete your own templates' });
    }

    await prisma.template.delete({
      where: { id },
    });

    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    logger.error('Error deleting template:', error);
    res.status(500).json({ message: 'Error deleting template' });
  }
};
