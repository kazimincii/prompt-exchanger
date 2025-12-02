/**
 * PromptHero API Client
 * 
 * AI Art prompt arama ve keşif için PromptHero entegrasyonu.
 * https://prompthero.com
 */

import { logger } from '../utils/logger';

// ============================================
// TYPES
// ============================================

export interface PromptHeroPrompt {
  id: string;
  prompt: string;
  negativePrompt?: string;
  model: string;
  modelVersion?: string;
  width: number;
  height: number;
  steps: number;
  guidance: number;
  sampler: string;
  seed: number;
  imageUrl: string;
  thumbnailUrl: string;
  author: string;
  authorUrl: string;
  likes: number;
  views: number;
  createdAt: string;
  tags: string[];
  nsfw: boolean;
}

export interface PromptHeroSearchParams {
  q?: string;
  model?: 'stable-diffusion' | 'midjourney' | 'dalle' | 'flux' | 'openjourney' | 'all';
  sort?: 'trending' | 'latest' | 'top';
  nsfw?: boolean;
  page?: number;
  limit?: number;
}

export interface PromptHeroTrending {
  daily: PromptHeroPrompt[];
  weekly: PromptHeroPrompt[];
  monthly: PromptHeroPrompt[];
}

// ============================================
// CACHE
// ============================================

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry<unknown>>();
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (entry && entry.expiresAt > Date.now()) {
    return entry.data as T;
  }
  cache.delete(key);
  return null;
}

function setCache<T>(key: string, data: T, ttl: number = CACHE_TTL): void {
  cache.set(key, {
    data,
    expiresAt: Date.now() + ttl,
  });
}

// ============================================
// PROMPTHERO CLIENT
// ============================================

/**
 * Note: PromptHero doesn't have an official public API.
 * This client uses web scraping patterns.
 * In production, you may want to use their official API when available
 * or implement proper web scraping with rate limiting.
 */

class PromptHeroClient {
  private readonly baseUrl = 'https://prompthero.com';

  /**
   * Generate mock prompts for demo/testing
   */
  private generateMockPrompts(count: number, model: string): PromptHeroPrompt[] {
    const styles = [
      'cinematic lighting',
      'volumetric fog',
      'hyperrealistic',
      'octane render',
      '8k resolution',
      'trending on artstation',
      'fantasy art',
      'concept art',
      'digital painting',
      'photorealistic',
    ];

    const subjects = [
      'a mystical forest',
      'futuristic cityscape',
      'ancient temple ruins',
      'space nebula',
      'underwater kingdom',
      'steampunk machinery',
      'dragon in flight',
      'cyberpunk street',
      'enchanted garden',
      'alien landscape',
    ];

    return Array.from({ length: count }, (_, i) => {
      const style = styles[Math.floor(Math.random() * styles.length)];
      const subject = subjects[Math.floor(Math.random() * subjects.length)];
      
      return {
        id: `prompt_${Date.now()}_${i}`,
        prompt: `${subject}, ${style}, masterpiece, best quality`,
        negativePrompt: 'low quality, blurry, distorted, ugly',
        model,
        modelVersion: '1.5',
        width: 512,
        height: 512,
        steps: 30,
        guidance: 7.5,
        sampler: 'euler_a',
        seed: Math.floor(Math.random() * 999999999),
        imageUrl: `https://via.placeholder.com/512x512?text=Prompt+${i + 1}`,
        thumbnailUrl: `https://via.placeholder.com/256x256?text=Prompt+${i + 1}`,
        author: 'demo_user',
        authorUrl: `${this.baseUrl}/users/demo`,
        likes: Math.floor(Math.random() * 1000),
        views: Math.floor(Math.random() * 5000),
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        tags: [style.split(' ')[0], subject.split(' ')[0]],
        nsfw: false,
      };
    });
  }

