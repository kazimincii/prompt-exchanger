/**
 * ===================================
 * DATABASE BACKUP SCHEDULER
 * ===================================
 * Automated database backup using node-cron
 * 
 * Schedule: Daily at 2:00 AM (configurable via BACKUP_CRON)
 */

import cron from 'node-cron';
import { execSync } from 'child_process';
import { logger } from '../utils/logger';

// Configuration
const BACKUP_CRON = process.env.BACKUP_CRON || '0 2 * * *'; // Default: 2:00 AM daily
const BACKUP_ENABLED = process.env.BACKUP_ENABLED === 'true';
const BACKUP_UPLOAD_S3 = process.env.BACKUP_UPLOAD_S3 === 'true';

/**
 * Run database backup
 */
async function runBackup(): Promise<void> {
  const startTime = Date.now();
  logger.info('Starting scheduled database backup...');
  
  try {
    const args = BACKUP_UPLOAD_S3 ? '--upload-s3 --cleanup' : '';
    execSync(`npx tsx scripts/backup-db.ts ${args}`, {
      cwd: process.cwd(),
      stdio: 'pipe',
      env: process.env,
    });
    
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    logger.info(`Database backup completed successfully in ${duration}s`);
  } catch (error: any) {
    logger.error('Database backup failed:', error.message);
    
    // TODO: Send alert notification
    // await notificationService.sendAdminAlert({
    //   type: 'BACKUP_FAILED',
    //   message: error.message,
    // });
  }
}

/**
 * Initialize backup scheduler
 */
export function initBackupScheduler(): void {
  if (!BACKUP_ENABLED) {
    logger.info('Database backup scheduler is disabled');
    return;
  }
  
  // Validate cron expression
  if (!cron.validate(BACKUP_CRON)) {
    logger.error(`Invalid BACKUP_CRON expression: ${BACKUP_CRON}`);
    return;
  }
  
  logger.info(`Database backup scheduler initialized with schedule: ${BACKUP_CRON}`);
  
  cron.schedule(BACKUP_CRON, async () => {
    await runBackup();
  });
}

/**
 * Run backup manually (for testing or on-demand)
 */
export async function triggerManualBackup(): Promise<void> {
  await runBackup();
}

export default {
  initBackupScheduler,
  triggerManualBackup,
};
