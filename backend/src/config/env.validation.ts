import { z } from 'zod';
import { logger } from '../utils/logger';

// ============================================
// ENVIRONMENT VARIABLES VALIDATION
// ============================================

const envSchema = z.object({
  // Server
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('3000'),
  FRONTEND_URL: z.string().url('Invalid FRONTEND_URL').default('http://localhost:5173'),

  // Database
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

  // Redis
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.string().default('6379'),
  REDIS_PASSWORD: z.string().optional(),

  // JWT Secrets
  JWT_ACCESS_SECRET: z
    .string()
    .min(32, 'JWT_ACCESS_SECRET must be at least 32 characters for security')
    .refine(
      (val) => val !== 'your-super-secret-jwt-access-key-change-this-in-production',
      'Production environment must not use default JWT_ACCESS_SECRET'
    ),

  JWT_REFRESH_SECRET: z
    .string()
    .min(32, 'JWT_REFRESH_SECRET must be at least 32 characters for security')
    .refine(
      (val) => val !== 'your-super-secret-jwt-refresh-key-change-this-in-production',
      'Production environment must not use default JWT_REFRESH_SECRET'
    ),

  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

  // API Keys (optional)
  FLUX_API_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),

  // Storage
  UPLOAD_DIR: z.string().default('./uploads'),
});

// Production-specific validation
const productionEnvSchema = envSchema.extend({
  JWT_ACCESS_SECRET: z
    .string()
    .min(64, 'Production JWT_ACCESS_SECRET must be at least 64 characters')
    .refine(
      (val) => !val.includes('secret') && !val.includes('change-this'),
      'Production JWT_ACCESS_SECRET must not contain common words like "secret" or "change-this"'
    ),

  JWT_REFRESH_SECRET: z
    .string()
    .min(64, 'Production JWT_REFRESH_SECRET must be at least 64 characters')
    .refine(
      (val) => !val.includes('secret') && !val.includes('change-this'),
      'Production JWT_REFRESH_SECRET must not contain common words like "secret" or "change-this"'
    ),

  FRONTEND_URL: z
    .string()
    .url()
    .refine(
      (val) => !val.includes('localhost'),
      'Production FRONTEND_URL must not be localhost'
    ),
});

/**
 * Validates environment variables
 * Throws error if validation fails
 */
export function validateEnv(): void {
  const isProd = process.env.NODE_ENV === 'production';
  const schema = isProd ? productionEnvSchema : envSchema;

  try {
    schema.parse(process.env);
    logger.info('Environment variables validated successfully');
  } catch (error) {
    if (error instanceof z.ZodError) {
      logger.error('Environment validation failed:');
      error.errors.forEach((err) => {
        logger.error(`  - ${err.path.join('.')}: ${err.message}`);
      });

      if (isProd) {
        throw new Error('Production environment validation failed. Check your .env file.');
      } else {
        logger.warn('Development environment has validation warnings. Consider fixing them.');
      }
    } else {
      throw error;
    }
  }
}

/**
 * Get validated environment variable
 */
export function getEnv<K extends keyof z.infer<typeof envSchema>>(
  key: K
): z.infer<typeof envSchema>[K] {
  return process.env[key] as any;
}

export type Env = z.infer<typeof envSchema>;
