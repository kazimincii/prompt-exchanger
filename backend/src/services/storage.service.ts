import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Upload } from '@aws-sdk/lib-storage';
import { logger } from '../utils/logger';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs/promises';
import sharp from 'sharp';

// ============================================
// STORAGE SERVICE (S3 + Local)
// ============================================

export interface UploadOptions {
  bucket?: string;
  folder?: string;
  filename?: string;
  contentType?: string;
  isPublic?: boolean;
  generateThumbnail?: boolean;
}

export interface UploadResult {
  key: string;
  url: string;
  thumbnailUrl?: string;
  size: number;
  contentType: string;
}

export class StorageService {
  private s3Client: S3Client | null = null;
  private bucket: string;
  private region: string;
  private useS3: boolean;
  private localStoragePath: string;

  constructor() {
    this.region = process.env.AWS_REGION || 'us-east-1';
    this.bucket = process.env.AWS_S3_BUCKET || 'flux-ai-pro';
    this.useS3 = process.env.USE_S3 === 'true' && !!process.env.AWS_ACCESS_KEY_ID;
    this.localStoragePath = path.join(process.cwd(), 'uploads');

    if (this.useS3) {
      this.s3Client = new S3Client({
        region: this.region,
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
        },
      });
      logger.info('Storage service initialized with S3');
    } else {
      logger.info('Storage service initialized with local storage');
    }
  }

  /**
   * Upload file
   */
  async uploadFile(
    fileBuffer: Buffer,
    options: UploadOptions = {}
  ): Promise<UploadResult> {
    const filename = options.filename || this.generateFilename();
    const folder = options.folder || 'general';
    const key = `${folder}/${filename}`;

    if (this.useS3) {
      return await this.uploadToS3(fileBuffer, key, options);
    } else {
      return await this.uploadToLocal(fileBuffer, key, options);
    }
  }

  /**
   * Upload to S3
   */
  private async uploadToS3(
    fileBuffer: Buffer,
    key: string,
    options: UploadOptions
  ): Promise<UploadResult> {
    try {
      const upload = new Upload({
        client: this.s3Client!,
        params: {
          Bucket: options.bucket || this.bucket,
          Key: key,
          Body: fileBuffer,
          ContentType: options.contentType || 'application/octet-stream',
          ACL: options.isPublic ? 'public-read' : 'private',
        },
      });

      await upload.done();

      const url = options.isPublic
        ? `https://${this.bucket}.s3.${this.region}.amazonaws.com/${key}`
        : await this.getSignedDownloadUrl(key);

      let thumbnailUrl: string | undefined;
      if (options.generateThumbnail && this.isImage(options.contentType)) {
        thumbnailUrl = await this.generateThumbnail(fileBuffer, key, options);
      }

      logger.info('File uploaded to S3', { key, size: fileBuffer.length });

      return {
        key,
        url,
        thumbnailUrl,
        size: fileBuffer.length,
        contentType: options.contentType || 'application/octet-stream',
      };
    } catch (error) {
      logger.error('Failed to upload to S3', error);
      throw new Error('File upload failed');
    }
  }

  /**
   * Upload to local storage
   */
  private async uploadToLocal(
    fileBuffer: Buffer,
    key: string,
    options: UploadOptions
  ): Promise<UploadResult> {
    try {
      const filepath = path.join(this.localStoragePath, key);
      const directory = path.dirname(filepath);

      // Ensure directory exists
      await fs.mkdir(directory, { recursive: true });

      // Write file
      await fs.writeFile(filepath, fileBuffer);

      const url = `/uploads/${key}`;

      let thumbnailUrl: string | undefined;
      if (options.generateThumbnail && this.isImage(options.contentType)) {
        thumbnailUrl = await this.generateThumbnail(fileBuffer, key, options);
      }

      logger.info('File uploaded to local storage', { key, size: fileBuffer.length });

      return {
        key,
        url,
        thumbnailUrl,
        size: fileBuffer.length,
        contentType: options.contentType || 'application/octet-stream',
      };
    } catch (error) {
      logger.error('Failed to upload to local storage', error);
      throw new Error('File upload failed');
    }
  }

  /**
   * Generate thumbnail
   */
  private async generateThumbnail(
    fileBuffer: Buffer,
    originalKey: string,
    options: UploadOptions
  ): Promise<string> {
    try {
      const thumbnailBuffer = await sharp(fileBuffer)
        .resize(300, 300, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 80 })
        .toBuffer();

      const thumbnailKey = originalKey.replace(/(\.[^.]+)$/, '_thumb$1');

      if (this.useS3) {
        await this.uploadToS3(thumbnailBuffer, thumbnailKey, {
          ...options,
          generateThumbnail: false,
        });
        return options.isPublic
          ? `https://${this.bucket}.s3.${this.region}.amazonaws.com/${thumbnailKey}`
          : await this.getSignedDownloadUrl(thumbnailKey);
      } else {
        await this.uploadToLocal(thumbnailBuffer, thumbnailKey, {
          ...options,
          generateThumbnail: false,
        });
        return `/uploads/${thumbnailKey}`;
      }
    } catch (error) {
      logger.error('Failed to generate thumbnail', error);
      return '';
    }
  }

  /**
   * Get signed download URL (S3 only)
   */
  async getSignedDownloadUrl(key: string, expiresIn: number = 3600): Promise<string> {
    if (!this.useS3 || !this.s3Client) {
      return `/uploads/${key}`;
    }

    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      return await getSignedUrl(this.s3Client, command, { expiresIn });
    } catch (error) {
      logger.error('Failed to generate signed URL', error);
      throw new Error('Failed to generate download URL');
    }
  }

  /**
   * Get signed upload URL (for direct browser uploads)
   */
  async getSignedUploadUrl(
    key: string,
    contentType: string,
    expiresIn: number = 300
  ): Promise<string> {
    if (!this.useS3 || !this.s3Client) {
      throw new Error('Signed upload URLs only available with S3');
    }

    try {
      const command = new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        ContentType: contentType,
      });

      return await getSignedUrl(this.s3Client, command, { expiresIn });
    } catch (error) {
      logger.error('Failed to generate signed upload URL', error);
      throw new Error('Failed to generate upload URL');
    }
  }

  /**
   * Delete file
   */
  async deleteFile(key: string): Promise<void> {
    if (this.useS3) {
      await this.deleteFromS3(key);
    } else {
      await this.deleteFromLocal(key);
    }
  }

  /**
   * Delete from S3
   */
  private async deleteFromS3(key: string): Promise<void> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      await this.s3Client!.send(command);

      // Try to delete thumbnail too
      const thumbnailKey = key.replace(/(\.[^.]+)$/, '_thumb$1');
      try {
        await this.s3Client!.send(
          new DeleteObjectCommand({
            Bucket: this.bucket,
            Key: thumbnailKey,
          })
        );
      } catch (error) {
        // Thumbnail might not exist
      }

      logger.info('File deleted from S3', { key });
    } catch (error) {
      logger.error('Failed to delete from S3', error);
      throw new Error('File deletion failed');
    }
  }

  /**
   * Delete from local storage
   */
  private async deleteFromLocal(key: string): Promise<void> {
    try {
      const filepath = path.join(this.localStoragePath, key);
      await fs.unlink(filepath);

      // Try to delete thumbnail too
      const thumbnailKey = key.replace(/(\.[^.]+)$/, '_thumb$1');
      const thumbnailPath = path.join(this.localStoragePath, thumbnailKey);
      try {
        await fs.unlink(thumbnailPath);
      } catch (error) {
        // Thumbnail might not exist
      }

      logger.info('File deleted from local storage', { key });
    } catch (error) {
      logger.error('Failed to delete from local storage', error);
      throw new Error('File deletion failed');
    }
  }

  /**
   * Check if file exists
   */
  async fileExists(key: string): Promise<boolean> {
    if (this.useS3) {
      try {
        const command = new HeadObjectCommand({
          Bucket: this.bucket,
          Key: key,
        });
        await this.s3Client!.send(command);
        return true;
      } catch (error) {
        return false;
      }
    } else {
      try {
        const filepath = path.join(this.localStoragePath, key);
        await fs.access(filepath);
        return true;
      } catch (error) {
        return false;
      }
    }
  }

  /**
   * Get file metadata
   */
  async getFileMetadata(key: string) {
    if (this.useS3) {
      try {
        const command = new HeadObjectCommand({
          Bucket: this.bucket,
          Key: key,
        });
        const response = await this.s3Client!.send(command);
        return {
          size: response.ContentLength,
          contentType: response.ContentType,
          lastModified: response.LastModified,
        };
      } catch (error) {
        throw new Error('File not found');
      }
    } else {
      try {
        const filepath = path.join(this.localStoragePath, key);
        const stats = await fs.stat(filepath);
        return {
          size: stats.size,
          lastModified: stats.mtime,
        };
      } catch (error) {
        throw new Error('File not found');
      }
    }
  }

  /**
   * Generate unique filename
   */
  private generateFilename(extension?: string): string {
    const hash = crypto.randomBytes(16).toString('hex');
    const timestamp = Date.now();
    return extension ? `${timestamp}_${hash}.${extension}` : `${timestamp}_${hash}`;
  }

  /**
   * Check if content type is an image
   */
  private isImage(contentType?: string): boolean {
    return contentType?.startsWith('image/') || false;
  }

  /**
   * Get content type from filename
   */
  getContentType(filename: string): string {
    const ext = path.extname(filename).toLowerCase();
    const mimeTypes: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      '.mp4': 'video/mp4',
      '.webm': 'video/webm',
      '.pdf': 'application/pdf',
      '.json': 'application/json',
      '.txt': 'text/plain',
    };
    return mimeTypes[ext] || 'application/octet-stream';
  }
}

export const storageService = new StorageService();
