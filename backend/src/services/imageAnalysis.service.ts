import { logger } from '../utils/logger';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ============================================
// IMAGE ANALYSIS SERVICE
// ============================================

interface AnalyzeImageInput {
  userId: string;
  imageUrl?: string;
  file?: Express.Multer.File;
}

interface AnalyzeImageBatchInput {
  userId: string;
  imageUris: string[];
}

class ImageAnalysisService {
  /**
   * Analyze a single image
   */
  async analyzeImage(input: AnalyzeImageInput) {
    const { userId, imageUrl, file } = input;
    
    logger.info('Image analysis requested', { userId, hasFile: !!file, hasUrl: !!imageUrl });

    const finalImageUrl = imageUrl || (file ? `uploads/${file.filename}` : '');

    if (!finalImageUrl) {
      throw new Error('No image provided for analysis');
    }

    // Stub analysis result
    const analysisResult = {
      prompt: 'A generated prompt would appear here',
      tags: ['image', 'analysis'],
      colors: ['#000000', '#ffffff'],
      objects: ['object'],
    };

    // Save analysis to database
    const savedAnalysis = await prisma.imageAnalysis.create({
      data: {
        userId,
        originalUrl: finalImageUrl,
        generatedPrompt: analysisResult.prompt,
        tags: analysisResult.tags,
        colors: analysisResult.colors,
        objects: analysisResult.objects,
      },
    });

    return {
      ...savedAnalysis,
      displayUrl: savedAnalysis.originalUrl,
    };
  }

  /**
   * Analyze a batch of images
   */
  async analyzeImageBatch(input: AnalyzeImageBatchInput) {
    const { userId, imageUris } = input;

    const analysisPromises = imageUris.map(uri => {
      return this.analyzeImage({ userId, imageUrl: uri });
    });

    const results = await Promise.all(analysisPromises);
    return results;
  }
}

export const imageAnalysisService = new ImageAnalysisService();
