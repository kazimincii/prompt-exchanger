/**
 * Scheduler Service
 * Job'ları zamanlayarak kuyrukta belirli saatlerde çalıştırma (Backend)
 */

import { Queue, QueueEvents, type Job } from 'bullmq';
import { logger } from '../utils/logger';

// BullMQ requires IORedis-compatible connection
const redisConnection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD || undefined,
};

export interface ScheduledJob {
  id: string;
  name: string;
  cron?: string;  // Cron expression
  runAt?: Date;   // One-time scheduled date
  jobType: 'image' | 'video' | 'batch' | 'webhook' | 'cleanup';
  payload: Record<string, unknown>;
  enabled: boolean;
  lastRun?: Date;
  nextRun?: Date;
  runCount: number;
  maxRuns?: number; // Optional limit
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  metadata?: Record<string, unknown>;
}

export interface SchedulerConfig {
  maxConcurrent: number;
  defaultRetries: number;
  timezone: string;
}

const SCHEDULER_CONFIG: SchedulerConfig = {
  maxConcurrent: 5,
  defaultRetries: 3,
  timezone: 'Europe/Istanbul',
};

// Queue for scheduled jobs
const schedulerQueue = new Queue('scheduler', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: SCHEDULER_CONFIG.defaultRetries,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    removeOnComplete: { count: 100 },
    removeOnFail: { count: 50 },
  },
});

// Queue events for monitoring
const schedulerEvents = new QueueEvents('scheduler', {
  connection: redisConnection,
});

// In-memory store for scheduled jobs (in production, use database)
const scheduledJobs = new Map<string, ScheduledJob>();

