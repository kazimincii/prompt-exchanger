/**
 * Prompt Enhancer Service
 * 
 * AI-powered prompt optimization using OpenAI
 */

import OpenAI from 'openai';
import { logger } from '../utils/logger';

// ============================================
// OPENAI CLIENT
// ============================================

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

// ============================================
// TYPES
// ============================================

export interface EnhancePromptRequest {
  prompt: string;
  style?: string;
  aspectRatio?: string;
  mood?: string;
  options?: Record<string, any>;
}

export interface EnhancePromptResponse {
  originalPrompt: string;
  enhancedPrompt: string;
  addedKeywords: string[];
  reasoning: string;
  suggestions?: string[];
}

// ============================================
// PROMPT ENHANCER SERVICE
// ============================================

class PromptEnhancerService {
  private readonly model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  private readonly maxTokens = 1000;

  /**
   * Enhance prompt using AI
   */
  async enhancePrompt(request: EnhancePromptRequest): Promise<EnhancePromptResponse> {
    try {
      // Check if OpenAI API key is available
      if (!process.env.OPENAI_API_KEY) {
        logger.warn('OpenAI API key not configured, using fallback enhancement');
        return this.fallbackEnhancement(request);
      }

      const systemPrompt = this.buildSystemPrompt(request);
      const userPrompt = this.buildUserPrompt(request);

      const completion = await openai.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: this.maxTokens,
        temperature: 0.7,
        response_format: { type: 'json_object' },
      });

      const responseText = completion.choices[0]?.message?.content || '{}';
      const parsed = JSON.parse(responseText);

      const result: EnhancePromptResponse = {
        originalPrompt: request.prompt,
        enhancedPrompt: parsed.enhancedPrompt || request.prompt,
        addedKeywords: parsed.addedKeywords || [],
        reasoning: parsed.reasoning || 'AI enhanced the prompt for better results',
        suggestions: parsed.suggestions || [],
      };

      logger.info('Prompt enhanced successfully', { 
        originalLength: request.prompt.length,
        enhancedLength: result.enhancedPrompt.length,
      });

      return result;
    } catch (error) {
      logger.error('Failed to enhance prompt with AI:', error);
      
      // Fallback to rule-based enhancement
      return this.fallbackEnhancement(request);
    }
  }

  /**
   * Build system prompt for AI
   */
  private buildSystemPrompt(request: EnhancePromptRequest): string {
    let prompt = `You are an expert prompt engineer specializing in AI image generation prompts.

Your task is to enhance user prompts to get better results from AI image generators like Stable Diffusion, Midjourney, and DALL-E.

Key principles:
1. Be specific and descriptive
2. Include artistic style, lighting, composition details
3. Add relevant keywords for better quality
4. Maintain the user's original intent
5. Don't add irrelevant or excessive details`;

    if (request.style) {
      prompt += `\n6. The desired style is: ${request.style}`;
    }

    if (request.mood) {
      prompt += `\n7. The desired mood is: ${request.mood}`;
    }

    if (request.aspectRatio) {
      prompt += `\n8. The aspect ratio is: ${request.aspectRatio}`;
    }

    prompt += `

Return your response as a JSON object with the following structure:
{
  "enhancedPrompt": "the enhanced version of the prompt",
  "addedKeywords": ["list", "of", "keywords", "you", "added"],
  "reasoning": "brief explanation of your enhancements",
  "suggestions": ["optional additional suggestions"]
}`;

    return prompt;
  }

  /**
   * Build user prompt
   */
  private buildUserPrompt(request: EnhancePromptRequest): string {
    return `Original prompt: "${request.prompt}"

Please enhance this prompt for better AI image generation results.`;
  }

  /**
   * Fallback enhancement (rule-based)
   */
  private fallbackEnhancement(request: EnhancePromptRequest): EnhancePromptResponse {
    let enhanced = request.prompt;
    const addedKeywords: string[] = [];

    // Add quality keywords if not present
    const qualityKeywords = ['highly detailed', 'professional', '8k', 'high quality'];
    const hasQuality = qualityKeywords.some(kw => 
      enhanced.toLowerCase().includes(kw.toLowerCase())
    );

    if (!hasQuality) {
      enhanced += ', highly detailed, professional quality';
      addedKeywords.push('highly detailed', 'professional quality');
    }

    // Add style keywords
    if (request.style && !enhanced.toLowerCase().includes(request.style.toLowerCase())) {
      enhanced += `, ${request.style} style`;
      addedKeywords.push(`${request.style} style`);
    }

    // Add mood keywords
    if (request.mood && !enhanced.toLowerCase().includes(request.mood.toLowerCase())) {
      enhanced += `, ${request.mood} mood`;
      addedKeywords.push(`${request.mood} mood`);
    }

    // Add lighting if not present
    const lightingKeywords = ['lighting', 'light', 'illumination', 'bright', 'dark'];
    const hasLighting = lightingKeywords.some(kw => 
      enhanced.toLowerCase().includes(kw)
    );

    if (!hasLighting) {
      enhanced += ', dramatic lighting';
      addedKeywords.push('dramatic lighting');
    }

    return {
      originalPrompt: request.prompt,
      enhancedPrompt: enhanced,
      addedKeywords,
      reasoning: 'Enhanced with quality, style, and lighting keywords using rule-based system',
      suggestions: [
        'Consider adding specific camera angle or composition',
        'Add color palette preferences',
        'Specify the artistic medium (digital art, oil painting, etc.)',
      ],
    };
  }

  /**
   * Analyze prompt quality
   */
  async analyzePrompt(prompt: string): Promise<{
    score: number;
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
  }> {
    const strengths: string[] = [];
    const weaknesses: string[] = [];
    const suggestions: string[] = [];
    let score = 50; // Base score

    // Check length
    if (prompt.length < 10) {
      weaknesses.push('Prompt is too short');
      suggestions.push('Add more descriptive details');
      score -= 20;
    } else if (prompt.length > 30) {
      strengths.push('Good prompt length');
      score += 10;
    }

    // Check for quality keywords
    const qualityKeywords = ['detailed', 'quality', '8k', '4k', 'professional', 'masterpiece'];
    if (qualityKeywords.some(kw => prompt.toLowerCase().includes(kw))) {
      strengths.push('Includes quality keywords');
      score += 15;
    } else {
      weaknesses.push('Missing quality descriptors');
      suggestions.push('Add quality keywords like "highly detailed" or "professional"');
    }

    // Check for style
    const styleKeywords = ['style', 'art', 'realistic', 'anime', 'painting', 'digital'];
    if (styleKeywords.some(kw => prompt.toLowerCase().includes(kw))) {
      strengths.push('Includes style information');
      score += 15;
    } else {
      weaknesses.push('No specific style mentioned');
      suggestions.push('Specify an artistic style');
    }

    // Check for lighting
    const lightingKeywords = ['lighting', 'light', 'illumination', 'bright', 'dark', 'shadow'];
    if (lightingKeywords.some(kw => prompt.toLowerCase().includes(kw))) {
      strengths.push('Includes lighting details');
      score += 10;
    } else {
      suggestions.push('Add lighting information');
    }

    // Ensure score is between 0-100
    score = Math.max(0, Math.min(100, score));

    return {
      score,
      strengths,
      weaknesses,
      suggestions,
    };
  }
}

export const promptEnhancerService = new PromptEnhancerService();
export default promptEnhancerService;
