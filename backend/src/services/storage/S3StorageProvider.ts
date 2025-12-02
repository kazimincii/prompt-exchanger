/**
 * ===================================
 * AWS S3 STORAGE PROVIDER
 * ===================================
 * Stores files in AWS S3
 */

import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import {
  StorageProvider,
  UploadParams,
  UploadResult,
  ListParams,
  FileMetadata,
} from './storage.interface';
import { logger } from '../../utils/logger';

export class S3StorageProvider implements StorageProvider {
  name = 'AWS S3';
  id = 's3';

  private client: S3Client;
  private bucket: string;

  constructor(config: {
    region: string;
    bucket: string;
    accessKeyId: string;
    secretAccessKey: string;
  }) {
    this.bucket = config.bucket;

    this.client = new S3Client({
      region: config.region,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });

    logger.info(`S3 Storage Provider initialized: ${this.bucket}`);
  }

  private generateKey(filename: string, folder?: string): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(7);
    const key = `${timestamp}_${random}_${filename}`;

    return folder ? `${folder}/${key}` : key;
  }

  async upload(params: UploadParams): Promise<UploadResult> {
    const { file, filename, mimeType, folder, isPublic, metadata, tags } = params;

    const key = this.generateKey(filename, folder);

    try {
      const command = new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: file,
        ContentType: mimeType,
        ACL: isPublic ? 'public-read' : 'private',
        Metadata: metadata
          ? Object.fromEntries(
              Object.entries(metadata).map(([k, v]) => [k, String(v)])
            )
          : undefined,
        Tagging: tags ? tags.map(t => `tag=${encodeURIComponent(t)}`).join('&') : undefined,
      });

      await this.client.send(command);

      const url = `https://${this.bucket}.s3.amazonaws.com/${key}`;
      const publicUrl = isPublic ? url : undefined;

      logger.info(`Uploaded file to S3: ${key}`);

      return {
        fileId: key,
        url,
        publicUrl,
        size: file.length,
        mimeType,
        metadata,
      };
    } catch (error) {
      logger.error('S3 upload error:', error);
      throw new Error('Failed to upload file to S3');
    }
  }

  async delete(fileId: string): Promise<void> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: fileId,
      });

      await this.client.send(command);

      logger.info(`Deleted file from S3: ${fileId}`);
    } catch (error) {
      logger.error(`Failed to delete file ${fileId}:`, error);
      throw new Error(`Failed to delete file: ${fileId}`);
    }
  }

  async getSignedUrl(fileId: string, expiresIn = 3600): Promise<string> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: fileId,
      });

      const url = await getSignedUrl(this.client, command, { expiresIn });

      return url;
    } catch (error) {
      logger.error(`Failed to generate signed URL for ${fileId}:`, error);
      throw new Error('Failed to generate signed URL');
    }
  }

  getPublicUrl(fileId: string): string {
    return `https://${this.bucket}.s3.amazonaws.com/${fileId}`;
  }

  async list(params?: ListParams): Promise<FileMetadata[]> {
    const { folder, limit = 100 } = params || {};

    try {
      const command = new ListObjectsV2Command({
        Bucket: this.bucket,
        Prefix: folder,
        MaxKeys: limit,
      });

      const response = await this.client.send(command);

      const files: FileMetadata[] = [];

      for (const object of response.Contents || []) {
        if (!object.Key) continue;

        // Get metadata
        const headCommand = new HeadObjectCommand({
          Bucket: this.bucket,
          Key: object.Key,
        });

        try {
          const headResponse = await this.client.send(headCommand);

          files.push({
            fileId: object.Key,
            filename: object.Key.split('/').pop() || object.Key,
            size: object.Size || 0,
            mimeType: headResponse.ContentType || 'application/octet-stream',
            url: this.getPublicUrl(object.Key),
            isPublic: headResponse.Metadata?.public === 'true',
            createdAt: object.LastModified || new Date(),
            metadata: headResponse.Metadata,
          });
        } catch {
          // Failed to get metadata, skip
        }
      }

      return files;
    } catch (error) {
      logger.error('Failed to list S3 files:', error);
      return [];
    }
  }

  async getMetadata(fileId: string): Promise<FileMetadata> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.bucket,
        Key: fileId,
      });

      const response = await this.client.send(command);

      return {
        fileId,
        filename: fileId.split('/').pop() || fileId,
        size: response.ContentLength || 0,
        mimeType: response.ContentType || 'application/octet-stream',
        url: this.getPublicUrl(fileId),
        isPublic: response.Metadata?.public === 'true',
        createdAt: response.LastModified || new Date(),
        metadata: response.Metadata,
      };
    } catch (error) {
      logger.error(`Failed to get metadata for ${fileId}:`, error);
      throw new Error(`File not found: ${fileId}`);
    }
  }

  async checkHealth(): Promise<boolean> {
    try {
      const command = new ListObjectsV2Command({
        Bucket: this.bucket,
        MaxKeys: 1,
      });

      await this.client.send(command);

      return true;
    } catch (error) {
      logger.error('S3 health check failed:', error);
      return false;
    }
  }
}
