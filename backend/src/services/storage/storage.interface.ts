/**
 * ===================================
 * STORAGE ABSTRACTION INTERFACE
 * ===================================
 * Unified interface for multiple storage providers
 */

export interface StorageProvider {
  name: string;
  id: string;

  /**
   * Upload a file
   */
  upload(params: UploadParams): Promise<UploadResult>;

  /**
   * Delete a file
   */
  delete(fileId: string): Promise<void>;

  /**
   * Get a signed URL for temporary access
   */
  getSignedUrl(fileId: string, expiresIn?: number): Promise<string>;

  /**
   * Get public URL
   */
  getPublicUrl(fileId: string): string;

  /**
   * List files
   */
  list(params?: ListParams): Promise<FileMetadata[]>;

  /**
   * Get file metadata
   */
  getMetadata(fileId: string): Promise<FileMetadata>;

  /**
   * Check if provider is available
   */
  checkHealth(): Promise<boolean>;
}

export interface UploadParams {
  file: Buffer;
  filename: string;
  mimeType: string;
  folder?: string;
  isPublic?: boolean;
  metadata?: Record<string, any>;
  tags?: string[];
}

export interface UploadResult {
  fileId: string;
  url: string;
  publicUrl?: string;
  size: number;
  mimeType: string;
  metadata?: Record<string, any>;
}

export interface ListParams {
  folder?: string;
  limit?: number;
  cursor?: string;
  tags?: string[];
}

export interface FileMetadata {
  fileId: string;
  filename: string;
  size: number;
  mimeType: string;
  url: string;
  isPublic: boolean;
  createdAt: Date;
  metadata?: Record<string, any>;
  tags?: string[];
}

export interface StorageConfig {
  provider: 'local' | 's3' | 'cloudinary';
  local?: {
    basePath: string;
    baseUrl: string;
  };
  s3?: {
    region: string;
    bucket: string;
    accessKeyId: string;
    secretAccessKey: string;
  };
  cloudinary?: {
    cloudName: string;
    apiKey: string;
    apiSecret: string;
  };
}
