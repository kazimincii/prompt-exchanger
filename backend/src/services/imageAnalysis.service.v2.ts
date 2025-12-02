/**
 * Image Analysis Service v2
 * Integrates with Vision AI microservice
 */

import { logger } from '../utils/logger';
import { PrismaClient } from '@prisma/client';
import { getVisionAIClient } from '../clients/visionAI.client';
import {
  AnalyzeImageRequest,
  AnalysisBatchRequest,
  VisionAnalysisResponse,
  VisionError,
  VisionErrorCode,
  SavedAnalysis,
} from '../types/vision.types';
import path from 'path';

const prisma = new PrismaClient();
const visionClient = getVisionAIClient();

// ============================================
// IMAGE ANALYSIS SERVICE V2
// ============================================

class ImageAnalysisServiceV2 {
  /**
   * Analyze a single image using Vision AI microservice
   */
  async analyzeImage(input: AnalyzeImageRequest): Promise<SavedAnalysis> {
    const { userId, imageUrl, file, options } = input;

    logger.info('Image analysis requested', {
      userId,
      hasFile: !!file,
      hasUrl: !!imageUrl,
      options,
    });

    try {
      // Get image buffer
      let imageBuffer: Buffer;
      let filename: string;
      let finalImageUrl: string;

      if (file) {
        imageBuffer = file.buffer;
        filename = file.originalname;
        finalImageUrl = `uploads/${file.filename}`;
      } else if (imageUrl) {
        // Download image from URL
        const response = await fetch(imageUrl);
        imageBuffer = Buffer.from(await response.arrayBuffer());
        filename = path.basename(imageUrl);
        finalImageUrl = imageUrl;
      } else {
        throw this.createError(
          VisionErrorCode.INVALID_REQUEST,
          'No image provided for analysis'
        );
      }

      // Call Vision AI microservice
      const analysisResult = await visionClient.analyzeImage(imageBuffer, filename);

      // Process and save results
      const savedAnalysis = await this.saveAnalysisResult(
        userId,
        finalImageUrl,
        analysisResult
      );

      logger.info('Image analysis completed', {
        userId,
        analysisId: savedAnalysis.id,
        processingTime: analysisResult.processingTime,
        confidence: analysisResult.confidence,
      });

      return savedAnalysis;
    } catch (error) {
      return this.handleAnalysisError(error, userId);
    }
  }

  /**
   * Analyze multiple images in batch
   */
  async analyzeBatch(input: AnalysisBatchRequest): Promise<SavedAnalysis[]> {
    const { userId, images, options } = input;

    logger.info('Batch image analysis requested', {
      userId,
      count: images.length,
      options,
    });

    try {
      // Prepare image buffers
      const imageBuffers = await Promise.all(
        images.map(async (img, index) => {
          let buffer: Buffer;
          let filename: string;

          if (img.file) {
            buffer = img.file.buffer;
            filename = img.file.originalname;
          } else if (img.url) {
            const response = await fetch(img.url);
            buffer = Buffer.from(await response.arrayBuffer());
            filename = `batch-${index}-${path.basename(img.url)}`;
          } else {
            throw this.createError(
              VisionErrorCode.INVALID_REQUEST,
              `No image provided at index ${index}`
            );
          }

          return { buffer, filename };
        })
      );

      // Call Vision AI microservice for batch analysis
      const batchResult = await visionClient.analyzeBatch(imageBuffers);

      // Save all results
      const savedAnalyses = await Promise.all(
        batchResult.results.map(async (result, index) => {
          const image = images[index];
          const imageUrl = image.file
            ? `uploads/${image.file.filename}`
            : image.url || '';

          return this.saveAnalysisResult(userId, imageUrl, result);
        })
      );

      logger.info('Batch analysis completed', {
        userId,
        count: savedAnalyses.length,
        totalTime: batchResult.totalProcessingTime,
        avgTime: batchResult.averageProcessingTime,
      });

      return savedAnalyses;
    } catch (error) {
      logger.error('Batch analysis failed', { error, userId });
      throw error;
    }
  }

  /**
   * Generate description for an image
   */
  async describeImage(userId: string, imageBuffer: Buffer, filename: string): Promise<string> {
    try {
      const description = await visionClient.describeImage(imageBuffer, filename);

      logger.info('Image description generated', {
        userId,
        filename,
        descriptionLength: description.length,
      });

      return description;
    } catch (error) {
      logger.error('Failed to describe image', { error, userId, filename });
      throw error;
    }
  }

