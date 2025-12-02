#!/usr/bin/env node

/**
 * Migration & Seed Task Runner
 * Single script for database setup and seeding
 */

import { execSync } from 'child_process';
import { z } from 'zod';

// ============================================
// ENVIRONMENT VALIDATION
// ============================================

const requiredEnvSchema = z.object({
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  REDIS_HOST: z.string().optional(),
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
});

function validateEnvironment(): boolean {
  console.log('🔍 Validating environment variables...\n');

  const result = requiredEnvSchema.safeParse(process.env);

  if (!result.success) {
    console.error('❌ Environment validation failed:\n');
    
    for (const issue of result.error.issues) {
      console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
    }
    
    console.error('\n⚠️  Please check your .env file and try again.\n');
    return false;
  }

  // Additional checks
  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction) {
    // Check for default secrets in production
    const jwtAccess = process.env.JWT_ACCESS_SECRET || '';
    const jwtRefresh = process.env.JWT_REFRESH_SECRET || '';

    if (
      jwtAccess.includes('change-this') ||
      jwtAccess.includes('secret') ||
      jwtRefresh.includes('change-this') ||
      jwtRefresh.includes('secret')
    ) {
      console.error('❌ Production environment must not use default JWT secrets');
      return false;
    }

    if (jwtAccess.length < 64 || jwtRefresh.length < 64) {
      console.error('❌ Production JWT secrets must be at least 64 characters');
      return false;
    }
  }

  console.log('✅ Environment validation passed\n');
  return true;
}

// ============================================
// COMMAND EXECUTION
// ============================================

function runCommand(command: string, description: string): boolean {
  console.log(`📦 ${description}...`);
  
  try {
    execSync(command, { stdio: 'inherit' });
    console.log(`✅ ${description} completed\n`);
    return true;
  } catch (error) {
    console.error(`❌ ${description} failed\n`);
    return false;
  }
}

// ============================================
// MAIN TASKS
// ============================================

async function runMigrations(): Promise<boolean> {
  console.log('\n🗄️  Running Database Migrations\n');
  console.log('='.repeat(50) + '\n');

  // Generate Prisma client
  if (!runCommand('npx prisma generate', 'Generating Prisma client')) {
    return false;
  }

  // Run migrations
  const isProduction = process.env.NODE_ENV === 'production';
  const migrateCommand = isProduction
    ? 'npx prisma migrate deploy'
    : 'npx prisma migrate dev';

  if (!runCommand(migrateCommand, 'Running migrations')) {
    return false;
  }

  return true;
}

async function runSeed(): Promise<boolean> {
  console.log('\n🌱 Seeding Database\n');
  console.log('='.repeat(50) + '\n');

  return runCommand('npx prisma db seed', 'Seeding database');
}

async function resetDatabase(): Promise<boolean> {
  console.log('\n🔄 Resetting Database\n');
  console.log('='.repeat(50) + '\n');

  console.log('⚠️  WARNING: This will delete all data!\n');

  return runCommand('npx prisma migrate reset --force', 'Resetting database');
}

async function checkConnection(): Promise<boolean> {
  console.log('\n🔌 Checking Database Connection\n');
  console.log('='.repeat(50) + '\n');

  try {
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();

    await prisma.$connect();
    console.log('✅ Database connection successful\n');

    // Get some stats
    const userCount = await prisma.user.count();
    const templateCount = await prisma.template.count();
    const imageCount = await prisma.image.count();

    console.log('📊 Database Statistics:');
    console.log(`   Users: ${userCount}`);
    console.log(`   Templates: ${templateCount}`);
    console.log(`   Images: ${imageCount}\n`);

    await prisma.$disconnect();
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
}

// ============================================
// CLI INTERFACE
// ============================================

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const command = args[0] || 'all';

  console.log('\n🚀 FLUX AI PRO - Database Setup\n');
  console.log('='.repeat(50) + '\n');

  // Always validate environment first
  if (!validateEnvironment()) {
    process.exit(1);
  }

  let success = true;

  switch (command) {
    case 'migrate':
      success = await runMigrations();
      break;

    case 'seed':
      success = await runSeed();
      break;

    case 'reset':
      success = await resetDatabase();
      break;

    case 'check':
      success = await checkConnection();
      break;

    case 'all':
      success = await runMigrations();
      if (success) {
        success = await runSeed();
      }
      if (success) {
        success = await checkConnection();
      }
      break;

    case 'help':
      console.log('Available commands:');
      console.log('  migrate  - Run database migrations');
      console.log('  seed     - Seed the database');
      console.log('  reset    - Reset database (WARNING: deletes all data)');
      console.log('  check    - Check database connection');
      console.log('  all      - Run migrate + seed + check');
      console.log('  help     - Show this help message');
      break;

    default:
      console.error(`Unknown command: ${command}`);
      console.log('Run with "help" for available commands');
      process.exit(1);
  }

  if (success) {
    console.log('\n✅ All tasks completed successfully!\n');
  } else {
    console.log('\n❌ Some tasks failed. Check the output above.\n');
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('Unexpected error:', error);
  process.exit(1);
});
