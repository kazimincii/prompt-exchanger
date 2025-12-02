// ============================================
// PROVIDER ADAPTER INTERFACE & IMPLEMENTATIONS
// ============================================

import { logger } from '../utils/logger';
import { circuitBreakerRegistry } from './circuitBreaker.service';

// ============================================
// TYPES
// ============================================

export interface GenerationParams {
  prompt: string;
  negativePrompt?: string;
  width: number;
  height: number;
  aspectRatio?: string;
  quality?: 'standard' | 'hd' | 'ultra';
  seed?: number;
  steps?: number;
  guidanceScale?: number;
  style?: string;
}

export interface GenerationResult {
  url: string;
  width: number;
  height: number;
  format: string;
  size?: number;
  metadata?: Record<string, unknown>;
  seed?: number;
}

export interface ProviderStatus {
  available: boolean;
  message?: string;
  quotaRemaining?: number;
  rateLimit?: {
    remaining: number;
    resetAt: Date;
  };
}

export interface ProviderAdapter {
  name: string;
  id: string;
  
  // Core methods
  generateImage(params: GenerationParams): Promise<GenerationResult>;
  generateVideo?(params: GenerationParams & { duration?: number }): Promise<GenerationResult>;
  
  // Status & health
  checkStatus(): Promise<ProviderStatus>;
  
  // Cost estimation
  estimateCost(params: GenerationParams): number;
}

// ============================================
// BASE ADAPTER
// ============================================

export abstract class BaseProviderAdapter implements ProviderAdapter {
  abstract name: string;
  abstract id: string;

  protected apiKey?: string;
  protected baseUrl?: string;
  protected mockMode: boolean;

  constructor(config: { apiKey?: string; baseUrl?: string; mockMode?: boolean }) {
    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl;
    this.mockMode = config.mockMode ?? !config.apiKey;
  }

  protected logMockMode(): void {
    if (this.mockMode) {
      logger.warn(`${this.name} adapter running in MOCK mode`);
    }
  }

  abstract generateImage(params: GenerationParams): Promise<GenerationResult>;

  async checkStatus(): Promise<ProviderStatus> {
    if (this.mockMode) {
      return { available: true, message: 'Mock mode active' };
    }
    return { available: !!this.apiKey, message: this.apiKey ? 'API key configured' : 'No API key' };
  }

  estimateCost(params: GenerationParams): number {
    // Base cost calculation
    const pixels = params.width * params.height;
    let cost = 1;

    if (pixels > 1024 * 1024) cost *= 2;
    if (params.quality === 'hd') cost *= 1.5;
    if (params.quality === 'ultra') cost *= 2;

    return Math.ceil(cost);
  }

  protected generateMockResult(params: GenerationParams): GenerationResult {
    return {
      url: `https://placehold.co/${params.width}x${params.height}/png?text=${encodeURIComponent(this.name)}`,
      width: params.width,
      height: params.height,
      format: 'png',
      metadata: { mock: true, prompt: params.prompt.substring(0, 100) },
    };
  }
}

// ============================================
// FLUX ADAPTER
// ============================================

export class FluxAdapter extends BaseProviderAdapter {
  name = 'FLUX';
  id = 'flux';
  private circuitBreaker = circuitBreakerRegistry.getOrCreate('provider:flux', {
    failureThreshold: 5,
    successThreshold: 2,
    timeout: 60000,
  });

  constructor() {
    super({
      apiKey: process.env.FLUX_API_KEY,
      baseUrl: 'https://api.bfl.ml/v1',
    });
  }

  async generateImage(params: GenerationParams): Promise<GenerationResult> {
    if (this.mockMode) {
      return this.generateMockResult(params);
    }

    // Use circuit breaker for resilience
    return this.circuitBreaker.execute(async () => {
      try {
        const response = await fetch(`${this.baseUrl}/flux-pro-1.1`, {
          method: 'POST',
          headers: {
            'X-Key': this.apiKey!,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            prompt: params.prompt,
            width: params.width,
            height: params.height,
            guidance_scale: params.guidanceScale || 7.5,
            num_inference_steps: params.steps || 50,
            seed: params.seed,
          }),
        });

        if (!response.ok) {
          throw new Error(`FLUX API error: ${response.status}`);
        }

        const data = await response.json() as {
          result?: { sample?: string };
          output?: string;
          seed?: number;
        };

        return {
          url: data.result?.sample || data.output || '',
          width: params.width,
          height: params.height,
          format: 'png',
          seed: data.seed,
          metadata: data as unknown as Record<string, unknown>,
        };
      } catch (error) {
        logger.error('FLUX generation error:', error);
        throw error;
      }
    });
  }

  estimateCost(params: GenerationParams): number {
    return super.estimateCost(params) * 2; // FLUX costs 2x base
  }
}

