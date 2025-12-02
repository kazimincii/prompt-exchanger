#!/usr/bin/env node

/**
 * Security Check Script
 * Run this in CI/CD pipeline to verify security configurations
 * Usage: node security-check.js
 */

const fs = require('fs');
const path = require('path');

console.log('🔒 Running Security Checks...\n');

let exitCode = 0;
const errors = [];
const warnings = [];

// ============================================
// 1. JWT Secret Check
// ============================================

function checkJwtSecret() {
  console.log('1. Checking JWT secrets...');
  
  const jwtSecret = process.env.JWT_SECRET;
  const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;
  
  // Default/weak secrets that should never be used in production
  const weakSecrets = [
    'your-super-secret-jwt-key',
    'secret',
    'jwt-secret',
    'my-secret-key',
    'changeme',
    'development-secret',
    '12345678',
    'password',
    'test',
    'default',
  ];

  if (!jwtSecret) {
    errors.push('JWT_SECRET is not set');
  } else if (weakSecrets.some(weak => jwtSecret.toLowerCase().includes(weak))) {
    errors.push('JWT_SECRET appears to be a weak/default value');
  } else if (jwtSecret.length < 32) {
    errors.push('JWT_SECRET is too short (minimum 32 characters recommended)');
  } else {
    console.log('   ✅ JWT_SECRET is properly configured');
  }

  if (!jwtRefreshSecret) {
    errors.push('JWT_REFRESH_SECRET is not set');
  } else if (weakSecrets.some(weak => jwtRefreshSecret.toLowerCase().includes(weak))) {
    errors.push('JWT_REFRESH_SECRET appears to be a weak/default value');
  } else if (jwtRefreshSecret.length < 32) {
    errors.push('JWT_REFRESH_SECRET is too short (minimum 32 characters recommended)');
  } else {
    console.log('   ✅ JWT_REFRESH_SECRET is properly configured');
  }

  if (jwtSecret === jwtRefreshSecret) {
    warnings.push('JWT_SECRET and JWT_REFRESH_SECRET should be different values');
  }
}

// ============================================
// 2. Environment Check
// ============================================

function checkEnvironment() {
  console.log('2. Checking environment configuration...');
  
  const nodeEnv = process.env.NODE_ENV;
  
  if (!nodeEnv) {
    warnings.push('NODE_ENV is not set');
  } else if (nodeEnv === 'development' || nodeEnv === 'dev') {
    errors.push('NODE_ENV is set to development in production build');
  } else {
    console.log('   ✅ NODE_ENV is properly configured');
  }
}

// ============================================
// 3. Database Security Check
// ============================================

function checkDatabaseSecurity() {
  console.log('3. Checking database configuration...');
  
  const dbUrl = process.env.DATABASE_URL || '';
  
  if (!dbUrl) {
    errors.push('DATABASE_URL is not set');
    return;
  }

  // Check for insecure database URLs
  if (dbUrl.includes('localhost') && process.env.NODE_ENV === 'production') {
    errors.push('DATABASE_URL points to localhost in production');
  }

  if (dbUrl.includes(':5432') && !dbUrl.includes('sslmode=require')) {
    warnings.push('DATABASE_URL should include sslmode=require for production');
  }

  // Check for default passwords
  const defaultPasswords = ['password', 'postgres', 'admin', '12345', 'root'];
  if (defaultPasswords.some(pwd => dbUrl.toLowerCase().includes(`:${pwd}@`))) {
    errors.push('DATABASE_URL appears to use a default/weak password');
  } else {
    console.log('   ✅ DATABASE_URL appears secure');
  }
}

// ============================================
// 4. API Keys Check
// ============================================

