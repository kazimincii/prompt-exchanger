/**
 * ===================================
 * LOCAL STORAGE PROVIDER
 * ===================================
 * Stores files on local filesystem
 */

import fs from 'fs/promises';
import path from 'path';
// createWriteStream and Readable reserved for streaming implementation
import {
  StorageProvider,
  UploadParams,
  UploadResult,
  ListParams,
  FileMetadata,
} from './storage.interface';
import { logger } from '../../utils/logger';

export class LocalStorageProvider implements StorageProvider {
  name = 'Local Storage';
  id = 'local';

  private basePath: string;
  private baseUrl: string;

  constructor(config: { basePath: string; baseUrl: string }) {
    this.basePath = config.basePath;
    this.baseUrl = config.baseUrl;

    // Ensure base path exists
    this.ensureDirectoryExists(this.basePath);
  }

  private async ensureDirectoryExists(dir: string): Promise<void> {
    try {
      await fs.access(dir);
    } catch {
      await fs.mkdir(dir, { recursive: true });
      logger.info(`Created directory: ${dir}`);
    }
  }

  private getFilePath(fileId: string, folder?: string): string {
    const parts = folder ? [this.basePath, folder, fileId] : [this.basePath, fileId];
    return path.join(...parts);
  }

  async upload(params: UploadParams): Promise<UploadResult> {
    const { file, filename, mimeType, folder, isPublic, metadata } = params;

    // Generate unique file ID
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(7);
    const ext = path.extname(filename);
    const fileId = `${timestamp}_${random}${ext}`;

    // Ensure folder exists
    const folderPath = folder ? path.join(this.basePath, folder) : this.basePath;
    await this.ensureDirectoryExists(folderPath);

    // Write file
    const filePath = this.getFilePath(fileId, folder);
    await fs.writeFile(filePath, file);

    // Write metadata
    if (metadata) {
      const metadataPath = `${filePath}.meta.json`;
      await fs.writeFile(
        metadataPath,
        JSON.stringify({
          filename,
          mimeType,
          size: file.length,
          isPublic: isPublic || false,
          createdAt: new Date().toISOString(),
          metadata,
        })
      );
    }

    const relativeUrl = folder ? `/${folder}/${fileId}` : `/${fileId}`;
    const url = `${this.baseUrl}${relativeUrl}`;

    logger.info(`Uploaded file to local storage: ${fileId}`);

    return {
      fileId,
      url,
      publicUrl: isPublic ? url : undefined,
      size: file.length,
      mimeType,
      metadata,
    };
  }

  async delete(fileId: string): Promise<void> {
    try {
      const filePath = this.getFilePath(fileId);
      await fs.unlink(filePath);

      // Also delete metadata file if exists
      const metadataPath = `${filePath}.meta.json`;
      try {
        await fs.unlink(metadataPath);
      } catch {
        // Metadata file may not exist
      }

      logger.info(`Deleted file from local storage: ${fileId}`);
    } catch (error) {
      logger.error(`Failed to delete file ${fileId}:`, error);
      throw new Error(`Failed to delete file: ${fileId}`);
    }
  }

  async getSignedUrl(fileId: string, expiresIn = 3600): Promise<string> {
    // Local storage doesn't support signed URLs
    // Return public URL with a token (simplified - in production use JWT)
    const token = Buffer.from(`${fileId}:${Date.now() + expiresIn * 1000}`).toString('base64');
    return `${this.baseUrl}/${fileId}?token=${token}`;
  }

  getPublicUrl(fileId: string): string {
    return `${this.baseUrl}/${fileId}`;
  }

  async list(params?: ListParams): Promise<FileMetadata[]> {
    const { folder, limit = 100, tags } = params || {};

    const dirPath = folder ? path.join(this.basePath, folder) : this.basePath;

    try {
      const files = await fs.readdir(dirPath);
      const metadataList: FileMetadata[] = [];

      for (const file of files) {
        if (file.endsWith('.meta.json')) continue;

        const filePath = path.join(dirPath, file);
        const stats = await fs.stat(filePath);

        if (!stats.isFile()) continue;

        // Try to load metadata
        let meta: any = {};
        try {
          const metadataPath = `${filePath}.meta.json`;
          const metadataContent = await fs.readFile(metadataPath, 'utf-8');
          meta = JSON.parse(metadataContent);
        } catch {
          // No metadata file
        }

        // Filter by tags if specified
        if (tags && tags.length > 0) {
          const fileTags = meta.tags || [];
          const hasTag = tags.some(tag => fileTags.includes(tag));
          if (!hasTag) continue;
        }

        metadataList.push({
          fileId: file,
          filename: meta.filename || file,
          size: stats.size,
          mimeType: meta.mimeType || 'application/octet-stream',
          url: this.getPublicUrl(file),
          isPublic: meta.isPublic || false,
          createdAt: stats.birthtime,
          metadata: meta.metadata,
          tags: meta.tags,
        });

        if (metadataList.length >= limit) break;
      }

      return metadataList;
    } catch (error) {
      logger.error('Failed to list files:', error);
      return [];
    }
  }

  async getMetadata(fileId: string): Promise<FileMetadata> {
    const filePath = this.getFilePath(fileId);

    try {
      const stats = await fs.stat(filePath);
      let meta: any = {};

      try {
        const metadataPath = `${filePath}.meta.json`;
        const metadataContent = await fs.readFile(metadataPath, 'utf-8');
        meta = JSON.parse(metadataContent);
      } catch {
        // No metadata file
      }

      return {
        fileId,
        filename: meta.filename || fileId,
        size: stats.size,
        mimeType: meta.mimeType || 'application/octet-stream',
        url: this.getPublicUrl(fileId),
        isPublic: meta.isPublic || false,
        createdAt: stats.birthtime,
        metadata: meta.metadata,
        tags: meta.tags,
      };
    } catch (error) {
      logger.error(`Failed to get metadata for ${fileId}:`, error);
      throw new Error(`File not found: ${fileId}`);
    }
  }

  async checkHealth(): Promise<boolean> {
    try {
      await fs.access(this.basePath);
      return true;
    } catch {
      return false;
    }
  }
}
