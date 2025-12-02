/**
 * ===================================
 * WORKFLOW CONTROLLER
 * ===================================
 */

import { Request, Response, NextFunction } from 'express';
import { workflowService } from '../services/workflow.service';
import { logger } from '../utils/logger';

export const createWorkflow = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const workflow = await workflowService.createWorkflow(userId, req.body);

    res.status(201).json({
      success: true,
      data: workflow,
    });
  } catch (error) {
    logger.error('Create workflow error:', error);
    next(error);
  }
};

export const getWorkflow = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { workflowId } = req.params;
    const userId = (req as any).user?.id;

    const workflow = await workflowService.getWorkflow(workflowId, userId);

    if (!workflow) {
      return res.status(404).json({ error: 'Workflow not found' });
    }

    res.status(200).json({
      success: true,
      data: workflow,
    });
  } catch (error) {
    logger.error('Get workflow error:', error);
    next(error);
  }
};

export const getWorkflowByToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token } = req.params;

    const workflow = await workflowService.getWorkflowByToken(token);

    if (!workflow) {
      return res.status(404).json({ error: 'Workflow not found' });
    }

    res.status(200).json({
      success: true,
      data: workflow,
    });
  } catch (error) {
    logger.error('Get workflow by token error:', error);
    next(error);
  }
};

export const listWorkflows = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
    const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
    const search = req.query.search as string;

    const result = await workflowService.listWorkflows(userId, { limit, offset, search });

    res.status(200).json({
      success: true,
      data: result.workflows,
      pagination: result.pagination,
    });
  } catch (error) {
    logger.error('List workflows error:', error);
    next(error);
  }
};

export const listPublicWorkflows = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
    const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
    const tags = req.query.tags ? (req.query.tags as string).split(',') : undefined;

    const result = await workflowService.listPublicWorkflows({ limit, offset, tags });

    res.status(200).json({
      success: true,
      data: result.workflows,
      pagination: result.pagination,
    });
  } catch (error) {
    logger.error('List public workflows error:', error);
    next(error);
  }
};

export const updateWorkflow = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { workflowId } = req.params;

    const workflow = await workflowService.updateWorkflow(workflowId, userId, req.body);

    res.status(200).json({
      success: true,
      data: workflow,
    });
  } catch (error) {
    logger.error('Update workflow error:', error);
    next(error);
  }
};

export const deleteWorkflow = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { workflowId } = req.params;

    await workflowService.deleteWorkflow(workflowId, userId);

    res.status(200).json({
      success: true,
      message: 'Workflow deleted',
    });
  } catch (error) {
    logger.error('Delete workflow error:', error);
    next(error);
  }
};

export const cloneWorkflow = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { workflowId } = req.params;

    const workflow = await workflowService.cloneWorkflow(workflowId, userId);

    res.status(201).json({
      success: true,
      data: workflow,
    });
  } catch (error) {
    logger.error('Clone workflow error:', error);
    next(error);
  }
};

export const exportWorkflow = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { workflowId } = req.params;
    const userId = (req as any).user?.id;

    const workflow = await workflowService.getWorkflow(workflowId, userId);

    if (!workflow) {
      return res.status(404).json({ error: 'Workflow not found' });
    }

    const json = workflowService.exportWorkflow(workflow);

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="workflow-${workflowId}.json"`);
    res.send(json);
  } catch (error) {
    logger.error('Export workflow error:', error);
    next(error);
  }
};

export const importWorkflow = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { jsonData } = req.body;

    if (!jsonData) {
      return res.status(400).json({ error: 'JSON data required' });
    }

    const workflow = await workflowService.importWorkflow(userId, jsonData);

    res.status(201).json({
      success: true,
      data: workflow,
    });
  } catch (error) {
    logger.error('Import workflow error:', error);
    next(error);
  }
};