function checkApiKeys() {
  console.log('4. Checking API key configuration...');
  
  const requiredKeys = [
    'OPENAI_API_KEY',
    'REPLICATE_API_TOKEN',
    'STRIPE_SECRET_KEY',
  ];

  const missingKeys = [];
  
  for (const key of requiredKeys) {
    if (!process.env[key]) {
      missingKeys.push(key);
    }
  }

  if (missingKeys.length > 0) {
    warnings.push(`Missing optional API keys: ${missingKeys.join(', ')}`);
  } else {
    console.log('   ✅ All API keys are configured');
  }

  // Check for exposed keys in build output
  const buildDir = path.join(process.cwd(), 'dist');
  if (fs.existsSync(buildDir)) {
    const checkForExposedSecrets = (dir) => {
      const files = fs.readdirSync(dir);
      for (const file of files) {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        if (stat.isDirectory()) {
          checkForExposedSecrets(filePath);
        } else if (file.endsWith('.js') || file.endsWith('.mjs')) {
          const content = fs.readFileSync(filePath, 'utf8');
          // Check for potential exposed secrets
          if (content.includes('sk_live_') || content.includes('sk_test_')) {
            errors.push(`Potential exposed Stripe key found in ${file}`);
          }
          if (content.includes('sk-') && content.length > 50) {
            warnings.push(`Potential exposed OpenAI key found in ${file}`);
          }
        }
      }
    };
    checkForExposedSecrets(buildDir);
  }
}

// ============================================
// 5. CORS Configuration Check
// ============================================

function checkCorsConfig() {
  console.log('5. Checking CORS configuration...');
  
  const frontendUrl = process.env.FRONTEND_URL;
  
  if (!frontendUrl) {
    warnings.push('FRONTEND_URL is not set - CORS may use default localhost origins');
  } else if (frontendUrl.includes('*')) {
    errors.push('FRONTEND_URL contains wildcard - this is insecure');
  } else {
    console.log('   ✅ CORS origin is configured');
  }
}

// ============================================
// 6. Redis Security Check
// ============================================

function checkRedisSecurity() {
  console.log('6. Checking Redis configuration...');
  
  const redisUrl = process.env.REDIS_URL;
  
  if (!redisUrl) {
    warnings.push('REDIS_URL is not set');
    return;
  }

  if (redisUrl.includes('localhost') && process.env.NODE_ENV === 'production') {
    warnings.push('REDIS_URL points to localhost in production');
  }

  if (!redisUrl.includes('rediss://') && process.env.NODE_ENV === 'production') {
    warnings.push('Consider using TLS for Redis connection (rediss://)');
  } else {
    console.log('   ✅ Redis configuration appears secure');
  }
}

// ============================================
// 7. .env File Security Check
// ============================================

function checkEnvFiles() {
  console.log('7. Checking .env file security...');
  
  const dangerousFiles = [
    '.env',
    '.env.local',
    '.env.production',
    '.env.development',
  ];

  const buildDirs = ['dist', 'build', '.next', 'out'];
  
  for (const buildDir of buildDirs) {
    const dirPath = path.join(process.cwd(), buildDir);
    if (fs.existsSync(dirPath)) {
      for (const envFile of dangerousFiles) {
        const envPath = path.join(dirPath, envFile);
        if (fs.existsSync(envPath)) {
          errors.push(`${envFile} found in build output (${buildDir})`);
        }
      }
    }
  }

  console.log('   ✅ No .env files found in build output');
}

// ============================================
// Run All Checks
// ============================================

function runChecks() {
  checkJwtSecret();
  checkEnvironment();
  checkDatabaseSecurity();
  checkApiKeys();
  checkCorsConfig();
  checkRedisSecurity();
  checkEnvFiles();

  console.log('\n========================================');
  console.log('Security Check Results');
  console.log('========================================\n');

  if (warnings.length > 0) {
    console.log('⚠️  Warnings:');
    warnings.forEach((w, i) => console.log(`   ${i + 1}. ${w}`));
    console.log();
  }

  if (errors.length > 0) {
    console.log('❌ Errors:');
    errors.forEach((e, i) => console.log(`   ${i + 1}. ${e}`));
    console.log();
    exitCode = 1;
  }

  if (errors.length === 0 && warnings.length === 0) {
    console.log('✅ All security checks passed!\n');
  } else if (errors.length === 0) {
    console.log('✅ Security checks passed with warnings.\n');
  } else {
    console.log('❌ Security checks failed. Please fix the errors above.\n');
  }

  return exitCode;
}

// Run if called directly
if (require.main === module) {
  const code = runChecks();
  process.exit(code);
}

module.exports = { runChecks };