// ============================================
// MIDJOURNEY ADAPTER (Mock/Unofficial)
// ============================================

export class MidjourneyAdapter extends BaseProviderAdapter {
  name = 'Midjourney';
  id = 'midjourney';

  constructor() {
    super({
      apiKey: process.env.MIDJOURNEY_API_KEY,
      baseUrl: process.env.MIDJOURNEY_API_URL,
      mockMode: true, // Always mock - no official API
    });
  }

  async generateImage(params: GenerationParams): Promise<GenerationResult> {
    // Midjourney doesn't have official API
    // This would integrate with unofficial services or Discord bot
    logger.info('Midjourney generation requested (mock mode)');
    return this.generateMockResult(params);
  }

  estimateCost(params: GenerationParams): number {
    return super.estimateCost(params) * 3; // MJ costs 3x base
  }
}

// ============================================
// GEMINI/IMAGEN ADAPTER
// ============================================

export class GeminiAdapter extends BaseProviderAdapter {
  name = 'Gemini';
  id = 'gemini';

  constructor() {
    super({
      apiKey: process.env.GEMINI_API_KEY,
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    });
  }

  async generateImage(params: GenerationParams): Promise<GenerationResult> {
    if (this.mockMode) {
      return this.generateMockResult(params);
    }

    try {
      const response = await fetch(
        `${this.baseUrl}/models/imagen-3.0-generate-001:predict?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            instances: [{ prompt: params.prompt }],
            parameters: {
              sampleCount: 1,
              aspectRatio: params.aspectRatio || '1:1',
              negativePrompt: params.negativePrompt,
            },
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status}`);
      }

      const data = await response.json() as {
        predictions?: Array<{ bytesBase64Encoded?: string }>;
      };
      const imageData = data.predictions?.[0]?.bytesBase64Encoded;

      return {
        url: imageData ? `data:image/png;base64,${imageData}` : '',
        width: params.width,
        height: params.height,
        format: 'png',
        metadata: data as unknown as Record<string, unknown>,
      };
    } catch (error) {
      logger.error('Gemini generation error:', error);
      throw error;
    }
  }

  estimateCost(params: GenerationParams): number {
    return super.estimateCost(params) * 2;
  }
}

// ============================================
// KLING ADAPTER (Video)
// ============================================

export class KlingAdapter extends BaseProviderAdapter {
  name = 'Kling';
  id = 'kling';

  constructor() {
    super({
      apiKey: process.env.KLING_API_KEY,
      baseUrl: process.env.KLING_API_URL,
    });
  }

  async generateImage(params: GenerationParams): Promise<GenerationResult> {
    // Kling is primarily for video, but may support stills
    if (this.mockMode) {
      return this.generateMockResult(params);
    }

    logger.warn('Kling image generation not implemented');
    return this.generateMockResult(params);
  }

  async generateVideo(params: GenerationParams & { duration?: number }): Promise<GenerationResult> {
    if (this.mockMode) {
      return {
        ...this.generateMockResult(params),
        format: 'mp4',
        metadata: { duration: params.duration || 5 },
      };
    }

    // Implement Kling video API
    logger.warn('Kling video generation not implemented');
    return {
      ...this.generateMockResult(params),
      format: 'mp4',
    };
  }

  estimateCost(params: GenerationParams): number {
    return super.estimateCost(params) * 5; // Video costs 5x base
  }
}

// ============================================
// PROVIDER REGISTRY
// ============================================

export class ProviderRegistry {
  private providers: Map<string, ProviderAdapter> = new Map();
  private static instance: ProviderRegistry;

  private constructor() {
    // Register default providers
    this.register(new FluxAdapter());
    this.register(new MidjourneyAdapter());
    this.register(new GeminiAdapter());
    this.register(new KlingAdapter());
  }

  static getInstance(): ProviderRegistry {
    if (!ProviderRegistry.instance) {
      ProviderRegistry.instance = new ProviderRegistry();
    }
    return ProviderRegistry.instance;
  }

  register(adapter: ProviderAdapter): void {
    this.providers.set(adapter.id.toLowerCase(), adapter);
    logger.info(`Provider registered: ${adapter.name} (${adapter.id})`);
  }

  get(providerId: string): ProviderAdapter | undefined {
    return this.providers.get(providerId.toLowerCase());
  }

  getAll(): ProviderAdapter[] {
    return Array.from(this.providers.values());
  }

  async getAllStatus(): Promise<Record<string, ProviderStatus>> {
    const status: Record<string, ProviderStatus> = {};

    for (const [id, provider] of this.providers) {
      try {
        status[id] = await provider.checkStatus();
      } catch (error) {
        status[id] = { available: false, message: 'Status check failed' };
      }
    }

    return status;
  }
}

// Export singleton
export const providerRegistry = ProviderRegistry.getInstance();
