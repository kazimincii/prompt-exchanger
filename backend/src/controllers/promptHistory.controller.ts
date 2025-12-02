import { Request, Response } from 'express';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';
import { prisma } from '../config/database';

// ============================================
// VALIDATION SCHEMAS
// ============================================

const createHistorySchema = z.object({
  config: z.any(),
  provider: z.string(),
  generatedPrompt: z.string(),
  metadata: z.any().optional(),
  imageId: z.string().optional(),
  videoId: z.string().optional(),
  promptGroupId: z.string().optional(), // Provide to create a new version in a group
  name: z.string().optional(), // Name for the new version
  isMajor: z.boolean().optional(), // Mark as a major version
});

const updateMetaSchema = z.object({
    name: z.string().optional(),
    isMajor: z.boolean().optional(),
});


// ============================================
// PROMPT HISTORY CONTROLLER (VERSIONING AWARE)
// ============================================

/**
 * Get paginated list of prompt groups for the user.
 * A prompt group is the latest version of a unique prompt.
 */
export async function getPromptGroups(req: Request, res: Response) {
    try {
        const userId = req.user?.userId;
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const { limit = 20, page = 1 } = z.object({
            limit: z.coerce.number().min(1).max(100).optional(),
            page: z.coerce.number().min(1).optional(),
        }).parse(req.query);

        const offset = (page - 1) * limit;

        // Find the latest version within each group
        const latestVersions = await prisma.promptHistory.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: limit,
            skip: offset,
            include: { image: { select: { thumbnailUrl: true } } }
        });

        // Count distinct prompt groups using groupBy
        const groupCounts = await prisma.promptHistory.groupBy({
            by: ['promptGroupId'],
            where: { userId },
        });
        const totalGroups = groupCounts.length;

        res.status(200).json({
            data: latestVersions,
            pagination: {
                total: totalGroups,
                limit,
                page,
                totalPages: Math.ceil(totalGroups / limit),
            }
        });
    } catch (error) {
        logger.error('Get prompt groups error:', error);
        res.status(500).json({ error: 'Failed to fetch prompt groups' });
    }
}

/**
 * Get all versions for a specific prompt group.
 */
export async function getPromptVersions(req: Request, res: Response) {
    try {
        const userId = req.user?.userId;
        const { groupId } = req.params;
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const versions = await prisma.promptHistory.findMany({
            where: { userId, promptGroupId: groupId },
            orderBy: { version: 'desc' },
            include: { image: { select: { thumbnailUrl: true } } }
        });

        if (versions.length === 0) {
            return res.status(404).json({ error: 'Prompt group not found or you do not have access.' });
        }

        res.status(200).json({ data: versions });
    } catch (error) {
        logger.error(`Get prompt versions error for group ${req.params.groupId}:`, error);
        res.status(500).json({ error: 'Failed to fetch prompt versions' });
    }
}

/**
 * Get a single, specific prompt history item by its unique ID.
 */
export async function getPromptHistoryById(req: Request, res: Response) {
    try {
        const userId = req.user?.userId;
        const { id } = req.params;
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const item = await prisma.promptHistory.findFirst({
            where: { id, userId },
            include: { image: true, video: true },
        });

        if (!item) {
            return res.status(404).json({ error: 'Prompt history item not found.' });
        }

        res.status(200).json({ data: item });
    } catch (error) {
        logger.error(`Get prompt history by ID error for ${req.params.id}:`, error);
        res.status(500).json({ error: 'Failed to fetch prompt history item' });
    }
}

/**
 * Create a new prompt history entry.
 * If promptGroupId is provided, it creates a new version in that group.
 * Otherwise, it creates a new prompt group.
 */
