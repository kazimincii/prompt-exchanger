/**
 * ============================================
 * STORAGE LIFECYCLE POLICY MANAGER
 * ============================================
 * Manages lifecycle policies for S3 and Cloudinary storage
 */

import { S3Client, PutBucketLifecycleConfigurationCommand } from '@aws-sdk/client-s3';
import { logger } from '../utils/logger';
import { v2 as cloudinary } from 'cloudinary';

export interface LifecyclePolicyConfig {
  // S3 Configuration
  s3: {
    enabled: boolean;
    bucket: string;
    rules: Array<{
      id: string;
      prefix: string;
      expirationDays: number;
      transitionToIA?: number; // Days to transition to Infrequent Access
      transitionToGlacier?: number; // Days to transition to Glacier
    }>;
  };

  // Cloudinary Configuration
  cloudinary: {
    enabled: boolean;
    rules: Array<{
      folder: string;
      retentionDays: number;
    }>;
  };
}

export const DEFAULT_LIFECYCLE_CONFIG: LifecyclePolicyConfig = {
  s3: {
    enabled: true,
    bucket: process.env.AWS_S3_BUCKET || 'flux-ai-assets',
    rules: [
      {
        id: 'temp-files-cleanup',
        prefix: 'temp/',
        expirationDays: 1, // Delete temp files after 1 day
      },
      {
        id: 'generations-archive',
        prefix: 'generations/',
        expirationDays: 90, // Keep generated images for 90 days
        transitionToIA: 30, // Move to IA after 30 days
        transitionToGlacier: 60, // Move to Glacier after 60 days
      },
      {
        id: 'user-uploads-archive',
        prefix: 'uploads/',
        expirationDays: 365, // Keep user uploads for 1 year
        transitionToIA: 90,
      },
      {
        id: 'thumbnails-cleanup',
        prefix: 'thumbnails/',
        expirationDays: 180, // Delete old thumbnails after 6 months
      },
      {
        id: 'backups-retention',
        prefix: 'backups/',
        expirationDays: 30, // Keep backups for 30 days
        transitionToGlacier: 7, // Archive to Glacier after 7 days
      },
    ],
  },
  cloudinary: {
    enabled: true,
    rules: [
      {
        folder: 'temp',
        retentionDays: 1,
      },
      {
        folder: 'generations',
        retentionDays: 90,
      },
      {
        folder: 'thumbnails',
        retentionDays: 180,
      },
    ],
  },
};

class StorageLifecycleManager {
  private s3Client?: S3Client;
  private config: LifecyclePolicyConfig;

  constructor(config: LifecyclePolicyConfig = DEFAULT_LIFECYCLE_CONFIG) {
    this.config = config;

    // Initialize S3 client if enabled
    if (config.s3.enabled) {
      this.s3Client = new S3Client({
        region: process.env.AWS_REGION || 'us-east-1',
        credentials: process.env.AWS_ACCESS_KEY_ID
          ? {
              accessKeyId: process.env.AWS_ACCESS_KEY_ID,
              secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
            }
          : undefined,
      });
    }

    // Initialize Cloudinary if enabled
    if (config.cloudinary.enabled && process.env.CLOUDINARY_URL) {
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
      });
    }
  }

  /**
   * Apply S3 lifecycle policies
   */
  async applyS3Policies(): Promise<void> {
    if (!this.config.s3.enabled || !this.s3Client) {
      logger.info('S3 lifecycle policies disabled');
      return;
    }

    try {
      const lifecycleRules = this.config.s3.rules.map((rule) => {
        const transitions: Array<{
          Days: number;
          StorageClass: string;
        }> = [];

        if (rule.transitionToIA) {
          transitions.push({
            Days: rule.transitionToIA,
            StorageClass: 'STANDARD_IA',
          });
        }

        if (rule.transitionToGlacier) {
          transitions.push({
            Days: rule.transitionToGlacier,
            StorageClass: 'GLACIER',
          });
        }

        return {
          ID: rule.id,
          Status: 'Enabled',
          Filter: {
            Prefix: rule.prefix,
          },
          Expiration: {
            Days: rule.expirationDays,
          },
          Transitions: transitions.length > 0 ? transitions : undefined,
        };
      });

      const command = new PutBucketLifecycleConfigurationCommand({
        Bucket: this.config.s3.bucket,
        LifecycleConfiguration: {
          Rules: lifecycleRules as any,
        },
      });

      await this.s3Client.send(command);

      logger.info('S3 lifecycle policies applied successfully', {
        bucket: this.config.s3.bucket,
        rulesCount: lifecycleRules.length,
      });
    } catch (error) {
      logger.error('Failed to apply S3 lifecycle policies', error);
      throw error;
    }
  }

  /**
   * Clean up old Cloudinary assets based on rules
   */
  async cleanupCloudinary(): Promise<void> {
    if (!this.config.cloudinary.enabled) {
      logger.info('Cloudinary cleanup disabled');
      return;
    }

    try {
      for (const rule of this.config.cloudinary.rules) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - rule.retentionDays);

        logger.info(`Cleaning up Cloudinary folder: ${rule.folder}`, {
          retentionDays: rule.retentionDays,
          cutoffDate: cutoffDate.toISOString(),
        });

        // List resources in folder
        const result = await cloudinary.api.resources({
          type: 'upload',
          prefix: rule.folder,
          max_results: 500,
        });

        // Filter resources older than retention period
        const resourcesToDelete = result.resources.filter((resource: any) => {
          const createdAt = new Date(resource.created_at);
          return createdAt < cutoffDate;
        });

        if (resourcesToDelete.length > 0) {
          const publicIds = resourcesToDelete.map((r: any) => r.public_id);

          // Delete in batches of 100
          for (let i = 0; i < publicIds.length; i += 100) {
            const batch = publicIds.slice(i, i + 100);
            await cloudinary.api.delete_resources(batch);
          }

          logger.info(`Deleted ${resourcesToDelete.length} old resources from ${rule.folder}`);
        }
      }

      logger.info('Cloudinary cleanup completed successfully');
    } catch (error) {
      logger.error('Failed to cleanup Cloudinary assets', error);
      throw error;
    }
  }

  /**
   * Apply all lifecycle policies
   */
  async applyAll(): Promise<void> {
    logger.info('Applying storage lifecycle policies');

    const results = await Promise.allSettled([
      this.applyS3Policies(),
      this.cleanupCloudinary(),
    ]);

    const failures = results.filter((r) => r.status === 'rejected');
    if (failures.length > 0) {
      logger.warn(`${failures.length} lifecycle policy operations failed`);
    }

    logger.info('Storage lifecycle policies application completed');
  }

  /**
   * Schedule automatic cleanup
   */
  scheduleCleanup(intervalHours: number = 24): NodeJS.Timeout {
    logger.info(`Scheduling storage cleanup every ${intervalHours} hours`);

    return setInterval(
      () => {
        this.applyAll().catch((error) => {
          logger.error('Scheduled storage cleanup failed', error);
        });
      },
      intervalHours * 60 * 60 * 1000
    );
  }
}

// Export singleton
export const storageLifecycleManager = new StorageLifecycleManager();
