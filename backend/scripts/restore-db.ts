/**
 * ===================================
 * DATABASE RESTORE SCRIPT
 * ===================================
 * Restore PostgreSQL database from backup
 * 
 * Usage:
 *   npx tsx scripts/restore-db.ts <backup-file>
 *   npx tsx scripts/restore-db.ts --from-s3 <s3-key>
 *   npx tsx scripts/restore-db.ts --list-s3
 * 
 * Options:
 *   --from-s3     Download and restore from S3
 *   --list-s3     List available S3 backups
 *   --dry-run     Show what would be done without executing
 */

import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { S3Client, GetObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { Readable } from 'stream';

// Configuration
const config = {
  backupDir: process.env.BACKUP_DIR || './backups',
  s3Bucket: process.env.BACKUP_S3_BUCKET || '',
  s3Prefix: process.env.BACKUP_S3_PREFIX || 'db-backups/',
  databaseUrl: process.env.DATABASE_URL || '',
};

// Parse command line arguments
const args = process.argv.slice(2);
const fromS3 = args.includes('--from-s3');
const listS3 = args.includes('--list-s3');
const dryRun = args.includes('--dry-run');
const backupFile = args.find(arg => !arg.startsWith('--'));

// S3 Client
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
});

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
 * List available S3 backups
 */
async function listS3Backups(): Promise<void> {
  if (!config.s3Bucket) {
    console.error('❌ BACKUP_S3_BUCKET environment variable not set');
    process.exit(1);
  }
  
  console.log('📋 Available S3 backups:');
  console.log('');
  
  const response = await s3Client.send(new ListObjectsV2Command({
    Bucket: config.s3Bucket,
    Prefix: config.s3Prefix,
  }));
  
  const objects = (response.Contents || [])
    .filter(obj => obj.Key?.endsWith('.sql'))
    .sort((a, b) => (b.LastModified?.getTime() || 0) - (a.LastModified?.getTime() || 0));
  
  if (objects.length === 0) {
    console.log('No backups found.');
    return;
  }
  
  objects.forEach((obj, index) => {
    const size = ((obj.Size || 0) / 1024 / 1024).toFixed(2);
    const date = obj.LastModified?.toISOString() || 'Unknown';
    console.log(`${index + 1}. ${obj.Key}`);
    console.log(`   Size: ${size} MB | Date: ${date}`);
  });
}

/**
 * Download backup from S3
 */
async function downloadFromS3(key: string): Promise<string> {
  if (!config.s3Bucket) {
    throw new Error('BACKUP_S3_BUCKET environment variable not set');
  }
  
  console.log(`☁️  Downloading from S3: ${key}`);
  
  const response = await s3Client.send(new GetObjectCommand({
    Bucket: config.s3Bucket,
    Key: key,
  }));
  
  if (!response.Body) {
    throw new Error('Empty response from S3');
  }
  
  // Ensure backup directory exists
  if (!fs.existsSync(config.backupDir)) {
    fs.mkdirSync(config.backupDir, { recursive: true });
  }
  
  const filename = path.basename(key);
  const filepath = path.join(config.backupDir, filename);
  
  // Stream to file
  const stream = response.Body as Readable;
  const writeStream = fs.createWriteStream(filepath);
  
  await new Promise<void>((resolve, reject) => {
    stream.pipe(writeStream);
    stream.on('error', reject);
    writeStream.on('finish', resolve);
    writeStream.on('error', reject);
  });
  
  console.log(`✅ Downloaded to: ${filepath}`);
  return filepath;
}

/**
 * Restore database from backup file
 */
async function restoreDatabase(filepath: string): Promise<void> {
  if (!fs.existsSync(filepath)) {
    throw new Error(`Backup file not found: ${filepath}`);
  }
  
  console.log(`📦 Restoring database from: ${filepath}`);
  
  const dbConfig = parseDatabaseUrl(config.databaseUrl);
  
  if (dryRun) {
    console.log('');
    console.log('🔍 DRY RUN - Would execute:');
    console.log(`   Host: ${dbConfig.host}:${dbConfig.port}`);
    console.log(`   Database: ${dbConfig.database}`);
    console.log(`   User: ${dbConfig.user}`);
    console.log(`   File: ${filepath}`);
    return;
  }
  
  // Confirm before proceeding
  console.log('');
  console.log('⚠️  WARNING: This will overwrite the existing database!');
  console.log(`   Database: ${dbConfig.database}`);
  console.log(`   Host: ${dbConfig.host}`);
  console.log('');
  
  // Set PGPASSWORD environment variable
  const env = {
    ...process.env,
    PGPASSWORD: dbConfig.password,
  };
  
  // Drop and recreate database
  console.log('🗑️  Dropping existing database...');
  try {
    execSync(
      `psql -h ${dbConfig.host} -p ${dbConfig.port} -U ${dbConfig.user} -d postgres -c "DROP DATABASE IF EXISTS ${dbConfig.database}"`,
      { env, stdio: 'pipe' }
    );
  } catch (error) {
    console.warn('⚠️  Could not drop database (may not exist)');
  }
  
  console.log('📝 Creating database...');
  execSync(
    `psql -h ${dbConfig.host} -p ${dbConfig.port} -U ${dbConfig.user} -d postgres -c "CREATE DATABASE ${dbConfig.database}"`,
    { env, stdio: 'pipe' }
  );
  
  console.log('📥 Restoring data...');
  execSync(
    `psql -h ${dbConfig.host} -p ${dbConfig.port} -U ${dbConfig.user} -d ${dbConfig.database} -f "${filepath}"`,
    { env, stdio: 'pipe' }
  );
  
  console.log('✅ Database restored successfully!');
}

/**
 * Main function
 */
async function main(): Promise<void> {
  console.log('='.repeat(50));
  console.log('FLUX AI PRO - Database Restore');
  console.log('='.repeat(50));
  console.log('');
  
  // List S3 backups
  if (listS3) {
    await listS3Backups();
    return;
  }
  
  // Validate inputs
  if (!backupFile) {
    console.error('❌ Please specify a backup file or S3 key');
    console.log('');
    console.log('Usage:');
    console.log('  npx tsx scripts/restore-db.ts <backup-file>');
    console.log('  npx tsx scripts/restore-db.ts --from-s3 <s3-key>');
    console.log('  npx tsx scripts/restore-db.ts --list-s3');
    process.exit(1);
  }
  
  if (!config.databaseUrl) {
    console.error('❌ DATABASE_URL environment variable not set');
    process.exit(1);
  }
  
  try {
    let filepath = backupFile;
    
    // Download from S3 if requested
    if (fromS3) {
      filepath = await downloadFromS3(backupFile);
    }
    
    // Restore database
    await restoreDatabase(filepath);
    
    console.log('');
    console.log('='.repeat(50));
  } catch (error: any) {
    console.error('');
    console.error('❌ Restore failed:', error.message);
    process.exit(1);
  }
}

// Run
main();
