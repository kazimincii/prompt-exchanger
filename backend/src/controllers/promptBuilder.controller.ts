import { Response, NextFunction } from 'express';
import { promptBuilderService } from '../services/promptBuilder.service';
import type { AuthRequest } from '../middleware/auth.middleware';

export class PromptBuilderController {
  /**
   * POST /api/prompt-builder/generate
   * Generate prompt from configuration
   */
  async generatePrompt(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { config, provider, saveToHistory = true } = req.body;

      if (!config || !provider) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'config and provider are required',
        });
      }

      const prompt = await promptBuilderService.generatePrompt({
        config,
        provider,
        userId: req.user?.userId,
        saveToHistory,
      });

      res.json({
        data: {
          prompt,
          provider,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/prompt-builder/history
   * Get user's prompt history
   */
  async getPromptHistory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const result = await promptBuilderService.getPromptHistory(userId, limit, offset);

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/templates
   * Get user's templates and public templates
   */
  async getTemplates(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const templates = await promptBuilderService.getUserTemplates(userId);

      res.json({ data: templates });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/templates/:id
   * Get template by ID
   */
  async getTemplate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      const template = await promptBuilderService.getTemplate(id, userId);

      res.json({ data: template });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Template not found') {
          return res.status(404).json({ error: 'Not Found', message: error.message });
        }
        if (error.message === 'Access denied') {
          return res.status(403).json({ error: 'Forbidden', message: error.message });
        }
      }
      next(error);
    }
  }

  /**
   * POST /api/templates
   * Save new template
   */
  async saveTemplate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const { name, description, category, config, provider, tags, isPublic } = req.body;

      if (!name || !category || !config || !provider) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'name, category, config, and provider are required',
        });
      }

      const template = await promptBuilderService.saveTemplate({
        userId,
        name,
        description,
        category,
        config,
        provider,
        tags,
        isPublic,
      });

      res.status(201).json({
        message: 'Template saved successfully',
        data: template,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/templates/:id
   * Update template
   */
  async updateTemplate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const { id } = req.params;
      const data = req.body;

      const template = await promptBuilderService.updateTemplate(id, userId, data);

      res.json({
        message: 'Template updated successfully',
        data: template,
      });
    } catch (error) {
      if (error instanceof Error && error.message === 'Access denied') {
        return res.status(403).json({ error: 'Forbidden', message: error.message });
      }
      next(error);
    }
  }

  /**
   * DELETE /api/templates/:id
   * Delete template
   */
  async deleteTemplate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const { id } = req.params;

      await promptBuilderService.deleteTemplate(id, userId);

      res.json({
        message: 'Template deleted successfully',
      });
    } catch (error) {
      if (error instanceof Error && error.message === 'Access denied') {
        return res.status(403).json({ error: 'Forbidden', message: error.message });
      }
      next(error);
    }
  }

  /**
   * POST /api/templates/:id/use
   * Increment template usage count
   */
  async useTemplate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      await promptBuilderService.incrementTemplateUsage(id);

      res.json({ message: 'Template usage recorded' });
    } catch (error) {
      next(error);
    }
  }
}

export const promptBuilderController = new PromptBuilderController();
