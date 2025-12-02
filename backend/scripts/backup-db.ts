/**
 * ===================================
 * DATABASE BACKUP SCRIPT
 * ===================================
 * Automated PostgreSQL backup with optional S3 upload
 * 
 * Usage:
 *   npx tsx scripts/backup-db.ts [options]
 * 
 * Options:
 *   --upload-s3    Upload backup to S3
 *   --cleanup      Remove local backup after S3 upload
 *   --retention=N  Keep only last N backups (default: 7)
 */

import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { S3Client, PutObjectCommand, ListObjectsV2Command, DeleteObjectCommand } from '@aws-sdk/client-s3';

// Configuration
const config = {
  backupDir: process.env.BACKUP_DIR || './backups',
  s3Bucket: process.env.BACKUP_S3_BUCKET || '',
  s3Prefix: process.env.BACKUP_S3_PREFIX || 'db-backups/',
  retention: parseInt(process.env.BACKUP_RETENTION || '7'),
  databaseUrl: process.env.DATABASE_URL || '',
};

// Parse command line arguments
const args = process.argv.slice(2);
const uploadToS3 = args.includes('--upload-s3');
const cleanupLocal = args.includes('--cleanup');
const retentionArg = args.find(arg => arg.startsWith('--retention='));
if (retentionArg) {
  config.retention = parseInt(retentionArg.split('=')[1]) || 7;
}

// S3 Client
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
});

/**
 * Generate backup filename with timestamp
 */
function generateBackupFilename(): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  return `flux-ai-backup-${timestamp}.sql`;
}

/**
 * Parse database URL to get connection details
 */
function parseDatabaseUrl(url: string): {
  host: string;
  port: string;
  database: string;
  user: string;
  password: string;
} {
  const regex = /postgres(?:ql)?:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)/;
  const match = url.match(regex);
  
  if (!match) {
    throw new Error('Invalid DATABASE_URL format');
  }
  
  return {
    user: match[1],
    password: match[2],
    host: match[3],
    port: match[4],
    database: match[5].split('?')[0],
  };
}

/**
 * Create database backup using pg_dump
 */
async function createBackup(): Promise<string> {
  console.log('📦 Starting database backup...');
  
  // Ensure backup directory exists
  if (!fs.existsSync(config.backupDir)) {
    fs.mkdirSync(config.backupDir, { recursive: true });
  }
  
  const filename = generateBackupFilename();
  const filepath = path.join(config.backupDir, filename);
  
  const dbConfig = parseDatabaseUrl(config.databaseUrl);
  
  // Set PGPASSWORD environment variable for pg_dump
  const env = {
    ...process.env,
    PGPASSWORD: dbConfig.password,
  };
  
  // Run pg_dump
  const command = `pg_dump -h ${dbConfig.host} -p ${dbConfig.port} -U ${dbConfig.user} -d ${dbConfig.database} -F p -f "${filepath}"`;
  
  try {
    execSync(command, { env, stdio: 'pipe' });
    console.log(`✅ Backup created: ${filepath}`);
    
    // Get file size
    const stats = fs.statSync(filepath);
    console.log(`   Size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
    
    return filepath;
  } catch (error: any) {
    console.error('❌ Backup failed:', error.message);
    throw error;
  }
}

/**
 * Upload backup to S3
 */
async function uploadToS3Bucket(filepath: string): Promise<string> {
  if (!config.s3Bucket) {
    throw new Error('BACKUP_S3_BUCKET environment variable not set');
  }
  
  console.log('☁️  Uploading to S3...');
  
  const filename = path.basename(filepath);
  const key = `${config.s3Prefix}${filename}`;
  
  const fileContent = fs.readFileSync(filepath);
  
  await s3Client.send(new PutObjectCommand({
    Bucket: config.s3Bucket,
    Key: key,
    Body: fileContent,
    ContentType: 'application/sql',
    Metadata: {
      'backup-date': new Date().toISOString(),
      'source': 'flux-ai-pro',
    },
  }));
  
  console.log(`✅ Uploaded to s3://${config.s3Bucket}/${key}`);
  return key;
}

/**
 * Clean up old backups (local and S3)
 */
async function cleanupOldBackups(): Promise<void> {
  console.log(`🧹 Cleaning up old backups (keeping last ${config.retention})...`);
  
  // Clean local backups
  if (fs.existsSync(config.backupDir)) {
    const files = fs.readdirSync(config.backupDir)
      .filter(f => f.startsWith('flux-ai-backup-') && f.endsWith('.sql'))
      .sort()
      .reverse();
    
    const toDelete = files.slice(config.retention);
    for (const file of toDelete) {
      const filepath = path.join(config.backupDir, file);
      fs.unlinkSync(filepath);
      console.log(`   Deleted local: ${file}`);
    }
  }
  
  // Clean S3 backups
  if (config.s3Bucket) {
    try {
      const response = await s3Client.send(new ListObjectsV2Command({
        Bucket: config.s3Bucket,
        Prefix: config.s3Prefix,
      }));
      
      const objects = (response.Contents || [])
        .filter(obj => obj.Key?.endsWith('.sql'))
        .sort((a, b) => (b.LastModified?.getTime() || 0) - (a.LastModified?.getTime() || 0));
      
      const toDelete = objects.slice(config.retention);
      for (const obj of toDelete) {
        if (obj.Key) {
          await s3Client.send(new DeleteObjectCommand({
            Bucket: config.s3Bucket,
            Key: obj.Key,
          }));
          console.log(`   Deleted S3: ${obj.Key}`);
        }
      }
    } catch (error: any) {
      console.warn('⚠️  S3 cleanup failed:', error.message);
    }
  }
}

/**
 * Main backup function
 */
async function main(): Promise<void> {
  console.log('='.repeat(50));
  console.log('FLUX AI PRO - Database Backup');
  console.log('='.repeat(50));
  console.log(`Time: ${new Date().toISOString()}`);
  console.log('');
  
  if (!config.databaseUrl) {
    console.error('❌ DATABASE_URL environment variable not set');
    process.exit(1);
  }
  
  try {
    // Create backup
    const backupPath = await createBackup();
    
    // Upload to S3 if requested
    if (uploadToS3) {
      await uploadToS3Bucket(backupPath);
      
      // Remove local file if cleanup requested
      if (cleanupLocal) {
        fs.unlinkSync(backupPath);
        console.log('🗑️  Local backup removed');
      }
    }
    
    // Cleanup old backups
    await cleanupOldBackups();
    
    console.log('');
    console.log('✅ Backup completed successfully!');
    console.log('='.repeat(50));
  } catch (error: any) {
    console.error('');
    console.error('❌ Backup failed:', error.message);
    process.exit(1);
  }
}

// Run
main();