  /**
   * Search prompts
   */
  async searchPrompts(params: PromptHeroSearchParams = {}): Promise<{
    prompts: PromptHeroPrompt[];
    hasMore: boolean;
  }> {
    const cacheKey = `prompthero:search:${JSON.stringify(params)}`;
    const cached = getCached<{ prompts: PromptHeroPrompt[]; hasMore: boolean }>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      // In production, implement actual API call or web scraping
      const limit = params.limit || 20;
      const model = params.model || 'stable-diffusion';
      
      // For now, return mock data
      const prompts = this.generateMockPrompts(limit, model);
      
      const result = {
        prompts,
        hasMore: true,
      };

      setCache(cacheKey, result);
      return result;
    } catch (error) {
      logger.error('PromptHero search failed', { params, error });
      throw error;
    }
  }

  /**
   * Get trending prompts
   */
  async getTrending(): Promise<PromptHeroTrending> {
    const cacheKey = 'prompthero:trending';
    const cached = getCached<PromptHeroTrending>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const trending: PromptHeroTrending = {
        daily: this.generateMockPrompts(10, 'stable-diffusion'),
        weekly: this.generateMockPrompts(10, 'midjourney'),
        monthly: this.generateMockPrompts(10, 'flux'),
      };

      setCache(cacheKey, trending);
      return trending;
    } catch (error) {
      logger.error('Failed to get PromptHero trending', { error });
      throw error;
    }
  }

  /**
   * Get prompts by model
   */
  async getPromptsByModel(
    model: PromptHeroSearchParams['model'],
    limit: number = 20
  ): Promise<PromptHeroPrompt[]> {
    const result = await this.searchPrompts({ model, limit });
    return result.prompts;
  }

  /**
   * Get prompts by style/tag
   */
  async getPromptsByStyle(style: string, limit: number = 20): Promise<PromptHeroPrompt[]> {
    const result = await this.searchPrompts({ q: style, limit });
    return result.prompts;
  }

  /**
   * Analyze prompt and extract techniques
   */
  analyzePrompt(prompt: string): {
    subject: string;
    style: string[];
    quality: string[];
    lighting: string[];
    camera: string[];
    other: string[];
  } {
    const parts = prompt.split(',').map(p => p.trim().toLowerCase());
    
    const styleKeywords = ['art', 'style', 'painting', 'render', 'illustration', 'anime', 'realistic'];
    const qualityKeywords = ['quality', 'resolution', '4k', '8k', 'hd', 'detailed', 'masterpiece'];
    const lightingKeywords = ['lighting', 'light', 'shadow', 'glow', 'volumetric', 'ray'];
    const cameraKeywords = ['camera', 'angle', 'shot', 'view', 'perspective', 'lens', 'bokeh'];

    const categorize = (keywords: string[]) => 
      parts.filter(p => keywords.some(k => p.includes(k)));

    return {
      subject: parts[0] || '',
      style: categorize(styleKeywords),
      quality: categorize(qualityKeywords),
      lighting: categorize(lightingKeywords),
      camera: categorize(cameraKeywords),
      other: parts.filter(p => 
        !styleKeywords.some(k => p.includes(k)) &&
        !qualityKeywords.some(k => p.includes(k)) &&
        !lightingKeywords.some(k => p.includes(k)) &&
        !cameraKeywords.some(k => p.includes(k))
      ).slice(1), // Exclude subject
    };
  }

  /**
   * Get similar prompts based on a seed prompt
   */
  async getSimilarPrompts(seedPrompt: string, limit: number = 10): Promise<PromptHeroPrompt[]> {
    const analysis = this.analyzePrompt(seedPrompt);
    const searchTerms = [
      ...analysis.style.slice(0, 2),
      ...analysis.quality.slice(0, 1),
    ].join(' ');

    return this.getPromptsByStyle(searchTerms, limit);
  }

  /**
   * Enhance a basic prompt with trending techniques
   */
  async enhancePrompt(basicPrompt: string): Promise<string> {
    const trending = await this.getTrending();
    
    // Extract common techniques from trending prompts
    const trendingTechniques = new Set<string>();
    for (const p of trending.daily.slice(0, 5)) {
      const analysis = this.analyzePrompt(p.prompt);
      analysis.quality.forEach(t => trendingTechniques.add(t));
      analysis.style.slice(0, 1).forEach(t => trendingTechniques.add(t));
    }

    const enhancements = Array.from(trendingTechniques).slice(0, 3);
    
    if (enhancements.length > 0) {
      return `${basicPrompt}, ${enhancements.join(', ')}`;
    }

    return basicPrompt;
  }

  /**
   * Get prompt templates by category
   */
  getPromptTemplates(): Record<string, string[]> {
    return {
      portrait: [
        '{subject}, professional portrait photography, studio lighting, 85mm lens, bokeh',
        '{subject}, cinematic portrait, dramatic lighting, film grain, moody atmosphere',
        '{subject}, fashion photography, high-end retouching, vogue style',
      ],
      landscape: [
        '{subject}, epic landscape photography, golden hour, dramatic clouds, 4k wallpaper',
        '{subject}, aerial view, drone photography, breathtaking scenery',
        '{subject}, nature photography, pristine wilderness, national geographic style',
      ],
      fantasy: [
        '{subject}, fantasy art, magical atmosphere, ethereal lighting, artstation trending',
        '{subject}, dark fantasy, epic battle scene, dramatic composition, concept art',
        '{subject}, whimsical fantasy, storybook illustration, enchanting details',
      ],
      scifi: [
        '{subject}, sci-fi concept art, futuristic technology, neon lights, cyberpunk',
        '{subject}, space exploration, cosmic wonder, NASA inspired, hard sci-fi',
        '{subject}, biomechanical design, HR Giger inspired, intricate details',
      ],
      anime: [
        '{subject}, anime style, vibrant colors, studio ghibli inspired, detailed background',
        '{subject}, manga illustration, dynamic pose, expressive eyes, cel shading',
        '{subject}, kawaii aesthetic, pastel colors, cute character design',
      ],
      architecture: [
        '{subject}, architectural visualization, modern design, natural lighting, 8k render',
        '{subject}, interior design photography, minimalist aesthetic, scandinavian style',
        '{subject}, futuristic architecture, parametric design, zaha hadid inspired',
      ],
    };
  }
}

export const promptHeroClient = new PromptHeroClient();
export default promptHeroClient;
