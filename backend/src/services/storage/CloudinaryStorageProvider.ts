/**
 * ===================================
 * CLOUDINARY STORAGE PROVIDER
 * ===================================
 * Stores files in Cloudinary CDN
 */

import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import {
  StorageProvider,
  UploadParams,
  UploadResult,
  ListParams,
  FileMetadata,
} from './storage.interface';
import { logger } from '../../utils/logger';

export class CloudinaryStorageProvider implements StorageProvider {
  name = 'Cloudinary';
  id = 'cloudinary';

  constructor(config: { cloudName: string; apiKey: string; apiSecret: string }) {
    cloudinary.config({
      cloud_name: config.cloudName,
      api_key: config.apiKey,
      api_secret: config.apiSecret,
    });

    logger.info(`Cloudinary Storage Provider initialized: ${config.cloudName}`);
  }

  async upload(params: UploadParams): Promise<UploadResult> {
    const { file, filename, mimeType, folder, isPublic, metadata, tags } = params;

    try {
      // Convert buffer to base64 data URI
      const base64 = file.toString('base64');
      const dataUri = `data:${mimeType};base64,${base64}`;

      const result: UploadApiResponse = await cloudinary.uploader.upload(dataUri, {
        folder: folder || 'flux-ai',
        public_id: filename.replace(/\.[^/.]+$/, ''), // Remove extension
        type: isPublic ? 'upload' : 'private',
        context: metadata
          ? Object.fromEntries(Object.entries(metadata).map(([k, v]) => [k, String(v)]))
          : undefined,
        tags: tags || [],
      });

      logger.info(`Uploaded file to Cloudinary: ${result.public_id}`);

      return {
        fileId: result.public_id,
        url: result.secure_url,
        publicUrl: isPublic ? result.secure_url : undefined,
        size: result.bytes,
        mimeType: result.format ? `image/${result.format}` : mimeType,
        metadata: {
          width: result.width,
          height: result.height,
          format: result.format,
          ...metadata,
        },
      };
    } catch (error) {
      logger.error('Cloudinary upload error:', error);
      throw new Error('Failed to upload file to Cloudinary');
    }
  }

  async delete(fileId: string): Promise<void> {
    try {
      await cloudinary.uploader.destroy(fileId);

      logger.info(`Deleted file from Cloudinary: ${fileId}`);
    } catch (error) {
      logger.error(`Failed to delete file ${fileId}:`, error);
      throw new Error(`Failed to delete file: ${fileId}`);
    }
  }

  async getSignedUrl(fileId: string, expiresIn = 3600): Promise<string> {
    try {
      // Cloudinary doesn't use traditional signed URLs
      // Instead, generate a time-limited transformation URL
      const timestamp = Math.floor(Date.now() / 1000) + expiresIn;

      const url = cloudinary.url(fileId, {
        sign_url: true,
        type: 'authenticated',
        expires_at: timestamp,
      });

      return url;
    } catch (error) {
      logger.error(`Failed to generate signed URL for ${fileId}:`, error);
      throw new Error('Failed to generate signed URL');
    }
  }

  getPublicUrl(fileId: string): string {
    return cloudinary.url(fileId);
  }

  async list(params?: ListParams): Promise<FileMetadata[]> {
    const { folder, limit = 100, tags } = params || {};

    try {
      const options: any = {
        type: 'upload',
        max_results: limit,
      };

      if (folder) {
        options.prefix = folder;
      }

      if (tags && tags.length > 0) {
        options.tags = true;
      }

      const result = await cloudinary.api.resources(options);

      const files: FileMetadata[] = result.resources
        .filter((resource: any) => {
          // Filter by tags if specified
          if (tags && tags.length > 0) {
            return tags.some(tag => resource.tags?.includes(tag));
          }
          return true;
        })
        .map((resource: any) => ({
          fileId: resource.public_id,
          filename: resource.public_id.split('/').pop() || resource.public_id,
          size: resource.bytes,
          mimeType: `image/${resource.format}`,
          url: resource.secure_url,
          isPublic: resource.type === 'upload',
          createdAt: new Date(resource.created_at),
          metadata: {
            width: resource.width,
            height: resource.height,
            format: resource.format,
          },
          tags: resource.tags,
        }));

      return files;
    } catch (error) {
      logger.error('Failed to list Cloudinary files:', error);
      return [];
    }
  }

  async getMetadata(fileId: string): Promise<FileMetadata> {
    try {
      const resource = await cloudinary.api.resource(fileId);

      return {
        fileId: resource.public_id,
        filename: resource.public_id.split('/').pop() || resource.public_id,
        size: resource.bytes,
        mimeType: `image/${resource.format}`,
        url: resource.secure_url,
        isPublic: resource.type === 'upload',
        createdAt: new Date(resource.created_at),
        metadata: {
          width: resource.width,
          height: resource.height,
          format: resource.format,
        },
        tags: resource.tags,
      };
    } catch (error) {
      logger.error(`Failed to get metadata for ${fileId}:`, error);
      throw new Error(`File not found: ${fileId}`);
    }
  }

  async checkHealth(): Promise<boolean> {
    try {
      await cloudinary.api.ping();
      return true;
    } catch (error) {
      logger.error('Cloudinary health check failed:', error);
      return false;
    }
  }
}
