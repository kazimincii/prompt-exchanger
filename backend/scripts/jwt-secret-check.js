#!/usr/bin/env node

/**
 * JWT Secret CI Security Check
 * 
 * CI/CD pipeline'da çalışarak:
 * - Default/weak JWT secret kullanımını engeller
 * - Production ortamında güvenlik kontrolü yapar
 * - Build fail eşiği belirler
 */

const crypto = require('crypto');

// Yasaklı/zayıf secret'lar
const BANNED_SECRETS = [
  'secret',
  'jwt-secret',
  'jwt_secret',
  'your-secret-key',
  'your_secret_key',
  'change-me',
  'changeme',
  'supersecret',
  'super_secret',
  'mysecret',
  'my_secret',
  'password',
  'test',
  'development',
  'dev',
  'local',
  '123456',
  'qwerty',
  'default',
];

// Minimum gereksinimler
const MIN_SECRET_LENGTH = 32;
const MIN_ENTROPY_BITS = 128;

/**
 * Calculate Shannon entropy of a string
 */
function calculateEntropy(str) {
  const freq = {};
  for (const char of str) {
    freq[char] = (freq[char] || 0) + 1;
  }

  let entropy = 0;
  const len = str.length;

  for (const count of Object.values(freq)) {
    const p = count / len;
    entropy -= p * Math.log2(p);
  }

  return entropy * len; // Total bits of entropy
}

/**
 * Check if secret looks like it was auto-generated
 */
function looksGenerated(secret) {
  // Check for common patterns in generated secrets
  const hexPattern = /^[a-f0-9]+$/i;
  const base64Pattern = /^[A-Za-z0-9+/=]+$/;
  const uuidPattern = /^[a-f0-9-]{36}$/i;

  return (
    hexPattern.test(secret) ||
    base64Pattern.test(secret) ||
    uuidPattern.test(secret)
  );
}

/**
 * Check if secret contains common weak patterns
 */
function hasWeakPatterns(secret) {
  const weakPatterns = [
    /^(.)\1+$/, // All same character
    /^(..)+$/, // Repeating 2-char pattern
    /^(012|123|234|345|456|567|678|789|890)+/, // Sequential numbers
    /^(abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz)+/i, // Sequential letters
    /password/i,
    /secret/i,
    /token/i,
    /key/i,
  ];

  return weakPatterns.some((pattern) => pattern.test(secret));
}

/**
 * Main validation function
 */
function validateJwtSecret(secret) {
  const issues = [];
  const warnings = [];

  // Check if empty or undefined
  if (!secret) {
    issues.push('JWT_SECRET is not set');
    return { valid: false, issues, warnings };
  }

  // Check against banned secrets
  if (BANNED_SECRETS.includes(secret.toLowerCase())) {
    issues.push(`JWT_SECRET is a known weak/default value: "${secret}"`);
  }

  // Check minimum length
  if (secret.length < MIN_SECRET_LENGTH) {
    issues.push(
      `JWT_SECRET is too short (${secret.length} chars, minimum ${MIN_SECRET_LENGTH})`
    );
  }

  // Check entropy
  const entropy = calculateEntropy(secret);
  if (entropy < MIN_ENTROPY_BITS) {
    issues.push(
      `JWT_SECRET has low entropy (${entropy.toFixed(0)} bits, minimum ${MIN_ENTROPY_BITS})`
    );
  }

  // Check for weak patterns
  if (hasWeakPatterns(secret)) {
    issues.push('JWT_SECRET contains weak/predictable patterns');
  }

  // Warnings (non-blocking)
  if (!looksGenerated(secret) && secret.length < 64) {
    warnings.push('Consider using a longer, randomly generated secret');
  }

  if (secret.includes(' ')) {
    warnings.push('JWT_SECRET contains spaces, which may cause issues');
  }

  return {
    valid: issues.length === 0,
    issues,
    warnings,
    entropy: entropy.toFixed(0),
    length: secret.length,
  };
}

/**
 * Check all security-related environment variables
 */
