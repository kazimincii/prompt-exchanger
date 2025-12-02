/**
 * ============================================
 * SECRETS ROTATION CONFIGURATION
 * ============================================
 * Configuration for rotating API keys and secrets
 */

export interface SecretRotationSchedule {
  secretName: string;
  rotationIntervalDays: number;
  provider: 'aws' | 'vault' | 'manual';
  alertBeforeDays: number;
  lastRotated?: Date;
  nextRotation?: Date;
}

/**
 * Secrets rotation schedule
 */
export const SECRETS_ROTATION_SCHEDULE: SecretRotationSchedule[] = [
  {
    secretName: 'JWT_SECRET',
    rotationIntervalDays: 90,
    provider: 'aws',
    alertBeforeDays: 7,
  },
  {
    secretName: 'JWT_REFRESH_SECRET',
    rotationIntervalDays: 90,
    provider: 'aws',
    alertBeforeDays: 7,
  },
  {
    secretName: 'DATABASE_URL',
    rotationIntervalDays: 180,
    provider: 'aws',
    alertBeforeDays: 14,
  },
  {
    secretName: 'REDIS_PASSWORD',
    rotationIntervalDays: 90,
    provider: 'aws',
    alertBeforeDays: 7,
  },
  {
    secretName: 'FLUX_API_KEY',
    rotationIntervalDays: 180,
    provider: 'manual',
    alertBeforeDays: 14,
  },
  {
    secretName: 'GEMINI_API_KEY',
    rotationIntervalDays: 180,
    provider: 'manual',
    alertBeforeDays: 14,
  },
  {
    secretName: 'AWS_SECRET_ACCESS_KEY',
    rotationIntervalDays: 90,
    provider: 'aws',
    alertBeforeDays: 7,
  },
  {
    secretName: 'CLOUDINARY_API_SECRET',
    rotationIntervalDays: 180,
    provider: 'manual',
    alertBeforeDays: 14,
  },
  {
    secretName: 'SENDGRID_API_KEY',
    rotationIntervalDays: 180,
    provider: 'manual',
    alertBeforeDays: 14,
  },
  {
    secretName: 'STRIPE_SECRET_KEY',
    rotationIntervalDays: 90,
    provider: 'manual',
    alertBeforeDays: 7,
  },
];

/**
 * Environment synchronization checklist
 */
export const ENV_SYNC_CHECKLIST = {
  required: [
    'NODE_ENV',
    'DATABASE_URL',
    'REDIS_HOST',
    'REDIS_PORT',
    'JWT_SECRET',
    'JWT_REFRESH_SECRET',
  ],
  optional: [
    'FLUX_API_KEY',
    'GEMINI_API_KEY',
    'MIDJOURNEY_API_KEY',
    'KLING_API_KEY',
    'AWS_ACCESS_KEY_ID',
    'AWS_SECRET_ACCESS_KEY',
    'AWS_REGION',
    'AWS_S3_BUCKET',
    'CLOUDINARY_URL',
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET',
    'SENDGRID_API_KEY',
    'STRIPE_SECRET_KEY',
    'SENTRY_DSN',
  ],
  production: [
    'RATE_LIMIT_MAX',
    'RATE_LIMIT_WINDOW_MS',
    'SESSION_SECRET',
    'CORS_ORIGIN',
  ],
};

/**
 * Secret rotation reminder
 */
export function getRotationReminders(): Array<{
  secretName: string;
  daysUntilRotation: number;
  urgent: boolean;
}> {
  const reminders: Array<{
    secretName: string;
    daysUntilRotation: number;
    urgent: boolean;
  }> = [];
  const now = new Date();

  for (const schedule of SECRETS_ROTATION_SCHEDULE) {
    if (!schedule.nextRotation) continue;

    const daysUntil = Math.ceil(
      (schedule.nextRotation.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysUntil <= schedule.alertBeforeDays) {
      reminders.push({
        secretName: schedule.secretName,
        daysUntilRotation: daysUntil,
        urgent: daysUntil <= 3,
      });
    }
  }

  return reminders;
}
