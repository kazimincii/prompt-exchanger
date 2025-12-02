/**
 * Secrets Management & Leak Detection
 * 
 * Build output'ta gizli anahtar sızıntısı kontrolü.
 * Pre-commit hook ve CI/CD pipeline'ında kullanılabilir.
 */

import * as fs from 'fs';
import * as path from 'path';

// ============================================
// SECRET PATTERNS
// ============================================

interface SecretPattern {
  name: string;
  pattern: RegExp;
  severity: 'critical' | 'high' | 'medium' | 'low';
  description: string;
}

const SECRET_PATTERNS: SecretPattern[] = [
  // API Keys
  {
    name: 'OpenAI API Key',
    pattern: /sk-[a-zA-Z0-9]{20,}/g,
    severity: 'critical',
    description: 'OpenAI API anahtarı tespit edildi',
  },
  {
    name: 'AWS Access Key',
    pattern: /AKIA[A-Z0-9]{16}/g,
    severity: 'critical',
    description: 'AWS Access Key tespit edildi',
  },
  {
    name: 'AWS Secret Key',
    pattern: /[a-zA-Z0-9/+=]{40}/g,
    severity: 'high',
    description: 'Potansiyel AWS Secret Key',
  },
  {
    name: 'Google API Key',
    pattern: /AIza[a-zA-Z0-9_-]{35}/g,
    severity: 'critical',
    description: 'Google API anahtarı tespit edildi',
  },
  {
    name: 'Stripe API Key',
    pattern: /sk_live_[a-zA-Z0-9]{24,}/g,
    severity: 'critical',
    description: 'Stripe canlı API anahtarı tespit edildi',
  },
  {
    name: 'GitHub Token',
    pattern: /ghp_[a-zA-Z0-9]{36}/g,
    severity: 'critical',
    description: 'GitHub Personal Access Token tespit edildi',
  },
  {
    name: 'GitHub OAuth',
    pattern: /gho_[a-zA-Z0-9]{36}/g,
    severity: 'critical',
    description: 'GitHub OAuth token tespit edildi',
  },
  
  // Database
  {
    name: 'PostgreSQL URL with password',
    pattern: /postgres(ql)?:\/\/[^:]+:[^@]+@[^/]+/g,
    severity: 'critical',
    description: 'Şifreli PostgreSQL bağlantı URL\'i tespit edildi',
  },
  {
    name: 'MongoDB URL with password',
    pattern: /mongodb(\+srv)?:\/\/[^:]+:[^@]+@[^/]+/g,
    severity: 'critical',
    description: 'Şifreli MongoDB bağlantı URL\'i tespit edildi',
  },
  {
    name: 'Redis URL with password',
    pattern: /redis:\/\/:[^@]+@[^/]+/g,
    severity: 'high',
    description: 'Şifreli Redis bağlantı URL\'i tespit edildi',
  },

  // JWT & Auth
  {
    name: 'JWT Token',
    pattern: /eyJ[a-zA-Z0-9_-]{10,}\.eyJ[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,}/g,
    severity: 'high',
    description: 'JWT token tespit edildi',
  },
  {
    name: 'Basic Auth Header',
    pattern: /Basic\s+[a-zA-Z0-9+/=]{20,}/g,
    severity: 'high',
    description: 'Basic Auth header tespit edildi',
  },

  // Private Keys
  {
    name: 'RSA Private Key',
    pattern: /-----BEGIN RSA PRIVATE KEY-----/g,
    severity: 'critical',
    description: 'RSA private key tespit edildi',
  },
  {
    name: 'SSH Private Key',
    pattern: /-----BEGIN OPENSSH PRIVATE KEY-----/g,
    severity: 'critical',
    description: 'SSH private key tespit edildi',
  },
  {
    name: 'PGP Private Key',
    pattern: /-----BEGIN PGP PRIVATE KEY BLOCK-----/g,
    severity: 'critical',
    description: 'PGP private key tespit edildi',
  },

  // Miscellaneous
  {
    name: 'Slack Token',
    pattern: /xox[baprs]-[a-zA-Z0-9-]{10,}/g,
    severity: 'high',
    description: 'Slack token tespit edildi',
  },
  {
    name: 'Discord Token',
    pattern: /[MN][A-Za-z\d]{23,}\.[\w-]{6}\.[\w-]{27}/g,
    severity: 'high',
    description: 'Discord bot token tespit edildi',
  },
  {
    name: 'SendGrid API Key',
    pattern: /SG\.[a-zA-Z0-9_-]{22}\.[a-zA-Z0-9_-]{43}/g,
    severity: 'high',
    description: 'SendGrid API anahtarı tespit edildi',
  },
  {
    name: 'Twilio Auth Token',
    pattern: /[a-f0-9]{32}/g,
    severity: 'medium',
    description: 'Potansiyel Twilio Auth Token',
  },
];

