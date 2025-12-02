/**
 * Scheduler Routes
 * API routes for job scheduling
 */

import { Router } from 'express';
import {
  listScheduledJobs,
  getScheduledJob,
  createScheduledJob,
  updateScheduledJob,
  deleteScheduledJob,
  toggleScheduledJob,
  runJobNow,
  getSchedulerStats,
  getCronPresets,
  validateCron,
} from '../controllers/scheduler.controller';

const router = Router();

// Stats and presets (no auth needed for read-only)
router.get('/stats', getSchedulerStats);
router.get('/presets', getCronPresets);
router.post('/validate-cron', validateCron);

// Job CRUD operations
router.get('/jobs', listScheduledJobs);
router.get('/jobs/:id', getScheduledJob);
router.post('/jobs', createScheduledJob);
router.put('/jobs/:id', updateScheduledJob);
router.delete('/jobs/:id', deleteScheduledJob);

// Job actions
router.post('/jobs/:id/toggle', toggleScheduledJob);
router.post('/jobs/:id/run', runJobNow);

export default router;
