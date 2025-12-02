/**
 * ===================================
 * DATABASE BACKUP SCHEDULER
 * ===================================
 * Automated backup scheduling using node-cron
 * 
 * Usage:
 *   npx tsx scripts/backup-scheduler.ts
 * 
 * Environment Variables:
 *   BACKUP_SCHEDULE - Cron expression (default: "0 2 * * *" - daily at 2 AM)
 *   BACKUP_S3_ENABLED - Enable S3 upload (default: false)
 *   BACKUP_RETENTION - Number of backups to keep (default: 7)
 */

import { execSync, spawn } from 'child_process';
import * as path from 'path';

// Simple cron-like scheduler
interface ScheduleConfig {
  minute: string;
  hour: string;
  dayOfMonth: string;
  month: string;
  dayOfWeek: string;
}

// Configuration
const config = {
  schedule: process.env.BACKUP_SCHEDULE || '0 2 * * *', // Default: 2 AM daily
  s3Enabled: process.env.BACKUP_S3_ENABLED === 'true',
  retention: process.env.BACKUP_RETENTION || '7',
  timezone: process.env.TZ || 'UTC',
};

/**
 * Parse cron expression
 */
function parseCronExpression(expression: string): ScheduleConfig {
  const parts = expression.split(' ');
  if (parts.length !== 5) {
    throw new Error('Invalid cron expression. Expected 5 parts: minute hour dayOfMonth month dayOfWeek');
  }
  
  return {
    minute: parts[0],
    hour: parts[1],
    dayOfMonth: parts[2],
    month: parts[3],
    dayOfWeek: parts[4],
  };
}

/**
 * Check if current time matches cron schedule
 */
function matchesCronSchedule(schedule: ScheduleConfig, date: Date): boolean {
  const minute = date.getMinutes();
  const hour = date.getHours();
  const dayOfMonth = date.getDate();
  const month = date.getMonth() + 1;
  const dayOfWeek = date.getDay();

  const matchField = (field: string, value: number, max: number): boolean => {
    if (field === '*') return true;
    
    // Handle ranges (e.g., "1-5")
    if (field.includes('-')) {
      const [start, end] = field.split('-').map(Number);
      return value >= start && value <= end;
    }
    
    // Handle lists (e.g., "1,3,5")
    if (field.includes(',')) {
      return field.split(',').map(Number).includes(value);
    }
    
    // Handle step values (e.g., "*/5")
    if (field.includes('/')) {
      const [, step] = field.split('/');
      return value % parseInt(step) === 0;
    }
    
    return parseInt(field) === value;
  };

  return (
    matchField(schedule.minute, minute, 59) &&
    matchField(schedule.hour, hour, 23) &&
    matchField(schedule.dayOfMonth, dayOfMonth, 31) &&
    matchField(schedule.month, month, 12) &&
    matchField(schedule.dayOfWeek, dayOfWeek, 6)
  );
}

/**
 * Run backup script
 */
async function runBackup(): Promise<void> {
  console.log(`[${new Date().toISOString()}] Starting scheduled backup...`);
  
  const scriptPath = path.join(__dirname, 'backup-db.ts');
  const args = ['tsx', scriptPath];
  
  if (config.s3Enabled) {
    args.push('--upload-s3', '--cleanup');
  }
  
  args.push(`--retention=${config.retention}`);
  
  return new Promise((resolve, reject) => {
    const child = spawn('npx', args, {
      stdio: 'inherit',
      shell: true,
    });
    
    child.on('close', (code) => {
      if (code === 0) {
        console.log(`[${new Date().toISOString()}] Backup completed successfully`);
        resolve();
      } else {
        console.error(`[${new Date().toISOString()}] Backup failed with code ${code}`);
        reject(new Error(`Backup failed with code ${code}`));
      }
    });
    
    child.on('error', (error) => {
      console.error(`[${new Date().toISOString()}] Backup error:`, error);
      reject(error);
    });
  });
}

/**
 * Calculate next run time
 */
function getNextRunTime(schedule: ScheduleConfig): Date {
  const now = new Date();
  const next = new Date(now);
  
  // Simple calculation - just show next minute check
  next.setSeconds(0);
  next.setMilliseconds(0);
  next.setMinutes(next.getMinutes() + 1);
  
  // Find next matching time (up to 24 hours ahead)
  for (let i = 0; i < 1440; i++) { // 1440 minutes in a day
    if (matchesCronSchedule(schedule, next)) {
      return next;
    }
    next.setMinutes(next.getMinutes() + 1);
  }
  
  return next;
}

/**
 * Main scheduler loop
 */
async function main(): Promise<void> {
  console.log('='.repeat(50));
  console.log('FLUX AI PRO - Backup Scheduler');
  console.log('='.repeat(50));
  console.log(`Schedule: ${config.schedule}`);
  console.log(`S3 Upload: ${config.s3Enabled ? 'Enabled' : 'Disabled'}`);
  console.log(`Retention: ${config.retention} backups`);
  console.log(`Timezone: ${config.timezone}`);
  console.log('');
  
  const schedule = parseCronExpression(config.schedule);
  let lastRunMinute = -1;
  
  console.log(`Next scheduled run: ${getNextRunTime(schedule).toISOString()}`);
  console.log('');
  console.log('Scheduler running... Press Ctrl+C to stop.');
  console.log('');
  
  // Check every minute
  const checkInterval = setInterval(async () => {
    const now = new Date();
    const currentMinute = now.getMinutes();
    
    // Prevent running multiple times in the same minute
    if (currentMinute === lastRunMinute) {
      return;
    }
    
    if (matchesCronSchedule(schedule, now)) {
      lastRunMinute = currentMinute;
      
      try {
        await runBackup();
      } catch (error) {
        console.error('Backup failed:', error);
      }
      
      console.log(`Next scheduled run: ${getNextRunTime(schedule).toISOString()}`);
    }
  }, 60000); // Check every minute
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\nShutting down scheduler...');
    clearInterval(checkInterval);
    process.exit(0);
  });
  
  process.on('SIGTERM', () => {
    console.log('\nShutting down scheduler...');
    clearInterval(checkInterval);
    process.exit(0);
  });
}

// Run
main().catch(console.error);
