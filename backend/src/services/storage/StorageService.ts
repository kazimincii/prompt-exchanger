/**
 * ===================================
 * UNIFIED STORAGE SERVICE
 * ===================================
 * Orchestrates between different storage providers
 * Auto-selects provider based on configuration
 */

import {
  StorageProvider,
  StorageConfig,
  UploadParams,
  UploadResult,
  ListParams,
  FileMetadata,
} from './storage.interface';
import { LocalStorageProvider } from './LocalStorageProvider';
import { S3StorageProvider } from './S3StorageProvider';
import { CloudinaryStorageProvider } from './CloudinaryStorageProvider';
import { logger } from '../../utils/logger';

export class StorageService {
  private provider: StorageProvider;
  private static instance: StorageService;

  private constructor(config: StorageConfig) {
    // Initialize provider based on config
    switch (config.provider) {
      case 's3':
        if (!config.s3) {
          throw new Error('S3 configuration missing');
        }
        this.provider = new S3StorageProvider(config.s3);
        break;

      case 'cloudinary':
        if (!config.cloudinary) {
          throw new Error('Cloudinary configuration missing');
        }
        this.provider = new CloudinaryStorageProvider(config.cloudinary);
        break;

      case 'local':
      default:
        this.provider = new LocalStorageProvider(
          config.local || {
            basePath: process.env.UPLOAD_PATH || './uploads',
            baseUrl: process.env.UPLOAD_URL || 'http://localhost:3000/uploads',
          }
        );
        break;
    }

    logger.info(`Storage Service initialized with provider: ${this.provider.name}`);
  }

  static getInstance(config?: StorageConfig): StorageService {
    if (!StorageService.instance) {
      if (!config) {
        // Load from environment
        config = StorageService.loadConfigFromEnv();
      }
      StorageService.instance = new StorageService(config);
    }
    return StorageService.instance;
  }

  private static loadConfigFromEnv(): StorageConfig {
    const provider = (process.env.STORAGE_PROVIDER || 'local') as 'local' | 's3' | 'cloudinary';

    const config: StorageConfig = { provider };

    if (provider === 's3') {
      config.s3 = {
        region: process.env.AWS_REGION || 'us-east-1',
        bucket: process.env.S3_BUCKET || '',
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
      };
    } else if (provider === 'cloudinary') {
      config.cloudinary = {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
        apiKey: process.env.CLOUDINARY_API_KEY || '',
        apiSecret: process.env.CLOUDINARY_API_SECRET || '',
      };
    } else {
      config.local = {
        basePath: process.env.UPLOAD_PATH || './uploads',
        baseUrl: process.env.UPLOAD_URL || 'http://localhost:3000/uploads',
      };
    }

    return config;
  }

  /**
   * Upload a file
   */
  async upload(params: UploadParams): Promise<UploadResult> {
    try {
      return await this.provider.upload(params);
    } catch (error) {
      logger.error('Storage upload failed:', error);
      throw error;
    }
  }

  /**
   * Delete a file
   */
  async delete(fileId: string): Promise<void> {
    try {
      await this.provider.delete(fileId);
    } catch (error) {
      logger.error('Storage delete failed:', error);
      throw error;
    }
  }

  /**
   * Get signed URL for temporary access
   */
  async getSignedUrl(fileId: string, expiresIn?: number): Promise<string> {
    try {
      return await this.provider.getSignedUrl(fileId, expiresIn);
    } catch (error) {
      logger.error('Failed to generate signed URL:', error);
      throw error;
    }
  }

  /**
   * Get public URL
   */
  getPublicUrl(fileId: string): string {
    return this.provider.getPublicUrl(fileId);
  }

  /**
   * List files
   */
  async list(params?: ListParams): Promise<FileMetadata[]> {
    try {
      return await this.provider.list(params);
    } catch (error) {
      logger.error('Storage list failed:', error);
      throw error;
    }
  }

  /**
   * Get file metadata
   */
  async getMetadata(fileId: string): Promise<FileMetadata> {
    try {
      return await this.provider.getMetadata(fileId);
    } catch (error) {
      logger.error('Failed to get metadata:', error);
      throw error;
    }
  }

  /**
   * Check storage health
   */
  async checkHealth(): Promise<{ healthy: boolean; provider: string }> {
    try {
      const healthy = await this.provider.checkHealth();
      return {
        healthy,
        provider: this.provider.name,
      };
    } catch (error) {
      logger.error('Storage health check failed:', error);
      return {
        healthy: false,
        provider: this.provider.name,
      };
    }
  }

  /**
   * Get current provider info
   */
  getProviderInfo(): { name: string; id: string } {
    return {
      name: this.provider.name,
      id: this.provider.id,
    };
  }

  /**
   * Helper: Upload from base64
   */
  async uploadFromBase64(params: {
    base64: string;
    filename: string;
    mimeType?: string;
    folder?: string;
    isPublic?: boolean;
  }): Promise<UploadResult> {
    const { base64, filename, mimeType, folder, isPublic } = params;

    // Remove data URI prefix if present
    const base64Data = base64.replace(/^data:.*?;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    // Detect mime type if not provided
    const detectedMimeType = mimeType || this.detectMimeType(filename);

    return this.upload({
      file: buffer,
      filename,
      mimeType: detectedMimeType,
      folder,
      isPublic,
    });
  }

  /**
   * Helper: Upload from URL
   */
  async uploadFromUrl(params: {
    url: string;
    filename: string;
    folder?: string;
    isPublic?: boolean;
  }): Promise<UploadResult> {
    const { url, filename, folder, isPublic } = params;

    // Fetch file from URL
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch file from URL: ${response.statusText}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const mimeType = response.headers.get('content-type') || 'application/octet-stream';

    return this.upload({
      file: buffer,
      filename,
      mimeType,
      folder,
      isPublic,
    });
  }

  /**
   * Detect MIME type from filename
   */
  private detectMimeType(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase();

    const mimeTypes: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
      svg: 'image/svg+xml',
      mp4: 'video/mp4',
      webm: 'video/webm',
      pdf: 'application/pdf',
      json: 'application/json',
      txt: 'text/plain',
    };

    return mimeTypes[ext || ''] || 'application/octet-stream';
  }
}

// Export singleton instance
export const storageService = StorageService.getInstance();