// ============================================
// FILE PATTERNS TO SCAN
// ============================================

const SCAN_EXTENSIONS = [
  '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs',
  '.json', '.yaml', '.yml', '.env', '.toml',
  '.md', '.txt', '.html', '.css', '.scss',
];

const IGNORE_DIRS = [
  'node_modules',
  '.git',
  '.next',
  'dist',
  'build',
  '.cache',
  'coverage',
  '.nyc_output',
];

const IGNORE_FILES = [
  'package-lock.json',
  'yarn.lock',
  'pnpm-lock.yaml',
];

// ============================================
// SCANNER
// ============================================

interface ScanResult {
  file: string;
  line: number;
  column: number;
  pattern: SecretPattern;
  match: string;
  context: string;
}

interface ScanSummary {
  totalFiles: number;
  scannedFiles: number;
  findings: ScanResult[];
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
}

function maskSecret(secret: string): string {
  if (secret.length <= 8) return '***';
  return secret.substring(0, 4) + '***' + secret.substring(secret.length - 4);
}

function getFileExtension(filepath: string): string {
  return path.extname(filepath).toLowerCase();
}

function shouldScanFile(filepath: string): boolean {
  const ext = getFileExtension(filepath);
  const basename = path.basename(filepath);
  
  if (IGNORE_FILES.includes(basename)) return false;
  if (!SCAN_EXTENSIONS.includes(ext)) return false;
  
  return true;
}

function shouldIgnoreDir(dirPath: string): boolean {
  const dirname = path.basename(dirPath);
  return IGNORE_DIRS.includes(dirname);
}

function getLineContext(content: string, index: number): { line: number; column: number; context: string } {
  const lines = content.substring(0, index).split('\n');
  const line = lines.length;
  const column = lines[lines.length - 1].length + 1;
  
  const allLines = content.split('\n');
  const contextStart = Math.max(0, line - 2);
  const contextEnd = Math.min(allLines.length, line + 1);
  const context = allLines.slice(contextStart, contextEnd).join('\n');
  
  return { line, column, context };
}

function scanContent(content: string, filepath: string): ScanResult[] {
  const results: ScanResult[] = [];
  
  for (const pattern of SECRET_PATTERNS) {
    const regex = new RegExp(pattern.pattern);
    let match: RegExpExecArray | null;
    
    // Reset lastIndex for global patterns
    regex.lastIndex = 0;
    
    while ((match = regex.exec(content)) !== null) {
      const { line, column, context } = getLineContext(content, match.index);
      
      results.push({
        file: filepath,
        line,
        column,
        pattern,
        match: maskSecret(match[0]),
        context: context.substring(0, 200),
      });
      
      // Prevent infinite loop for non-global patterns
      if (!pattern.pattern.global) break;
    }
  }
  
  return results;
}

function scanFile(filepath: string): ScanResult[] {
  try {
    const content = fs.readFileSync(filepath, 'utf-8');
    return scanContent(content, filepath);
  } catch (error) {
    console.error(`Error reading file ${filepath}:`, error);
    return [];
  }
}

