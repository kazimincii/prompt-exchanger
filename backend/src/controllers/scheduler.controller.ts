/**
 * Scheduler Controller
 * API endpoints for job scheduling
 */

import { Request, Response } from 'express';
import { z } from 'zod';
import { scheduler, CRON_PRESETS } from '../services/scheduler.service';
import { logger } from '../utils/logger';

// Validation schemas
const createJobSchema = z.object({
  name: z.string().min(1).max(100),
  cron: z.string().optional(),
  runAt: z.string().datetime().optional(),
  jobType: z.enum(['image', 'video', 'batch', 'webhook', 'cleanup']),
  payload: z.record(z.unknown()).optional().default({}),
  enabled: z.boolean().optional().default(true),
  maxRuns: z.number().positive().optional(),
  metadata: z.record(z.unknown()).optional(),
}).refine(data => data.cron || data.runAt, {
  message: 'Either cron or runAt must be provided',
});

const updateJobSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  cron: z.string().optional(),
  runAt: z.string().datetime().optional(),
  payload: z.record(z.unknown()).optional(),
  enabled: z.boolean().optional(),
  maxRuns: z.number().positive().optional(),
  metadata: z.record(z.unknown()).optional(),
});

/**
 * GET /api/scheduler/jobs
 * List all scheduled jobs
 */
export async function listScheduledJobs(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.id || 'anonymous';
    const jobs = scheduler.getScheduledJobs(userId);
    
    res.status(200).json({
      success: true,
      data: jobs,
      count: jobs.length,
    });
  } catch (error) {
    logger.error('Failed to list scheduled jobs:', error);
    res.status(500).json({ error: 'Failed to list scheduled jobs' });
  }
}

/**
 * GET /api/scheduler/jobs/:id
 * Get a single scheduled job
 */
export async function getScheduledJob(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const job = scheduler.getScheduledJob(id);
    
    if (!job) {
      res.status(404).json({ error: 'Scheduled job not found' });
      return;
    }
    
    res.status(200).json({
      success: true,
      data: job,
    });
  } catch (error) {
    logger.error('Failed to get scheduled job:', error);
    res.status(500).json({ error: 'Failed to get scheduled job' });
  }
}

/**
 * POST /api/scheduler/jobs
 * Create a new scheduled job
 */
export async function createScheduledJob(req: Request, res: Response): Promise<void> {
  try {
    const result = createJobSchema.safeParse(req.body);
    
    if (!result.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: result.error.issues,
      });
      return;
    }
    
    const userId = req.user?.id || 'anonymous';
    const { name, cron, runAt, jobType, payload, enabled, maxRuns, metadata } = result.data;
    
    const job = await scheduler.createScheduledJob({
      name,
      cron,
      runAt: runAt ? new Date(runAt) : undefined,
      jobType,
      payload,
      enabled,
      maxRuns,
      userId,
      metadata,
    });
    
    res.status(201).json({
      success: true,
      data: job,
      message: 'Scheduled job created successfully',
    });
  } catch (error) {
    logger.error('Failed to create scheduled job:', error);
    res.status(500).json({ error: 'Failed to create scheduled job' });
  }
}

/**
 * PUT /api/scheduler/jobs/:id
 * Update a scheduled job
 */
export async function updateScheduledJob(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const result = updateJobSchema.safeParse(req.body);
    
    if (!result.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: result.error.issues,
      });
      return;
    }
    
    const updates = {
      ...result.data,
      runAt: result.data.runAt ? new Date(result.data.runAt) : undefined,
    };
    
    const job = await scheduler.updateScheduledJob(id, updates);
    
    if (!job) {
      res.status(404).json({ error: 'Scheduled job not found' });
      return;
    }
    
    res.status(200).json({
      success: true,
      data: job,
      message: 'Scheduled job updated successfully',
    });
  } catch (error) {
    logger.error('Failed to update scheduled job:', error);
    res.status(500).json({ error: 'Failed to update scheduled job' });
  }
}

/**
 * DELETE /api/scheduler/jobs/:id
 * Delete a scheduled job
 */
export async function deleteScheduledJob(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const success = await scheduler.deleteScheduledJob(id);
    
    if (!success) {
      res.status(404).json({ error: 'Scheduled job not found' });
      return;
    }
    
    res.status(200).json({
      success: true,
      message: 'Scheduled job deleted successfully',
    });
  } catch (error) {
    logger.error('Failed to delete scheduled job:', error);
    res.status(500).json({ error: 'Failed to delete scheduled job' });
  }
}

/**
 * POST /api/scheduler/jobs/:id/toggle
 * Toggle job enabled/disabled
 */
export async function toggleScheduledJob(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const job = await scheduler.toggleScheduledJob(id);
    
    if (!job) {
      res.status(404).json({ error: 'Scheduled job not found' });
      return;
    }
    
    res.status(200).json({
      success: true,
      data: job,
      message: `Scheduled job ${job.enabled ? 'enabled' : 'disabled'}`,
    });
  } catch (error) {
    logger.error('Failed to toggle scheduled job:', error);
    res.status(500).json({ error: 'Failed to toggle scheduled job' });
  }
}

/**
 * POST /api/scheduler/jobs/:id/run
 * Run job immediately
 */
export async function runJobNow(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const bullJob = await scheduler.runJobNow(id);
    
    if (!bullJob) {
      res.status(404).json({ error: 'Scheduled job not found' });
      return;
    }
    
    res.status(200).json({
      success: true,
      data: {
        jobId: bullJob.id,
        name: bullJob.name,
      },
      message: 'Job started successfully',
    });
  } catch (error) {
    logger.error('Failed to run job:', error);
    res.status(500).json({ error: 'Failed to run job' });
  }
}

/**
 * GET /api/scheduler/stats
 * Get scheduler statistics
 */
export async function getSchedulerStats(_req: Request, res: Response): Promise<void> {
  try {
    const stats = await scheduler.getSchedulerStats();
    
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    logger.error('Failed to get scheduler stats:', error);
    res.status(500).json({ error: 'Failed to get scheduler stats' });
  }
}

/**
 * GET /api/scheduler/presets
 * Get available cron presets
 */
export async function getCronPresets(_req: Request, res: Response): Promise<void> {
  res.status(200).json({
    success: true,
    data: CRON_PRESETS,
  });
}

/**
 * POST /api/scheduler/validate-cron
 * Validate a cron expression
 */
export async function validateCron(req: Request, res: Response): Promise<void> {
  try {
    const { cron } = req.body;
    
    if (!cron || typeof cron !== 'string') {
      res.status(400).json({ error: 'Cron expression is required' });
      return;
    }
    
    const isValid = scheduler.validateCron(cron);
    
    res.status(200).json({
      success: true,
      data: {
        cron,
        isValid,
      },
    });
  } catch (error) {
    logger.error('Failed to validate cron:', error);
    res.status(500).json({ error: 'Failed to validate cron expression' });
  }
}