function checkSecurityEnv() {
  const checks = [];

  // JWT_SECRET
  const jwtCheck = validateJwtSecret(process.env.JWT_SECRET);
  checks.push({
    name: 'JWT_SECRET',
    ...jwtCheck,
  });

  // JWT_REFRESH_SECRET (if separate)
  if (process.env.JWT_REFRESH_SECRET) {
    const refreshCheck = validateJwtSecret(process.env.JWT_REFRESH_SECRET);
    checks.push({
      name: 'JWT_REFRESH_SECRET',
      ...refreshCheck,
    });

    // Check if same as JWT_SECRET
    if (process.env.JWT_SECRET === process.env.JWT_REFRESH_SECRET) {
      checks[checks.length - 1].warnings.push(
        'JWT_REFRESH_SECRET should be different from JWT_SECRET'
      );
    }
  }

  // DATABASE_URL (check for default passwords)
  if (process.env.DATABASE_URL) {
    const dbUrl = process.env.DATABASE_URL;
    const weakDbPatterns = [
      /password=password/i,
      /password=postgres/i,
      /password=root/i,
      /password=admin/i,
      /password=123456/i,
      /:password@/i,
      /:postgres@/i,
      /:root@/i,
    ];

    const dbIssues = [];
    const dbWarnings = [];

    if (weakDbPatterns.some((p) => p.test(dbUrl))) {
      dbIssues.push('DATABASE_URL contains a weak/default password');
    }

    if (dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1')) {
      dbWarnings.push('DATABASE_URL points to localhost (expected in dev)');
    }

    checks.push({
      name: 'DATABASE_URL',
      valid: dbIssues.length === 0,
      issues: dbIssues,
      warnings: dbWarnings,
    });
  }

  // REDIS_URL
  if (process.env.REDIS_URL) {
    const redisUrl = process.env.REDIS_URL;
    const redisIssues = [];
    const redisWarnings = [];

    if (redisUrl.includes(':password@') || redisUrl.includes(':redis@')) {
      redisIssues.push('REDIS_URL contains a weak password');
    }

    checks.push({
      name: 'REDIS_URL',
      valid: redisIssues.length === 0,
      issues: redisIssues,
      warnings: redisWarnings,
    });
  }

  // NODE_ENV
  const nodeEnv = process.env.NODE_ENV;
  const envWarnings = [];

  if (nodeEnv === 'development' || !nodeEnv) {
    envWarnings.push('NODE_ENV is not set to production');
  }

  checks.push({
    name: 'NODE_ENV',
    valid: true, // Warning only
    issues: [],
    warnings: envWarnings,
    value: nodeEnv || 'not set',
  });

  return checks;
}

/**
 * Generate a secure random secret
 */
function generateSecureSecret(length = 64) {
  return crypto.randomBytes(length).toString('base64url');
}

// ============================================
// MAIN
// ============================================

function main() {
  console.log('🔐 Security Environment Check\n');
  console.log('='.repeat(50) + '\n');

  const isProd = process.env.NODE_ENV === 'production';
  const checks = checkSecurityEnv();

  let hasErrors = false;
  let hasWarnings = false;

  for (const check of checks) {
    const icon = check.valid ? '✅' : '❌';
    console.log(`${icon} ${check.name}`);

    if (check.length) {
      console.log(`   Length: ${check.length} chars`);
    }
    if (check.entropy) {
      console.log(`   Entropy: ${check.entropy} bits`);
    }
    if (check.value) {
      console.log(`   Value: ${check.value}`);
    }

    for (const issue of check.issues || []) {
      console.log(`   ❌ ${issue}`);
      hasErrors = true;
    }

    for (const warning of check.warnings || []) {
      console.log(`   ⚠️  ${warning}`);
      hasWarnings = true;
    }

    console.log('');
  }

  console.log('='.repeat(50) + '\n');

  // Summary
  if (hasErrors) {
    console.log('❌ Security check FAILED\n');

    if (isProd) {
      console.log('🚫 Production deployment blocked due to security issues.\n');
      console.log('To fix JWT_SECRET issue, generate a secure secret:');
      console.log(`   ${generateSecureSecret()}\n`);
      process.exit(1);
    } else {
      console.log('⚠️  Development mode - continuing with warnings.\n');
      console.log('Suggested secure secret:');
      console.log(`   ${generateSecureSecret()}\n`);
    }
  } else if (hasWarnings) {
    console.log('⚠️  Security check passed with warnings\n');
  } else {
    console.log('✅ Security check PASSED\n');
  }

  // Exit code
  if (isProd && hasErrors) {
    process.exit(1);
  }
  process.exit(0);
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  validateJwtSecret,
  checkSecurityEnv,
  generateSecureSecret,
};
