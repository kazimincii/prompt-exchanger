import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import path from 'path';
import fs from 'fs/promises';
import { createJobWithCreditDeduction, failJobWithRefund } from '../utils/prismaTransaction';

const prisma = new PrismaClient();

// ============================================
// VIDEO GENERATION SERVICE (SKELETON)
// ============================================

// API Response Types
interface RunwayResponse {
  url: string;
  status?: 'processing' | 'completed' | 'failed';
  id?: string;
  thumbnail_url?: string;
  duration?: number;
  fps?: number;
  resolution?: string;
  file_size?: number;
}

interface RunwayStatusResponse {
  status: 'processing' | 'completed' | 'failed';
  url?: string;
}

interface PikaResponse {
  job_id: string;
  thumbnail?: string;
  file_size?: number;
}

interface PikaStatusResponse {
  status: 'processing' | 'completed' | 'failed';
  video_url?: string;
}

interface KlingResponse {
  task_id: string;
  cover_image_url?: string;
  duration?: number;
  file_size?: number;
}

interface KlingStatusResponse {
  task_status: 'processing' | 'succeed' | 'failed';
  task_status_msg?: string;
  task_result?: {
    videos: Array<{ url: string }>;
  };
}

interface StabilityResponse {
  id: string;
  image?: string;
  file_size?: number;
}

export interface GenerateVideoInput {
  userId: string;
  prompt: string;
  provider: 'RUNWAY' | 'PIKA' | 'KLING' | 'STABLE_VIDEO';
  duration?: number; // seconds
  fps?: number;
  resolution?: string;
  aspectRatio?: string;
  promptConfig?: any;
}

export interface VideoGenerationResult {
  job: any;
  video?: any;
  creditsUsed: number;
  remainingCredits: number;
}

class VideoGenerationService {
  private uploadsDir: string;

  constructor() {
    this.uploadsDir = path.join(process.cwd(), 'uploads', 'videos');
    this.ensureUploadDir();
  }

  /**
   * Ensure upload directory exists
   */
  private async ensureUploadDir() {
    try {
      await fs.mkdir(this.uploadsDir, { recursive: true });
    } catch (error) {
      logger.error('Failed to create videos upload directory:', error);
    }
  }

