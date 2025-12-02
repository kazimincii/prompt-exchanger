/**
 * Vision AI Microservice Client
 * REST/HTTP client for communicating with the Vision AI service
 */

import axios, { AxiosInstance, AxiosError } from 'axios';
import FormData from 'form-data';
import { logger } from '../utils/logger';
import {
  VisionAnalysisResponse,
  VisionBatchResponse,
  VisionError,
  VisionErrorCode,
} from '../types/vision.types';

export interface VisionAIClientConfig {
  baseURL: string;
  timeout?: number;
  retryAttempts?: number;
  retryDelay?: number;
}

export class VisionAIClient {
  private client: AxiosInstance;
  private config: VisionAIClientConfig;

  constructor(config: VisionAIClientConfig) {
    this.config = {
      timeout: 30000, // 30 seconds default
      retryAttempts: 3,
      retryDelay: 1000,
      ...config,
    };

    this.client = axios.create({
      baseURL: this.config.baseURL,
      timeout: this.config.timeout,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    this.setupInterceptors();
  }

  /**
   * Setup axios interceptors for error handling and retry logic
   */
  private setupInterceptors(): void {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        logger.debug('Vision AI request', {
          method: config.method,
          url: config.url,
        });
        return config;
      },
      (error) => {
        logger.error('Vision AI request error', { error });
        return Promise.reject(this.handleError(error));
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => {
        logger.debug('Vision AI response', {
          status: response.status,
          url: response.config.url,
        });
        return response;
      },
      async (error) => {
        return this.retryRequest(error);
      }
    );
  }

  /**
   * Retry failed requests with exponential backoff
   */
  private async retryRequest(error: AxiosError, attempt: number = 0): Promise<any> {
    const config = error.config;

    if (!config || attempt >= this.config.retryAttempts!) {
      return Promise.reject(this.handleError(error));
    }

    // Only retry on 5xx errors or network errors
    const shouldRetry =
      !error.response ||
      (error.response.status >= 500 && error.response.status < 600);

    if (!shouldRetry) {
      return Promise.reject(this.handleError(error));
    }

    // Wait with exponential backoff
    const delay = this.config.retryDelay! * Math.pow(2, attempt);
    await new Promise((resolve) => setTimeout(resolve, delay));

    logger.warn(`Retrying Vision AI request (attempt ${attempt + 1}/${this.config.retryAttempts})`, {
      url: config.url,
      delay,
    });

    try {
      return await this.client.request(config);
    } catch (retryError) {
      return this.retryRequest(retryError as AxiosError, attempt + 1);
    }
  }

  /**
   * Handle and standardize errors
   */
  private handleError(error: any): VisionError {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;

      // Network error
      if (!axiosError.response) {
        return {
          code: VisionErrorCode.SERVICE_UNAVAILABLE,
          message: 'Vision AI service is unavailable',
          details: axiosError.message,
          retryable: true,
        };
      }

      // HTTP error responses
      const status = axiosError.response.status;
      const data: any = axiosError.response.data;

      switch (status) {
        case 400:
          return {
            code: VisionErrorCode.INVALID_REQUEST,
            message: data?.detail || 'Invalid request',
            details: data,
            retryable: false,
          };

        case 413:
          return {
            code: VisionErrorCode.IMAGE_TOO_LARGE,
            message: 'Image file is too large',
            details: data,
            retryable: false,
          };

        case 415:
          return {
            code: VisionErrorCode.UNSUPPORTED_FORMAT,
            message: 'Unsupported image format',
            details: data,
            retryable: false,
          };

        case 422:
          return {
            code: VisionErrorCode.INVALID_IMAGE,
            message: 'Invalid or corrupted image',
            details: data,
            retryable: false,
          };

        case 429:
          return {
            code: VisionErrorCode.RATE_LIMIT_EXCEEDED,
            message: 'Rate limit exceeded',
            details: data,
            retryable: true,
          };

        case 500:
        case 502:
        case 503:
        case 504:
          return {
            code: VisionErrorCode.SERVICE_ERROR,
            message: 'Vision AI service error',
            details: data,
            retryable: true,
          };

        default:
          return {
            code: VisionErrorCode.UNKNOWN_ERROR,
            message: `Unexpected error: ${status}`,
            details: data,
            retryable: false,
          };
      }
    }

    // Unknown error
    return {
      code: VisionErrorCode.UNKNOWN_ERROR,
      message: error.message || 'Unknown error occurred',
      details: error,
      retryable: false,
    };
  }

