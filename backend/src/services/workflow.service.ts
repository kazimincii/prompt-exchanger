/**
 * ===================================
 * WORKFLOW SERVICE
 * ===================================
 * Record, share, and replay generation workflows
 */

import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import crypto from 'crypto';

const prisma = new PrismaClient();

// ============================================
// TYPES
// ============================================

export interface WorkflowStep {
  id: string;
  type: 'prompt' | 'generate' | 'enhance' | 'adjust';
  timestamp: number;
  data: {
    prompt?: string;
    negativePrompt?: string;
    provider?: string;
    width?: number;
    height?: number;
    seed?: number;
    steps?: number;
    guidanceScale?: number;
    style?: string;
    aspectRatio?: string;
    quality?: string;
    imageUrl?: string;
    notes?: string;
  };
}

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  userId: string;
  steps: WorkflowStep[];
  isPublic: boolean;
  shareToken?: string;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateWorkflowData {
  name: string;
  description?: string;
  steps: WorkflowStep[];
  isPublic?: boolean;
  tags?: string[];
}

// ============================================
// WORKFLOW SERVICE
// ============================================

export class WorkflowService {
  /**
   * Create a new workflow
   */
  async createWorkflow(userId: string, data: CreateWorkflowData): Promise<Workflow> {
    const shareToken = data.isPublic
      ? crypto.randomBytes(16).toString('hex')
      : undefined;

    const workflow = await prisma.workflow.create({
      data: {
        userId,
        name: data.name,
        description: data.description,
        steps: data.steps as any,
        isPublic: data.isPublic || false,
        shareToken,
        tags: data.tags,
      },
    });

    logger.info(`Workflow created: ${workflow.id} by user ${userId}`);

    return workflow as any;
  }

  /**
   * Get workflow by ID
   */
  async getWorkflow(workflowId: string, userId?: string): Promise<Workflow | null> {
    const workflow = await prisma.workflow.findFirst({
      where: {
        id: workflowId,
        OR: [
          { userId: userId },
          { isPublic: true },
        ],
      },
    });

    return workflow as any;
  }

  /**
   * Get workflow by share token
   */
  async getWorkflowByToken(shareToken: string): Promise<Workflow | null> {
    const workflow = await prisma.workflow.findFirst({
      where: {
        shareToken,
        isPublic: true,
      },
    });

    if (workflow) {
      // Increment view count
      await prisma.workflow.update({
        where: { id: workflow.id },
        data: {
          views: {
            increment: 1,
          },
        },
      });
    }

    return workflow as any;
  }

  /**
   * List user workflows
   */
  async listWorkflows(userId: string, params: {
    limit?: number;
    offset?: number;
    search?: string;
  }) {
    const { limit = 20, offset = 0, search } = params;

    const where: any = { userId };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [workflows, total] = await Promise.all([
      prisma.workflow.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.workflow.count({ where }),
    ]);

    return {
      workflows,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  /**
   * List public workflows
   */
  async listPublicWorkflows(params: {
    limit?: number;
    offset?: number;
    tags?: string[];
  }) {
    const { limit = 20, offset = 0, tags } = params;

    const where: any = { isPublic: true };

    if (tags && tags.length > 0) {
      where.tags = {
        hasSome: tags,
      };
    }

    const [workflows, total] = await Promise.all([
      prisma.workflow.findMany({
        where,
        orderBy: { views: 'desc' },
        take: limit,
        skip: offset,
        select: {
          id: true,
          name: true,
          description: true,
          tags: true,
          views: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              username: true,
            },
          },
        },
      }),
      prisma.workflow.count({ where }),
    ]);

    return {
      workflows,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  /**
   * Update workflow
   */
  async updateWorkflow(
    workflowId: string,
    userId: string,
    updates: {
      name?: string;
      description?: string;
      steps?: WorkflowStep[];
      isPublic?: boolean;
      tags?: string[];
    }
  ): Promise<Workflow> {
    // Verify ownership
    const workflow = await prisma.workflow.findFirst({
      where: { id: workflowId, userId },
    });

    if (!workflow) {
      throw new Error('Workflow not found or unauthorized');
    }

    // Generate share token if making public
    const shareToken =
      updates.isPublic && !workflow.shareToken
        ? crypto.randomBytes(16).toString('hex')
        : workflow.shareToken;

    const updated = await prisma.workflow.update({
      where: { id: workflowId },
      data: {
        ...updates,
        steps: updates.steps as any,
        shareToken,
      },
    });

    logger.info(`Workflow updated: ${workflowId}`);

    return updated as any;
  }

  /**
   * Delete workflow
   */
  async deleteWorkflow(workflowId: string, userId: string): Promise<void> {
    const workflow = await prisma.workflow.findFirst({
      where: { id: workflowId, userId },
    });

    if (!workflow) {
      throw new Error('Workflow not found or unauthorized');
    }

    await prisma.workflow.delete({
      where: { id: workflowId },
    });

    logger.info(`Workflow deleted: ${workflowId}`);
  }

  /**
   * Clone workflow
   */
  async cloneWorkflow(workflowId: string, userId: string): Promise<Workflow> {
    const original = await this.getWorkflow(workflowId, userId);

    if (!original) {
      throw new Error('Workflow not found');
    }

    const cloned = await this.createWorkflow(userId, {
      name: `${original.name} (Copy)`,
      description: original.description,
      steps: original.steps,
      isPublic: false,
      tags: original.tags,
    });

    logger.info(`Workflow cloned: ${workflowId} -> ${cloned.id}`);

    return cloned;
  }

  /**
   * Export workflow to JSON
   */
  exportWorkflow(workflow: Workflow): string {
    return JSON.stringify(
      {
        name: workflow.name,
        description: workflow.description,
        steps: workflow.steps,
        tags: workflow.tags,
        version: '1.0',
      },
      null,
      2
    );
  }

  /**
   * Import workflow from JSON
   */
  async importWorkflow(userId: string, jsonData: string): Promise<Workflow> {
    const data = JSON.parse(jsonData);

    if (!data.steps || !Array.isArray(data.steps)) {
      throw new Error('Invalid workflow format');
    }

    return this.createWorkflow(userId, {
      name: data.name || 'Imported Workflow',
      description: data.description,
      steps: data.steps,
      isPublic: false,
      tags: data.tags,
    });
  }
}

// Export singleton
export const workflowService = new WorkflowService();