  /**
   * Generate video from prompt
   * TODO: Implement actual video generation logic
   */
  async generateVideo(input: GenerateVideoInput): Promise<VideoGenerationResult> {
    const { userId, prompt, provider, duration = 5, fps = 24, resolution = '1280x720' } = input;

    logger.info('Video generation requested', {
      userId,
      provider,
      duration,
      resolution,
    });

    // Calculate credit cost (video is more expensive than images)
    const creditCost = this.calculateCreditCost(provider, duration, resolution);

    // Create job and deduct credits in a single transaction
    const { jobId, balanceAfter } = await createJobWithCreditDeduction(
      userId,
      {
        type: 'VIDEO_GENERATION',
        prompt,
        provider,
        creditCost,
        requestId: `vid-${Date.now()}`
      }
    );

    try {
      // Update job to PROCESSING
      await prisma.job.update({
        where: { id: jobId },
        data: { status: 'PROCESSING' },
      });

      // TODO: Call provider API
      const videoResult = await this.callProviderAPI(provider, {
        prompt,
        duration,
        fps,
        resolution,
        aspectRatio: input.aspectRatio,
      });

      // Save video to database
      const video = await prisma.video.create({
        data: {
          user: { connect: { id: userId } },
          job: jobId ? { connect: { id: jobId } } : undefined,
          prompt,
          url: videoResult.url,
          thumbnailUrl: videoResult.thumbnail,
          duration: videoResult.duration || duration,
          type: 'TEXT_TO_VIDEO',
        },
      });

      // Update job to COMPLETED
      await prisma.job.update({
        where: { id: jobId },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
        },
      });

      return {
        job: { id: jobId },
        video,
        creditsUsed: creditCost,
        remainingCredits: balanceAfter,
      };
    } catch (error) {
      // Fail job and refund credits in a single transaction
      await failJobWithRefund(
        jobId,
        userId,
        creditCost,
        error instanceof Error ? error.message : 'Unknown error'
      );

      throw error;
    }
  }

  /**
   * Call provider API (placeholder)
   * TODO: Implement actual API calls for each provider
   */
  private async callProviderAPI(
    provider: string,
    params: any
  ): Promise<{
    url: string;
    thumbnail?: string;
    duration?: number;
    fps?: number;
    resolution?: string;
    format?: string;
    size?: number;
    metadata?: any;
  }> {
    logger.info(`Calling ${provider} API (placeholder)`, params);

    // TODO: Replace with actual API calls
    switch (provider) {
      case 'RUNWAY':
        return await this.generateWithRunway(params);
      case 'PIKA':
        return await this.generateWithPika(params);
      case 'KLING':
        return await this.generateWithKling(params);
      case 'STABLE_VIDEO':
        return await this.generateWithStableVideo(params);
      default:
        throw new Error(`Unsupported provider: ${provider}`);
    }
  }

  /**
   * Generate mock video (placeholder)
   */
  private async generateMockVideo(params: any) {
    // TODO: Generate actual video or call API
    logger.info('Generating mock video', params);

    const mockUrl = '/uploads/videos/mock-video.mp4';
    const mockThumbnail = '/uploads/videos/mock-thumbnail.jpg';

    return {
      url: mockUrl,
      thumbnail: mockThumbnail,
      duration: params.duration || 5,
      fps: params.fps || 24,
      resolution: params.resolution || '1280x720',
      format: 'mp4',
      size: 5 * 1024 * 1024, // 5MB placeholder
      metadata: { mock: true, prompt: params.prompt },
    };
  }

  private async generateWithRunway(params: any) {
    try {
      const runwayApiKey = process.env.RUNWAY_API_KEY;
      if (!runwayApiKey) {
        logger.warn('Runway ML API key not configured, using mock video');
        return this.generateMockVideo(params);
      }

      logger.info('Generating video with Runway ML', { prompt: params.prompt });

      // Runway ML Gen-3 API call
      const response = await fetch('https://api.runwayml.com/v1/gen3/text-to-video', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${runwayApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: params.prompt,
          duration: params.duration || 5,
          resolution: params.resolution || '1280x720',
          fps: params.fps || 24,
          aspect_ratio: params.aspectRatio || '16:9',
        }),
      });

      if (!response.ok) {
        throw new Error(`Runway ML API error: ${response.statusText}`);
      }

      const data = await response.json() as RunwayResponse;
      
      // Poll for completion if needed
      let videoUrl = data.url;
      if (data.status === 'processing' && data.id) {
        videoUrl = await this.pollRunwayStatus(data.id, runwayApiKey);
      }

      return {
        url: videoUrl,
        thumbnail: data.thumbnail_url,
        duration: data.duration || params.duration,
        fps: data.fps || params.fps,
        resolution: data.resolution || params.resolution,
        format: 'mp4',
        size: data.file_size,
        metadata: { provider: 'runway', taskId: data.id },
      };
    } catch (error) {
      logger.error('Runway ML generation failed', { error });
      throw error;
    }
  }

  private async pollRunwayStatus(taskId: string, apiKey: string, maxAttempts = 30): Promise<string> {
    for (let i = 0; i < maxAttempts; i++) {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds

      const response = await fetch(`https://api.runwayml.com/v1/tasks/${taskId}`, {
        headers: { 'Authorization': `Bearer ${apiKey}` },
      });

      const data = await response.json() as RunwayStatusResponse;
      
      if (data.status === 'completed') {
        if (!data.url) {
          throw new Error('Runway ML returned no video URL');
        }
        return data.url;
      } else if (data.status === 'failed') {
        throw new Error('Runway ML generation failed');
      }
    }
    throw new Error('Runway ML generation timeout');
  }

  private async generateWithPika(params: any) {
    try {
      const pikaApiKey = process.env.PIKA_API_KEY;
      if (!pikaApiKey) {
        logger.warn('Pika Labs API key not configured, using mock video');
        return this.generateMockVideo(params);
      }

      logger.info('Generating video with Pika Labs', { prompt: params.prompt });

      // Pika Labs API call
      const response = await fetch('https://api.pika.art/v1/generate', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${pikaApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: params.prompt,
          options: {
            duration: params.duration || 3,
            fps: params.fps || 24,
            aspect_ratio: params.aspectRatio || '16:9',
            motion: 2, // Motion intensity (1-4)
            camera_motion: 'none',
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Pika Labs API error: ${response.statusText}`);
      }

      const data = await response.json() as PikaResponse;

      // Poll for completion
      const videoUrl = await this.pollPikaStatus(data.job_id, pikaApiKey);

      return {
        url: videoUrl,
        thumbnail: data.thumbnail,
        duration: params.duration || 3,
        fps: params.fps || 24,
        resolution: params.resolution || '1280x720',
        format: 'mp4',
        size: data.file_size,
        metadata: { provider: 'pika', jobId: data.job_id },
      };
    } catch (error) {
      logger.error('Pika Labs generation failed', { error });
      throw error;
    }
  }

  private async pollPikaStatus(jobId: string, apiKey: string, maxAttempts = 60): Promise<string> {
    for (let i = 0; i < maxAttempts; i++) {
      await new Promise(resolve => setTimeout(resolve, 3000)); // Wait 3 seconds

      const response = await fetch(`https://api.pika.art/v1/status/${jobId}`, {
        headers: { 'Authorization': `Bearer ${apiKey}` },
      });

      const data = await response.json() as PikaStatusResponse;
      
      if (data.status === 'completed') {
        if (!data.video_url) {
          throw new Error('Pika Labs returned no video URL');
        }
        return data.video_url;
      } else if (data.status === 'failed') {
        throw new Error('Pika Labs generation failed');
      }
    }
    throw new Error('Pika Labs generation timeout');
  }

  private async generateWithKling(params: any) {
    try {
      const klingApiKey = process.env.KLING_API_KEY;
      if (!klingApiKey) {
        logger.warn('Kling AI API key not configured, using mock video');
        return this.generateMockVideo(params);
      }

      logger.info('Generating video with Kling AI', { prompt: params.prompt });

      // Kling AI API call
      const response = await fetch('https://api.klingai.com/v1/videos/text2video', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${klingApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: params.prompt,
          model: 'kling-v1',
          duration: params.duration || 5,
          aspect_ratio: params.aspectRatio || '16:9',
          cfg_scale: 7.5,
          mode: 'standard', // or 'pro'
        }),
      });

      if (!response.ok) {
        throw new Error(`Kling AI API error: ${response.statusText}`);
      }

      const data = await response.json() as KlingResponse;

      // Poll for completion
      const videoUrl = await this.pollKlingStatus(data.task_id, klingApiKey);

      return {
        url: videoUrl,
        thumbnail: data.cover_image_url,
        duration: data.duration || params.duration,
        fps: 30, // Kling default
        resolution: params.resolution || '1280x720',
        format: 'mp4',
        size: data.file_size,
        metadata: { provider: 'kling', taskId: data.task_id },
      };
    } catch (error) {
      logger.error('Kling AI generation failed', { error });
      throw error;
    }
  }

  private async pollKlingStatus(taskId: string, apiKey: string, maxAttempts = 60): Promise<string> {
    for (let i = 0; i < maxAttempts; i++) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds

      const response = await fetch(`https://api.klingai.com/v1/videos/text2video/${taskId}`, {
        headers: { 'Authorization': `Bearer ${apiKey}` },
      });

      const data = await response.json() as KlingStatusResponse;
      
      if (data.task_status === 'succeed') {
        if (!data.task_result?.videos?.[0]?.url) {
          throw new Error('Kling AI returned no video URL');
        }
        return data.task_result.videos[0].url;
      } else if (data.task_status === 'failed') {
        throw new Error(`Kling AI generation failed: ${data.task_status_msg}`);
      }
    }
    throw new Error('Kling AI generation timeout');
  }

  private async generateWithStableVideo(params: any) {
    try {
      const stabilityApiKey = process.env.STABILITY_API_KEY;
      if (!stabilityApiKey) {
        logger.warn('Stability AI API key not configured, using mock video');
        return this.generateMockVideo(params);
      }

      logger.info('Generating video with Stable Video Diffusion', { prompt: params.prompt });

      // Stable Video Diffusion API call
      const response = await fetch('https://api.stability.ai/v2beta/image-to-video', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${stabilityApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: params.sourceImage || '', // SVD requires source image
          seed: params.seed || 0,
          cfg_scale: 2.5,
          motion_bucket_id: 127,
        }),
      });

      if (!response.ok) {
        throw new Error(`Stability AI API error: ${response.statusText}`);
      }

      const data = await response.json() as StabilityResponse;

      // Poll for completion
      const videoUrl = await this.pollStabilityStatus(data.id, stabilityApiKey);

      return {
        url: videoUrl,
        thumbnail: data.image,
        duration: 4, // SVD typically generates 4s videos
        fps: 24,
        resolution: '1024x576',
        format: 'mp4',
        size: data.file_size,
        metadata: { provider: 'stable-video', generationId: data.id },
      };
    } catch (error) {
      logger.error('Stable Video Diffusion failed', { error });
      throw error;
    }
  }

  private async pollStabilityStatus(generationId: string, apiKey: string, maxAttempts = 30): Promise<string> {
    for (let i = 0; i < maxAttempts; i++) {
      await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds

      const response = await fetch(`https://api.stability.ai/v2beta/image-to-video/result/${generationId}`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Accept': 'video/*',
        },
      });

      if (response.status === 202) {
        continue; // Still processing
      } else if (response.ok) {
        // Video is ready, upload to our storage
        const videoBuffer = await response.arrayBuffer();
        const filename = `stable-video-${generationId}.mp4`;
        const filepath = path.join(this.uploadsDir, filename);
        await fs.writeFile(filepath, Buffer.from(videoBuffer));
        return `/uploads/videos/${filename}`;
      } else {
        throw new Error(`Stability AI result error: ${response.statusText}`);
      }
    }
    throw new Error('Stable Video Diffusion timeout');
  }

  /**
   * Calculate credit cost for video generation
   */
  private calculateCreditCost(provider: string, duration: number, resolution: string): number {
    let baseCost = 10; // Base cost for video

    // Provider multiplier
    const providerCosts: Record<string, number> = {
      RUNWAY: 5,
      PIKA: 4,
      KLING: 6,
      STABLE_VIDEO: 3,
    };
    baseCost *= providerCosts[provider] || 1;

    // Duration multiplier (cost per second)
    baseCost *= Math.ceil(duration / 5); // Every 5 seconds

    // Resolution multiplier
    if (resolution.includes('1920') || resolution.includes('1080')) {
      baseCost *= 1.5; // HD
    } else if (resolution.includes('3840') || resolution.includes('2160')) {
      baseCost *= 2.5; // 4K
    }

    return Math.ceil(baseCost);
  }

  /**
   * Get user's videos
   */
  async getUserVideos(userId: string, limit = 20, offset = 0) {
    const videos = await prisma.video.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
      include: {
        job: {
          select: {
            id: true,
            status: true,
            createdAt: true,
            completedAt: true,
          },
        },
      },
    });

    const total = await prisma.video.count({ where: { userId } });

    return {
      data: videos,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  /**
   * Get video by ID
   */
  async getVideo(videoId: string, userId?: string) {
    const video = await prisma.video.findUnique({
      where: { id: videoId },
      include: {
        job: true,
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!video) {
      throw new Error('Video not found');
    }

    // Check access (public or owner)
    if (!video.isPublic && video.userId !== userId) {
      throw new Error('Access denied');
    }

    return video;
  }

  /**
   * Delete video
   */
  async deleteVideo(videoId: string, userId: string) {
    const video = await prisma.video.findUnique({
      where: { id: videoId },
    });

    if (!video) {
      throw new Error('Video not found');
    }

    if (video.userId !== userId) {
      throw new Error('Access denied');
    }

    // TODO: Delete actual video file from storage
    await prisma.video.delete({
      where: { id: videoId },
    });
  }
}

export const videoGenerationService = new VideoGenerationService();