  /**
   * Analyze a single image
   */
  async analyzeImage(imageBuffer: Buffer, filename: string): Promise<VisionAnalysisResponse> {
    try {
      const formData = new FormData();
      formData.append('file', imageBuffer, {
        filename,
        contentType: this.getContentType(filename),
      });

      const response = await this.client.post<VisionAnalysisResponse>(
        '/api/image/analyze',
        formData,
        {
          headers: formData.getHeaders(),
        }
      );

      return response.data;
    } catch (error) {
      logger.error('Failed to analyze image', { error, filename });
      throw error;
    }
  }

  /**
   * Analyze multiple images in batch
   */
  async analyzeBatch(
    images: Array<{ buffer: Buffer; filename: string }>
  ): Promise<VisionBatchResponse> {
    try {
      const formData = new FormData();

      images.forEach((image) => {
        formData.append('files', image.buffer, {
          filename: image.filename,
          contentType: this.getContentType(image.filename),
        });
      });

      const response = await this.client.post<VisionBatchResponse>(
        '/api/image/analyze/batch',
        formData,
        {
          headers: formData.getHeaders(),
        }
      );

      return response.data;
    } catch (error) {
      logger.error('Failed to analyze image batch', { error, count: images.length });
      throw error;
    }
  }

  /**
   * Generate text description for image
   */
  async describeImage(imageBuffer: Buffer, filename: string): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('file', imageBuffer, {
        filename,
        contentType: this.getContentType(filename),
      });

      const response = await this.client.post<{ description: string }>(
        '/api/image/describe',
        formData,
        {
          headers: formData.getHeaders(),
        }
      );

      return response.data.description;
    } catch (error) {
      logger.error('Failed to describe image', { error, filename });
      throw error;
    }
  }

  /**
   * Extract semantic tags from image
   */
  async extractTags(imageBuffer: Buffer, filename: string): Promise<string[]> {
    try {
      const formData = new FormData();
      formData.append('file', imageBuffer, {
        filename,
        contentType: this.getContentType(filename),
      });

      const response = await this.client.post<{ tags: string[] }>(
        '/api/image/tags',
        formData,
        {
          headers: formData.getHeaders(),
        }
      );

      return response.data.tags;
    } catch (error) {
      logger.error('Failed to extract tags', { error, filename });
      throw error;
    }
  }

  /**
   * Compare two images for similarity
   */
  async compareImages(
    image1: { buffer: Buffer; filename: string },
    image2: { buffer: Buffer; filename: string }
  ): Promise<{ similarity: number; similar: boolean }> {
    try {
      const formData = new FormData();
      formData.append('file1', image1.buffer, {
        filename: image1.filename,
        contentType: this.getContentType(image1.filename),
      });
      formData.append('file2', image2.buffer, {
        filename: image2.filename,
        contentType: this.getContentType(image2.filename),
      });

      const response = await this.client.post<{ similarity: number; similar: boolean }>(
        '/api/image/compare',
        formData,
        {
          headers: formData.getHeaders(),
        }
      );

      return response.data;
    } catch (error) {
      logger.error('Failed to compare images', { error });
      throw error;
    }
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<{
    status: string;
    service: string;
    gpu_available: boolean;
    models_loaded: boolean;
  }> {
    try {
      const response = await this.client.get('/health');
      return response.data;
    } catch (error) {
      logger.error('Vision AI health check failed', { error });
      throw error;
    }
  }

  /**
   * Get content type from filename
   */
  private getContentType(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase();

    const contentTypes: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
      bmp: 'image/bmp',
    };

    return contentTypes[ext || ''] || 'application/octet-stream';
  }
}

// Singleton instance
let visionAIClient: VisionAIClient | null = null;

export const getVisionAIClient = (): VisionAIClient => {
  if (!visionAIClient) {
    const baseURL = process.env.VISION_AI_SERVICE_URL || 'http://localhost:8000';

    visionAIClient = new VisionAIClient({
      baseURL,
      timeout: parseInt(process.env.VISION_AI_TIMEOUT || '30000'),
      retryAttempts: parseInt(process.env.VISION_AI_RETRY_ATTEMPTS || '3'),
      retryDelay: parseInt(process.env.VISION_AI_RETRY_DELAY || '1000'),
    });
  }

  return visionAIClient;
};
