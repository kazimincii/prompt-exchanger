#!/usr/bin/env node

/**
 * Secrets Management Utility
 * 
 * .env denetimi ve güvenlik kontrolleri:
 * - Eksik environment variable'ları tespit eder
 * - Zayıf/default değerleri kontrol eder
 * - Build output'ta secret sızıntısı arar
 * - .env.example ile senkronizasyon kontrolü
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// ============================================
// CONFIGURATION
// ============================================

const ENV_FILES = ['.env', '.env.local', '.env.production', '.env.staging'];
const EXAMPLE_FILE = '.env.example';

// Required variables for production
const REQUIRED_VARS = {
  backend: [
    'DATABASE_URL',
    'REDIS_URL',
    'JWT_SECRET',
    'JWT_REFRESH_SECRET',
    'NODE_ENV',
    'PORT',
  ],
  frontend: [
    'NEXT_PUBLIC_API_URL',
  ],
  'prompt-builder': [
    'NEXT_PUBLIC_API_URL',
  ],
};

// Variables that should never be in client bundle
const SERVER_ONLY_VARS = [
  'DATABASE_URL',
  'REDIS_URL',
  'JWT_SECRET',
  'JWT_REFRESH_SECRET',
  'SIGNED_URL_SECRET',
  'STRIPE_SECRET_KEY',
  'AWS_SECRET_ACCESS_KEY',
  'OPENAI_API_KEY',
  'ANTHROPIC_API_KEY',
];

// Patterns that indicate weak values
const WEAK_VALUE_PATTERNS = [
  /^password$/i,
  /^secret$/i,
  /^changeme$/i,
  /^change-me$/i,
  /^default$/i,
  /^test$/i,
  /^development$/i,
  /^123456$/,
  /^admin$/i,
  /^root$/i,
];

// ============================================
// HELPERS
// ============================================

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return null;
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const vars = {};

  content.split('\n').forEach((line) => {
    // Skip comments and empty lines
    if (!line.trim() || line.trim().startsWith('#')) {
      return;
    }

    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
      const key = match[1].trim();
      let value = match[2].trim();

      // Remove quotes
      if ((value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }

      vars[key] = value;
    }
  });

  return vars;
}

function isWeakValue(value) {
  if (!value || value.length < 8) return true;
  return WEAK_VALUE_PATTERNS.some((pattern) => pattern.test(value));
}

function scanDirectory(dir, patterns) {
  const results = [];
  
  function scan(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      
      // Skip node_modules, .git, etc.
      if (entry.name === 'node_modules' || 
          entry.name === '.git' ||
          entry.name === '.next' ||
          entry.name === 'dist' ||
          entry.name === 'build') {
        continue;
      }
      
      if (entry.isDirectory()) {
        scan(fullPath);
      } else if (entry.isFile()) {
        // Only scan relevant files
        const ext = path.extname(entry.name);
        if (['.js', '.ts', '.tsx', '.jsx', '.json', '.html'].includes(ext)) {
          try {
            const content = fs.readFileSync(fullPath, 'utf-8');
            
            for (const pattern of patterns) {
              const matches = content.match(pattern);
              if (matches) {
                results.push({
                  file: fullPath,
                  matches: matches.slice(0, 3), // Limit matches
                });
              }
            }
          } catch (e) {
            // Skip files that can't be read
          }
        }
      }
    }
  }
  
  scan(dir);
  return results;
}

// ============================================
// CHECKS
// ============================================

function checkEnvFiles(projectDir) {
  console.log('\n📋 Checking .env files...\n');
  const issues = [];
  const warnings = [];
  
  const projectName = path.basename(projectDir);
  const requiredVars = REQUIRED_VARS[projectName] || [];
  
  // Load .env.example
  const examplePath = path.join(projectDir, EXAMPLE_FILE);
  const exampleVars = parseEnvFile(examplePath) || {};
  
  // Check each env file
  for (const envFile of ENV_FILES) {
    const envPath = path.join(projectDir, envFile);
    
    if (!fs.existsSync(envPath)) {
      continue;
    }
    
    console.log(`  📄 ${envFile}`);
    
    const envVars = parseEnvFile(envPath);
    
    // Check for required variables
    for (const required of requiredVars) {
      if (!envVars[required]) {
        issues.push(`${envFile}: Missing required variable ${required}`);
      }
    }
    
    // Check for weak values
    for (const [key, value] of Object.entries(envVars)) {
      if (SERVER_ONLY_VARS.some((v) => key.includes(v))) {
        if (isWeakValue(value)) {
          issues.push(`${envFile}: ${key} has a weak value`);
        }
      }
    }
    
    // Check sync with .env.example
    if (Object.keys(exampleVars).length > 0) {
      const missingInExample = Object.keys(envVars).filter(
        (k) => !exampleVars.hasOwnProperty(k) && !k.startsWith('NEXT_PUBLIC_')
      );
      
      if (missingInExample.length > 0) {
        warnings.push(
          `${envFile}: Variables not in .env.example: ${missingInExample.join(', ')}`
        );
      }
    }
  }
  
  return { issues, warnings };
}

function checkBuildOutput(projectDir) {
  console.log('\n🔍 Scanning build output for secrets...\n');
  const issues = [];
  
  const buildDirs = [
    path.join(projectDir, '.next'),
    path.join(projectDir, 'dist'),
    path.join(projectDir, 'build'),
  ];
  
  // Patterns to search for
  const secretPatterns = SERVER_ONLY_VARS.map(
    (v) => new RegExp(`${v}\\s*[:=]\\s*["'][^"']+["']`, 'g')
  );
  
  for (const buildDir of buildDirs) {
    if (!fs.existsSync(buildDir)) {
      continue;
    }
    
    console.log(`  📁 Scanning ${path.basename(buildDir)}/`);
    
    const results = scanDirectory(buildDir, secretPatterns);
    
    for (const result of results) {
      issues.push(`Potential secret in build: ${result.file}`);
    }
  }
  
  if (issues.length === 0) {
    console.log('  ✅ No secrets found in build output');
  }
  
  return { issues, warnings: [] };
}

function checkSourceCode(projectDir) {
  console.log('\n🔍 Scanning source code for hardcoded secrets...\n');
  const issues = [];
  const warnings = [];
  
  const srcDirs = [
    path.join(projectDir, 'src'),
    path.join(projectDir, 'app'),
    path.join(projectDir, 'pages'),
  ];
  
  // Patterns for hardcoded secrets
  const patterns = [
    // API keys
    /['"](sk-[a-zA-Z0-9]{48})['"]/g, // OpenAI
    /['"](sk_live_[a-zA-Z0-9]+)['"]/g, // Stripe
    /['"]AKIA[A-Z0-9]{16}['"]/g, // AWS
    
    // Generic patterns
    /password\s*[:=]\s*['"][^'"]{8,}['"]/gi,
    /secret\s*[:=]\s*['"][^'"]{8,}['"]/gi,
    /api[_-]?key\s*[:=]\s*['"][^'"]{8,}['"]/gi,
  ];
  
  for (const srcDir of srcDirs) {
    if (!fs.existsSync(srcDir)) {
      continue;
    }
    
    console.log(`  📁 Scanning ${path.basename(srcDir)}/`);
    
    const results = scanDirectory(srcDir, patterns);
    
    for (const result of results) {
      // Check if it's in a test file
      if (result.file.includes('.test.') || result.file.includes('.spec.')) {
        warnings.push(`Potential test secret: ${result.file}`);
      } else {
        issues.push(`Potential hardcoded secret: ${result.file}`);
      }
    }
  }
  
  if (issues.length === 0 && warnings.length === 0) {
    console.log('  ✅ No hardcoded secrets found');
  }
  
  return { issues, warnings };
}

function checkGitignore(projectDir) {
  console.log('\n📄 Checking .gitignore...\n');
  const issues = [];
  const warnings = [];
  
  const gitignorePath = path.join(projectDir, '.gitignore');
  
  if (!fs.existsSync(gitignorePath)) {
    issues.push('.gitignore file not found');
    return { issues, warnings };
  }
  
  const content = fs.readFileSync(gitignorePath, 'utf-8');
  
  const requiredPatterns = [
    '.env',
    '.env.local',
    '.env.production',
    'node_modules',
  ];
  
  for (const pattern of requiredPatterns) {
    if (!content.includes(pattern)) {
      warnings.push(`.gitignore may be missing: ${pattern}`);
    }
  }
  
  if (warnings.length === 0) {
    console.log('  ✅ .gitignore looks good');
  }
  
  return { issues, warnings };
}

// ============================================
// UTILITIES
// ============================================

function generateSecureValue(length = 32) {
  return crypto.randomBytes(length).toString('base64url');
}

function generateEnvExample(projectDir) {
  console.log('\n📝 Generating .env.example...\n');
  
  const projectName = path.basename(projectDir);
  const requiredVars = REQUIRED_VARS[projectName] || [];
  
  let content = '# Environment Variables\n';
  content += '# Copy this file to .env and fill in the values\n\n';
  
  for (const varName of requiredVars) {
    if (varName.includes('SECRET') || varName.includes('KEY')) {
      content += `${varName}=your-${varName.toLowerCase().replace(/_/g, '-')}-here\n`;
    } else if (varName.includes('URL')) {
      content += `${varName}=http://localhost:3000\n`;
    } else if (varName === 'NODE_ENV') {
      content += `${varName}=development\n`;
    } else if (varName === 'PORT') {
      content += `${varName}=3000\n`;
    } else {
      content += `${varName}=\n`;
    }
  }
  
  const examplePath = path.join(projectDir, '.env.example');
  fs.writeFileSync(examplePath, content);
  
  console.log(`  ✅ Generated ${examplePath}`);
}

// ============================================
// MAIN
// ============================================

function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'check';
  const projectDir = args[1] || process.cwd();
  
  console.log('🔐 Secrets Management Utility\n');
  console.log('='.repeat(50));
  
  switch (command) {
    case 'check': {
      let allIssues = [];
      let allWarnings = [];
      
      const envCheck = checkEnvFiles(projectDir);
      allIssues.push(...envCheck.issues);
      allWarnings.push(...envCheck.warnings);
      
      const gitignoreCheck = checkGitignore(projectDir);
      allIssues.push(...gitignoreCheck.issues);
      allWarnings.push(...gitignoreCheck.warnings);
      
      const sourceCheck = checkSourceCode(projectDir);
      allIssues.push(...sourceCheck.issues);
      allWarnings.push(...sourceCheck.warnings);
      
      const buildCheck = checkBuildOutput(projectDir);
      allIssues.push(...buildCheck.issues);
      allWarnings.push(...buildCheck.warnings);
      
      // Summary
      console.log('\n' + '='.repeat(50));
      console.log('\n📊 Summary\n');
      
      if (allIssues.length > 0) {
        console.log('❌ Issues:');
        allIssues.forEach((i) => console.log(`   - ${i}`));
      }
      
      if (allWarnings.length > 0) {
        console.log('\n⚠️  Warnings:');
        allWarnings.forEach((w) => console.log(`   - ${w}`));
      }
      
      if (allIssues.length === 0 && allWarnings.length === 0) {
        console.log('✅ All checks passed!\n');
      }
      
      // Exit code
      process.exit(allIssues.length > 0 ? 1 : 0);
      break;
    }
    
    case 'generate-example':
      generateEnvExample(projectDir);
      break;
    
    case 'generate-secret':
      console.log('\n🔑 Generated secure secrets:\n');
      console.log(`JWT_SECRET=${generateSecureValue(64)}`);
      console.log(`JWT_REFRESH_SECRET=${generateSecureValue(64)}`);
      console.log(`SIGNED_URL_SECRET=${generateSecureValue(32)}`);
      break;
    
    default:
      console.log(`
Usage: node secrets-manager.js [command] [project-dir]

Commands:
  check             Run all security checks (default)
  generate-example  Generate .env.example file
  generate-secret   Generate secure random secrets
      `);
  }
}

main();