  /**
   * Extract tags from an image
   */
  async extractTags(userId: string, imageBuffer: Buffer, filename: string): Promise<string[]> {
    try {
      const tags = await visionClient.extractTags(imageBuffer, filename);

      logger.info('Tags extracted from image', {
        userId,
        filename,
        tagCount: tags.length,
      });

      return tags;
    } catch (error) {
      logger.error('Failed to extract tags', { error, userId, filename });
      throw error;
    }
  }

  /**
   * Compare two images for similarity
   */
  async compareImages(
    userId: string,
    image1: { buffer: Buffer; filename: string },
    image2: { buffer: Buffer; filename: string }
  ): Promise<{ similarity: number; similar: boolean }> {
    try {
      const result = await visionClient.compareImages(image1, image2);

      logger.info('Images compared', {
        userId,
        similarity: result.similarity,
        similar: result.similar,
      });

      return result;
    } catch (error) {
      logger.error('Failed to compare images', { error, userId });
      throw error;
    }
  }

  /**
   * Save analysis result to database
   */
  private async saveAnalysisResult(
    userId: string,
    imageUrl: string,
    analysis: VisionAnalysisResponse
  ): Promise<SavedAnalysis> {
    // Generate prompt from analysis
    const generatedPrompt = this.generatePromptFromAnalysis(analysis);

    // Extract color palette
    const colors = analysis.colorPalette?.map((c) => c.hex) || [];

    // Extract objects from bounding boxes
    const objects = analysis.boundingBoxes?.map((b) => b.label || 'object') || [];

    const saved = await prisma.imageAnalysis.create({
      data: {
        userId,
        originalUrl: imageUrl,
        generatedPrompt,
        tags: analysis.tags,
        colors,
        objects,
        metadata: JSON.parse(JSON.stringify({
          masks: analysis.masks,
          boundingBoxes: analysis.boundingBoxes,
          confidence: analysis.confidence,
          processingTime: analysis.processingTime,
          modelVersions: analysis.modelVersions,
        })),
      },
    });

    return {
      ...saved,
      updatedAt: saved.createdAt, // Use createdAt as updatedAt since it's just created
      masks: analysis.masks,
      boundingBoxes: analysis.boundingBoxes,
      confidence: analysis.confidence,
    } as unknown as SavedAnalysis;
  }

  /**
   * Generate a prompt from analysis results
   */
  private generatePromptFromAnalysis(analysis: VisionAnalysisResponse): string {
    const parts: string[] = [];

    // Add description if available
    if (analysis.description) {
      parts.push(analysis.description);
    }

    // Add tags
    if (analysis.tags.length > 0) {
      parts.push(`Tags: ${analysis.tags.join(', ')}`);
    }

    // Add color palette
    if (analysis.colorPalette && analysis.colorPalette.length > 0) {
      const colors = analysis.colorPalette.map((c) => c.name || c.hex).join(', ');
      parts.push(`Color palette: ${colors}`);
    }

    // Add object count
    if (analysis.objectCount) {
      parts.push(`Contains ${analysis.objectCount} objects`);
    }

    return parts.join('. ');
  }

  /**
   * Handle analysis errors with proper error codes
   */
  private handleAnalysisError(error: any, userId: string): never {
    logger.error('Image analysis error', { error, userId });

    // If it's already a VisionError, re-throw
    if (error.code && Object.values(VisionErrorCode).includes(error.code)) {
      throw error;
    }

    // Otherwise, wrap in generic error
    throw this.createError(
      VisionErrorCode.UNKNOWN_ERROR,
      'Image analysis failed',
      error
    );
  }

  /**
   * Create a standardized Vision error
   */
  private createError(code: VisionErrorCode, message: string, details?: any): VisionError {
    return {
      code,
      message,
      details,
      retryable: [
        VisionErrorCode.SERVICE_ERROR,
        VisionErrorCode.SERVICE_UNAVAILABLE,
        VisionErrorCode.RATE_LIMIT_EXCEEDED,
        VisionErrorCode.INFERENCE_TIMEOUT,
      ].includes(code),
    };
  }

  /**
   * Check Vision AI service health
   */
  async checkServiceHealth() {
    try {
      const health = await visionClient.healthCheck();

      logger.info('Vision AI service health check', health);

      return {
        ...health,
        lastCheck: new Date(),
      };
    } catch (error) {
      logger.error('Vision AI service health check failed', { error });

      return {
        status: 'unhealthy' as const,
        service: 'vision-ai',
        gpu_available: false,
        models_loaded: false,
        lastCheck: new Date(),
      };
    }
  }
}

export const imageAnalysisServiceV2 = new ImageAnalysisServiceV2();