// Create a scheduled job
export async function createScheduledJob(
  job: Omit<ScheduledJob, 'id' | 'createdAt' | 'updatedAt' | 'runCount' | 'nextRun'>
): Promise<ScheduledJob> {
  const id = `sched_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const now = new Date();
  
  const scheduledJob: ScheduledJob = {
    ...job,
    id,
    createdAt: now,
    updatedAt: now,
    runCount: 0,
    nextRun: job.runAt || calculateNextRun(job.cron),
  };
  
  scheduledJobs.set(id, scheduledJob);
  
  // Schedule the job
  if (scheduledJob.enabled) {
    await scheduleJob(scheduledJob);
  }
  
  logger.info(`Scheduled job created: ${id}`, { job: scheduledJob });
  
  return scheduledJob;
}

// Schedule a job in BullMQ
async function scheduleJob(job: ScheduledJob): Promise<void> {
  const opts: { delay?: number; repeat?: { pattern: string; tz?: string } } = {};
  
  if (job.cron) {
    // Recurring job with cron
    opts.repeat = {
      pattern: job.cron,
      tz: SCHEDULER_CONFIG.timezone,
    };
    
    await schedulerQueue.add(job.name, {
      scheduledJobId: job.id,
      ...job.payload,
    }, opts);
  } else if (job.runAt) {
    // One-time scheduled job
    const delay = job.runAt.getTime() - Date.now();
    if (delay > 0) {
      opts.delay = delay;
      
      await schedulerQueue.add(job.name, {
        scheduledJobId: job.id,
        ...job.payload,
      }, opts);
    }
  }
}

// Calculate next run from cron expression
function calculateNextRun(cron?: string): Date | undefined {
  if (!cron) return undefined;
  
  // Simple cron parsing for common patterns
  // In production, use a library like 'cron-parser'
  const now = new Date();
  
  // For now, return 1 hour from now as placeholder
  // TODO: Implement proper cron parsing
  return new Date(now.getTime() + 60 * 60 * 1000);
}

// Update a scheduled job
export async function updateScheduledJob(
  id: string,
  updates: Partial<Omit<ScheduledJob, 'id' | 'createdAt'>>
): Promise<ScheduledJob | null> {
  const job = scheduledJobs.get(id);
  if (!job) return null;
  
  const updatedJob: ScheduledJob = {
    ...job,
    ...updates,
    updatedAt: new Date(),
    nextRun: updates.cron ? calculateNextRun(updates.cron) : job.nextRun,
  };
  
  scheduledJobs.set(id, updatedJob);
  
  // Re-schedule if cron or enabled changed
  if (updates.cron || updates.enabled !== undefined || updates.runAt) {
    await cancelScheduledJob(id);
    if (updatedJob.enabled) {
      await scheduleJob(updatedJob);
    }
  }
  
  logger.info(`Scheduled job updated: ${id}`, { updates });
  
  return updatedJob;
}

// Cancel a scheduled job
export async function cancelScheduledJob(id: string): Promise<boolean> {
  const job = scheduledJobs.get(id);
  if (!job) return false;
  
  // Remove repeatable jobs
  if (job.cron) {
    const repeatableJobs = await schedulerQueue.getRepeatableJobs();
    for (const rJob of repeatableJobs) {
      if (rJob.name === job.name) {
        await schedulerQueue.removeRepeatableByKey(rJob.key);
      }
    }
  }
  
  // Remove delayed jobs
  const delayedJobs = await schedulerQueue.getDelayed();
  for (const dJob of delayedJobs) {
    const data = dJob.data as { scheduledJobId?: string };
    if (data.scheduledJobId === id) {
      await dJob.remove();
    }
  }
  
  logger.info(`Scheduled job cancelled: ${id}`);
  
  return true;
}

// Delete a scheduled job
export async function deleteScheduledJob(id: string): Promise<boolean> {
  await cancelScheduledJob(id);
  const deleted = scheduledJobs.delete(id);
  
  if (deleted) {
    logger.info(`Scheduled job deleted: ${id}`);
  }
  
  return deleted;
}

// Get all scheduled jobs for a user
export function getScheduledJobs(userId?: string): ScheduledJob[] {
  const jobs = Array.from(scheduledJobs.values());
  
  if (userId) {
    return jobs.filter(job => job.userId === userId);
  }
  
  return jobs;
}

// Get a single scheduled job
export function getScheduledJob(id: string): ScheduledJob | null {
  return scheduledJobs.get(id) || null;
}

// Toggle job enabled/disabled
export async function toggleScheduledJob(id: string): Promise<ScheduledJob | null> {
  const job = scheduledJobs.get(id);
  if (!job) return null;
  
  return updateScheduledJob(id, { enabled: !job.enabled });
}

// Run a job immediately (outside schedule)
export async function runJobNow(id: string): Promise<Job | null> {
  const job = scheduledJobs.get(id);
  if (!job) return null;
  
  const bullJob = await schedulerQueue.add(job.name, {
    scheduledJobId: job.id,
    runNow: true,
    ...job.payload,
  }, {
    priority: 1, // High priority
  });
  
  // Update run count and last run
  await updateScheduledJob(id, {
    runCount: job.runCount + 1,
    lastRun: new Date(),
  });
  
  logger.info(`Scheduled job run immediately: ${id}`);
  
  return bullJob;
}

// Get scheduler stats
export async function getSchedulerStats(): Promise<{
  totalJobs: number;
  activeJobs: number;
  pendingJobs: number;
  completedToday: number;
  failedToday: number;
  nextScheduled: ScheduledJob | null;
}> {
  const jobs = Array.from(scheduledJobs.values());
  const now = new Date();
  // Reset to start of day for comparison (unused but kept for future)
  now.setHours(0, 0, 0, 0);
  
  const counts = await schedulerQueue.getJobCounts('active', 'waiting', 'delayed');
  
  // Find next scheduled job
  const enabledJobs = jobs.filter(j => j.enabled && j.nextRun);
  enabledJobs.sort((a, b) => (a.nextRun?.getTime() || 0) - (b.nextRun?.getTime() || 0));
  
  return {
    totalJobs: jobs.length,
    activeJobs: counts.active,
    pendingJobs: counts.waiting + counts.delayed,
    completedToday: await schedulerQueue.getCompletedCount(), // Simplified
    failedToday: await schedulerQueue.getFailedCount(), // Simplified
    nextScheduled: enabledJobs[0] || null,
  };
}

// Common cron presets
export const CRON_PRESETS: Record<string, { label: string; cron: string }> = {
  everyMinute: { label: 'Her dakika', cron: '* * * * *' },
  every5Minutes: { label: 'Her 5 dakika', cron: '*/5 * * * *' },
  every15Minutes: { label: 'Her 15 dakika', cron: '*/15 * * * *' },
  everyHour: { label: 'Her saat', cron: '0 * * * *' },
  every6Hours: { label: 'Her 6 saat', cron: '0 */6 * * *' },
  everyDay9AM: { label: 'Her gün 09:00', cron: '0 9 * * *' },
  everyDayMidnight: { label: 'Her gece yarısı', cron: '0 0 * * *' },
  everyMonday: { label: 'Her Pazartesi', cron: '0 9 * * 1' },
  everyFirstOfMonth: { label: 'Her ayın 1\'i', cron: '0 9 1 * *' },
};

// Validate cron expression
export function validateCron(cron: string): boolean {
  const parts = cron.split(' ');
  
  if (parts.length !== 5) return false;
  
  // Basic validation for each part
  // This is simplified - in production use a proper cron parser
  return true; // Placeholder
}

// Setup event listeners
schedulerEvents.on('completed', async ({ jobId }) => {
  logger.info(`Scheduler job completed: ${jobId}`);
  
  // Get job to find scheduled job ID
  const job = await schedulerQueue.getJob(jobId);
  if (job) {
    const data = job.data as { scheduledJobId?: string };
    if (data.scheduledJobId) {
      const scheduledJob = scheduledJobs.get(data.scheduledJobId);
      if (scheduledJob) {
        await updateScheduledJob(data.scheduledJobId, {
          runCount: scheduledJob.runCount + 1,
          lastRun: new Date(),
          nextRun: calculateNextRun(scheduledJob.cron),
        });
        
        // Check max runs
        if (scheduledJob.maxRuns && scheduledJob.runCount + 1 >= scheduledJob.maxRuns) {
          await updateScheduledJob(data.scheduledJobId, { enabled: false });
          logger.info(`Scheduled job disabled after max runs: ${data.scheduledJobId}`);
        }
      }
    }
  }
});

schedulerEvents.on('failed', async ({ jobId, failedReason }) => {
  logger.error(`Scheduler job failed: ${jobId}`, { reason: failedReason });
});

// Export
export const scheduler = {
  createScheduledJob,
  updateScheduledJob,
  cancelScheduledJob,
  deleteScheduledJob,
  getScheduledJobs,
  getScheduledJob,
  toggleScheduledJob,
  runJobNow,
  getSchedulerStats,
  validateCron,
  CRON_PRESETS,
};