function scanDirectory(dirPath: string): ScanResult[] {
  const results: ScanResult[] = [];
  
  try {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      
      if (entry.isDirectory()) {
        if (!shouldIgnoreDir(fullPath)) {
          results.push(...scanDirectory(fullPath));
        }
      } else if (entry.isFile()) {
        if (shouldScanFile(fullPath)) {
          results.push(...scanFile(fullPath));
        }
      }
    }
  } catch (error) {
    console.error(`Error scanning directory ${dirPath}:`, error);
  }
  
  return results;
}

function countFiles(dirPath: string): number {
  let count = 0;
  
  try {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      
      if (entry.isDirectory() && !shouldIgnoreDir(fullPath)) {
        count += countFiles(fullPath);
      } else if (entry.isFile() && shouldScanFile(fullPath)) {
        count++;
      }
    }
  } catch (error) {
    // Ignore errors
  }
  
  return count;
}

export function scanForSecrets(targetPath: string): ScanSummary {
  console.log(`\n🔍 Scanning for secrets in: ${targetPath}\n`);
  
  const totalFiles = countFiles(targetPath);
  const findings = scanDirectory(targetPath);
  
  const summary: ScanSummary = {
    totalFiles,
    scannedFiles: totalFiles,
    findings,
    criticalCount: findings.filter(f => f.pattern.severity === 'critical').length,
    highCount: findings.filter(f => f.pattern.severity === 'high').length,
    mediumCount: findings.filter(f => f.pattern.severity === 'medium').length,
    lowCount: findings.filter(f => f.pattern.severity === 'low').length,
  };
  
  return summary;
}

export function printSummary(summary: ScanSummary): void {
  console.log('━'.repeat(60));
  console.log('📊 SCAN SUMMARY');
  console.log('━'.repeat(60));
  console.log(`Files scanned: ${summary.scannedFiles}`);
  console.log(`Total findings: ${summary.findings.length}`);
  console.log('');
  console.log('Severity breakdown:');
  console.log(`  🔴 Critical: ${summary.criticalCount}`);
  console.log(`  🟠 High: ${summary.highCount}`);
  console.log(`  🟡 Medium: ${summary.mediumCount}`);
  console.log(`  🔵 Low: ${summary.lowCount}`);
  console.log('━'.repeat(60));
  
  if (summary.findings.length > 0) {
    console.log('\n📋 FINDINGS:\n');
    
    for (const finding of summary.findings) {
      const severityIcon = 
        finding.pattern.severity === 'critical' ? '🔴' :
        finding.pattern.severity === 'high' ? '🟠' :
        finding.pattern.severity === 'medium' ? '🟡' : '🔵';
      
      console.log(`${severityIcon} ${finding.pattern.name}`);
      console.log(`   File: ${finding.file}:${finding.line}:${finding.column}`);
      console.log(`   Match: ${finding.match}`);
      console.log(`   ${finding.pattern.description}`);
      console.log('');
    }
  }
}

export function exitWithStatus(summary: ScanSummary, failOnHigh: boolean = true): void {
  if (summary.criticalCount > 0) {
    console.log('\n❌ CRITICAL secrets found! Build should fail.\n');
    process.exit(1);
  }
  
  if (failOnHigh && summary.highCount > 0) {
    console.log('\n⚠️ HIGH severity secrets found! Review required.\n');
    process.exit(1);
  }
  
  console.log('\n✅ No blocking secrets detected.\n');
  process.exit(0);
}

// ============================================
// CLI ENTRY POINT
// ============================================

if (require.main === module) {
  const targetPath = process.argv[2] || process.cwd();
  const failOnHigh = process.argv.includes('--strict');
  
  const summary = scanForSecrets(targetPath);
  printSummary(summary);
  exitWithStatus(summary, failOnHigh);
}
