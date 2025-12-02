// backend/src/services/ai/promptEnhancer.service.ts
import OpenAI from 'openai';
import { logger } from '../../utils/logger';

const openaiApiKey = process.env.OPENAI_API_KEY;
const openai = openaiApiKey ? new OpenAI({ apiKey: openaiApiKey }) : null;

interface EnhanceResult {
  enhanced: string;
  additions: string[];
  reasoning: string;
}

interface NegativePromptResult {
  negative: string;
  categories: string[];
}

// Curated negative prompt library
const NEGATIVE_PROMPT_LIBRARY = {
  portrait: [
    'blurry', 'distorted face', 'ugly', 'disfigured', 'bad anatomy', 
    'extra limbs', 'missing limbs', 'floating limbs', 'disconnected limbs',
    'mutation', 'mutated', 'ugly', 'disgusting', 'blurry', 'bad proportions',
    'extra fingers', 'fused fingers', 'too many fingers', 'long neck'
  ],
  landscape: [
    'blurry', 'low resolution', 'oversaturated', 'underexposed', 'overexposed',
    'artifacts', 'compression artifacts', 'noise', 'grainy', 'watermark',
    'text', 'signature', 'logo', 'frame', 'border'
  ],
  photorealistic: [
    'cartoon', 'anime', 'drawing', 'painting', 'illustration', 'sketch',
    'cgi', 'render', 'fake', 'artificial', 'unrealistic', 'plastic'
  ],
  artistic: [
    'photorealistic', 'photo', 'realistic', 'stock photo', 'boring',
    'generic', 'bland', 'amateur', 'low quality'
  ],
  product: [
    'blurry', 'low quality', 'distorted', 'bad lighting', 'shadows',
    'reflections', 'background clutter', 'text', 'watermark', 'logo'
  ],
  general: [
    'low quality', 'worst quality', 'bad quality', 'normal quality',
    'jpeg artifacts', 'signature', 'watermark', 'username', 'blurry',
    'bad anatomy', 'cropped', 'out of frame', 'poorly drawn'
  ]
};

export class PromptEnhancerService {
  /**
   * Enhance a prompt using LLM or rule-based system
   */
  async enhancePrompt(prompt: string, style?: string, provider?: string): Promise<EnhanceResult> {
    logger.info('[PromptEnhancer] Enhancing prompt', { prompt, style, provider });

    // Try OpenAI first
    if (openai) {
      try {
        const response = await openai.chat.completions.create({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `You are an expert AI art prompt engineer. Enhance the given prompt to produce better results.
Rules:
1. Add relevant quality modifiers (8k, hyperrealistic, etc.)
2. Add lighting and camera details if missing
3. Add style keywords appropriate for the target style
4. Keep the core subject intact
5. Return JSON with: enhanced (string), additions (string[]), reasoning (string)
6. Keep it under 200 tokens total`
            },
            {
              role: 'user',
              content: `Prompt: "${prompt}"
Style: ${style || 'cinematic'}
Provider: ${provider || 'FLUX'}`
            },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.7,
          max_tokens: 300,
        });

        const content = response.choices?.[0]?.message?.content;
        if (content) {
          return JSON.parse(content);
        }
      } catch (error) {
        logger.error('[PromptEnhancer] OpenAI error, using fallback:', error);
      }
    }

    // Fallback: Rule-based enhancement
    return this.enhanceWithRules(prompt, style);
  }

  /**
   * Rule-based prompt enhancement
   */
  private enhanceWithRules(prompt: string, style?: string): EnhanceResult {
    const additions: string[] = [];
    let enhanced = prompt;

    // Quality modifiers
    if (!prompt.toLowerCase().includes('quality')) {
      additions.push('high quality');
    }
    if (!prompt.toLowerCase().includes('detailed')) {
      additions.push('highly detailed');
    }

    // Style-specific enhancements
    switch (style?.toLowerCase()) {
      case 'cinematic':
        if (!prompt.includes('lighting')) additions.push('cinematic lighting');
        if (!prompt.includes('depth')) additions.push('depth of field');
        break;
      case 'photorealistic':
        if (!prompt.includes('realistic')) additions.push('hyperrealistic');
        if (!prompt.includes('8k') && !prompt.includes('4k')) additions.push('8k resolution');
        break;
      case 'anime':
        if (!prompt.includes('anime')) additions.push('anime style');
        if (!prompt.includes('illustration')) additions.push('detailed illustration');
        break;
      case 'fantasy':
        if (!prompt.includes('fantasy')) additions.push('fantasy art');
        if (!prompt.includes('magical')) additions.push('magical atmosphere');
        break;
      default:
        additions.push('professional quality');
    }

    // Compose enhanced prompt
    if (additions.length > 0) {
      enhanced = `${prompt}, ${additions.join(', ')}`;
    }

    return {
      enhanced,
      additions,
      reasoning: 'Rule-based enhancement applied based on style and missing keywords'
    };
  }

  /**
   * Generate negative prompt based on category/style
   */
  generateNegativePrompt(category: string = 'general', customExclusions: string[] = []): NegativePromptResult {
    const categories: string[] = [];
    let negatives: string[] = [];

    // Add category-specific negatives
    const normalizedCategory = category.toLowerCase();
    if (NEGATIVE_PROMPT_LIBRARY[normalizedCategory as keyof typeof NEGATIVE_PROMPT_LIBRARY]) {
      negatives = [...NEGATIVE_PROMPT_LIBRARY[normalizedCategory as keyof typeof NEGATIVE_PROMPT_LIBRARY]];
      categories.push(normalizedCategory);
    }

    // Always add general negatives
    if (normalizedCategory !== 'general') {
      negatives = [...negatives, ...NEGATIVE_PROMPT_LIBRARY.general];
      categories.push('general');
    }

    // Add custom exclusions
    if (customExclusions.length > 0) {
      negatives = [...negatives, ...customExclusions];
    }

    // Remove duplicates
    negatives = [...new Set(negatives)];

    return {
      negative: negatives.join(', '),
      categories
    };
  }

  /**
   * Get all available negative prompt categories
   */
  getNegativePromptCategories(): string[] {
    return Object.keys(NEGATIVE_PROMPT_LIBRARY);
  }

  /**
   * Get negative prompts for a specific category
   */
  getNegativesByCategory(category: string): string[] {
    return NEGATIVE_PROMPT_LIBRARY[category as keyof typeof NEGATIVE_PROMPT_LIBRARY] || [];
  }

  /**
   * Optimize prompt for a specific provider
   */
  optimizeForProvider(prompt: string, provider: string): string {
    let optimized = prompt;

    switch (provider.toUpperCase()) {
      case 'FLUX':
        // FLUX prefers natural language
        optimized = prompt
          .replace(/--ar \d+:\d+/g, '') // Remove Midjourney-style aspect ratio
          .replace(/--v \d+\.?\d*/g, '') // Remove version flags
          .trim();
        break;
      
      case 'MIDJOURNEY':
        // Ensure proper MJ syntax
        if (!prompt.includes('--')) {
          optimized = `${prompt} --v 6.0`;
        }
        break;
      
      case 'STABLE_DIFFUSION':
      case 'SDXL':
        // SD works well with weighted tokens
        // Keep as-is for now
        break;
      
      case 'DALL-E':
      case 'DALLE':
        // DALL-E prefers descriptive natural language
        optimized = prompt
          .replace(/,\s+/g, ', ') // Normalize commas
          .replace(/\s+/g, ' ') // Normalize spaces
          .trim();
        break;
    }

    return optimized;
  }
}

export const promptEnhancerService = new PromptEnhancerService();