export async function createPromptHistory(req: Request, res: Response) {
    try {
        const userId = req.user?.userId;
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const validation = createHistorySchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({ error: 'Invalid input', details: validation.error.issues });
        }

        const { promptGroupId, ...data } = validation.data;
        let newVersionNumber = 1;
        const finalGroupId = promptGroupId || uuidv4();

        if (promptGroupId) {
            const latestVersion = await prisma.promptHistory.findFirst({
                where: { promptGroupId, userId },
                orderBy: { version: 'desc' },
            });
            if (latestVersion) {
                newVersionNumber = latestVersion.version + 1;
            }
        }

        const newHistoryItem = await prisma.promptHistory.create({
            data: {
                ...data,
                config: data.config ?? {},
                userId,
                promptGroupId: finalGroupId,
                version: newVersionNumber,
            },
        });

        res.status(201).json({ data: newHistoryItem });
    } catch (error) {
        logger.error('Create prompt history error:', error);
        res.status(500).json({ error: 'Failed to create prompt history' });
    }
}

/**
 * Update the metadata (name, isMajor) of a specific version.
 */
export async function updateVersionMeta(req: Request, res: Response) {
    try {
        const userId = req.user?.userId;
        const { id } = req.params;
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const validation = updateMetaSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({ error: 'Invalid input', details: validation.error.issues });
        }

        const updatedItem = await prisma.promptHistory.updateMany({
            where: { id, userId },
            data: validation.data,
        });

        if (updatedItem.count === 0) {
            return res.status(404).json({ error: 'Prompt history item not found.' });
        }

        res.status(200).json({ message: 'Version metadata updated successfully.' });
    } catch (error) {
        logger.error(`Update version meta error for ${req.params.id}:`, error);
        res.status(500).json({ error: 'Failed to update version metadata' });
    }
}

/**
 * Delete a single version of a prompt.
 */
export async function deletePromptHistory(req: Request, res: Response) {
    try {
        const userId = req.user?.userId;
        const { id } = req.params;
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const deletedItem = await prisma.promptHistory.deleteMany({
            where: { id, userId },
        });

        if (deletedItem.count === 0) {
            return res.status(404).json({ error: 'Prompt history item not found.' });
        }

        res.status(204).send();
    } catch (error) {
        logger.error(`Delete prompt history error for ${req.params.id}:`, error);
        res.status(500).json({ error: 'Failed to delete prompt history item' });
    }
}

/**
 * Delete an entire prompt group (all versions).
 */
export async function deletePromptGroup(req: Request, res: Response) {
    try {
        const userId = req.user?.userId;
        const { groupId } = req.params;
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const { count } = await prisma.promptHistory.deleteMany({
            where: { userId, promptGroupId: groupId },
        });

        if (count === 0) {
            return res.status(404).json({ error: 'Prompt group not found.' });
        }

        res.status(200).json({ message: `Successfully deleted ${count} versions.` });
    } catch (error) {
        logger.error(`Delete prompt group error for ${req.params.groupId}:`, error);
        res.status(500).json({ error: 'Failed to delete prompt group' });
    }
}

/**
 * Revert to a previous version. This creates a new version that is a copy of the old one.
 */
export async function revertToVersion(req: Request, res: Response) {
    try {
        const userId = req.user?.userId;
        const { id } = req.params;
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const oldVersion = await prisma.promptHistory.findFirst({
            where: { id, userId },
        });

        if (!oldVersion) {
            return res.status(404).json({ error: 'Version to revert from not found.' });
        }

        const latestVersion = await prisma.promptHistory.findFirst({
            where: { promptGroupId: oldVersion.promptGroupId, userId },
            orderBy: { version: 'desc' },
        });

        const newVersionNumber = (latestVersion?.version || 0) + 1;

        const newHistoryItem = await prisma.promptHistory.create({
            data: {
                userId,
                promptGroupId: oldVersion.promptGroupId,
                version: newVersionNumber,
                name: `Reverted from v${oldVersion.version}`,
                isMajor: true, // Reverting is a major action
                config: oldVersion.config ?? {},
                provider: oldVersion.provider,
                generatedPrompt: oldVersion.generatedPrompt,
                metadata: oldVersion.metadata ?? undefined,
                // Do not copy image/video results on revert
            },
        });

        res.status(201).json({ data: newHistoryItem });
    } catch (error) {
        logger.error(`Revert to version error for ${req.params.id}:`, error);
        res.status(500).json({ error: 'Failed to revert to version' });
    }
}
