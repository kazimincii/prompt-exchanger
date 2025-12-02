/**
 * ===================================
 * ENHANCED AI ASSISTANT SERVICE
 * ===================================
 * Features:
 * - Multi-turn context (8-10 messages)
 * - Provider-aware suggestions (Midjourney/Flux/Gemini/Kling)
 * - Security filters (PII/copyright)
 * - Language detection (TR/EN)
 * - Multiple modes (optimize, negative, style, camera/lens)
 * - Quick actions (rewrite, shorten, elaborate, translate)
 * - Token limit management
 */

import OpenAI from 'openai';
import { logger } from '../../utils/logger';
import { SessionStoreService } from '../sessionStore.service';
import { AIGuardrailsService } from '../aiGuardrails.service';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const sessionStore = new SessionStoreService();
const guardrails = new AIGuardrailsService();

// ============================================
// TYPES
// ============================================

export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
  timestamp?: Date;
}

export interface PromptContext {
  provider?: 'flux' | 'midjourney' | 'gemini' | 'kling';
  aspectRatio?: string;
  style?: string;
  quality?: string;
  previousPrompts?: string[];
}

export type AssistantMode =
  | 'optimize'
  | 'negative'
  | 'style'
  | 'camera'
  | 'lens'
  | 'rewrite'
  | 'shorten'
  | 'elaborate'
  | 'translate';

export interface SuggestionRequest {
  message: string;
  sessionId: string;
  userId: string;
  mode?: AssistantMode;
  context?: PromptContext;
  language?: 'tr' | 'en' | 'auto';
}

export interface SuggestionResponse {
  suggestion: string;
  mode: AssistantMode;
  appliedToConfig?: Record<string, any>;
  reasoning?: string;
  alternatives?: string[];
  detectedLanguage?: 'tr' | 'en';
  tokenUsage?: {
    prompt: number;
    completion: number;
    total: number;
  };
}

// ============================================
// PROVIDER-SPECIFIC SYSTEM PROMPTS
// ============================================

const PROVIDER_PROMPTS = {
  flux: `You are an expert in FLUX AI image generation. FLUX excels at photorealism, detailed scenes, and precise text rendering.
Best practices:
- Use detailed, descriptive language
- Specify lighting, composition, and camera angles
- Include technical photography terms (aperture, focal length, etc.)
- Be specific about materials and textures`,

  midjourney: `You are an expert in Midjourney prompting. Midjourney excels at artistic, stylized images.
Best practices:
- Use --ar for aspect ratio (e.g., --ar 16:9)
- Use --s for stylization (0-1000)
- Use --q for quality (0.25, 0.5, 1, 2)
- Use style references with --sref
- Keep prompts concise but descriptive
- Use artistic terms and styles`,

  gemini: `You are an expert in Google Gemini/Imagen prompting. Gemini is versatile and handles complex scenes well.
Best practices:
- Natural language descriptions work well
- Specify aspect ratios clearly
- Include negative prompts to avoid unwanted elements
- Use descriptive adjectives and atmospheric terms`,

  kling: `You are an expert in Kling AI video generation. Kling specializes in video and motion.
Best practices:
- Describe movement and action
- Specify camera motion (pan, zoom, tracking)
- Include temporal elements (duration, transitions)
- Describe scene evolution over time`,
};

// ============================================
// MODE-SPECIFIC PROMPTS
// ============================================

const MODE_PROMPTS = {
  optimize: `Optimize the given prompt for better AI image generation. Make it more detailed, specific, and effective while keeping the core idea.`,

  negative: `Generate a comprehensive negative prompt to exclude unwanted elements. Include quality issues, artifacts, anatomy problems, and style conflicts.`,

  style: `Suggest artistic styles, aesthetics, and visual treatments that would enhance this prompt. Consider art movements, photography styles, and rendering techniques.`,

  camera: `Suggest camera settings, angles, and framing that would improve this image. Include focal length, aperture, perspective, and composition techniques.`,

  lens: `Recommend specific lens characteristics and optical effects that would enhance this shot. Include focal length, depth of field, bokeh, and distortion effects.`,

  rewrite: `Completely rewrite this prompt while maintaining the core concept. Make it fresh and creative.`,

  shorten: `Condense this prompt to its essential elements while keeping it effective. Remove redundancy.`,

  elaborate: `Expand this prompt with rich details, atmospheric descriptions, and technical specifications.`,

  translate: `Translate this prompt to the target language while maintaining prompting best practices.`,
};

// ============================================
// AI ASSISTANT SERVICE
// ============================================

export class EnhancedAIAssistant {
  private readonly MAX_CONTEXT_MESSAGES = 10;
  // MAX_TOKENS reserved for future token counting implementation

  /**
   * Detect language of input text
   */
  private async detectLanguage(text: string): Promise<'tr' | 'en'> {
    // Simple heuristic: check for Turkish-specific characters
    const turkishChars = /[ğüşöçİ]/i;

    if (turkishChars.test(text)) {
      return 'tr';
    }

    // Common Turkish words
    const turkishWords = ['bir', 've', 'için', 'ile', 'bu', 'çok', 'göz', 'şey'];
    const lowerText = text.toLowerCase();
    const hasTurkishWords = turkishWords.some(word => lowerText.includes(word));

    return hasTurkishWords ? 'tr' : 'en';
  }

  /**
   * Build system prompt based on provider and mode
   */
  private buildSystemPrompt(provider: string, mode: AssistantMode, language: 'tr' | 'en'): string {
    const providerPrompt = PROVIDER_PROMPTS[provider as keyof typeof PROVIDER_PROMPTS] || PROVIDER_PROMPTS.flux;
    const modePrompt = MODE_PROMPTS[mode];

    const languageInstruction = language === 'tr'
      ? '\n\nRespond in Turkish (TR). Use Turkish terminology and phrasing.'
      : '\n\nRespond in English (EN).';

    return `${providerPrompt}\n\n${modePrompt}${languageInstruction}`;
  }

  /**
   * Trim conversation to fit token limit
   */
  private async trimConversation(messages: Message[]): Promise<Message[]> {
    // Keep system message + last N messages
    const systemMessages = messages.filter(m => m.role === 'system');
    const conversationMessages = messages.filter(m => m.role !== 'system');

    // Keep only last MAX_CONTEXT_MESSAGES
    const recentMessages = conversationMessages.slice(-this.MAX_CONTEXT_MESSAGES);

    return [...systemMessages, ...recentMessages];
  }

  /**
   * Check for security issues
   */
  private async checkSecurity(text: string): Promise<{ safe: boolean; reason?: string }> {
    // Check for PII
    const piiCheck = await guardrails.checkForPII(text);
    if (piiCheck.hasPII) {
      return { safe: false, reason: 'Contains personal information (PII)' };
    }

    // Check for toxicity
    const toxicityCheck = await guardrails.checkToxicity(text);
    if (toxicityCheck.toxic) {
      return { safe: false, reason: 'Contains inappropriate content' };
    }

    // Check for copyright/trademark mentions
    const copyrightKeywords = ['©', '®', '™', 'copyrighted', 'trademark'];
    if (copyrightKeywords.some(kw => text.toLowerCase().includes(kw))) {
      logger.warn('Possible copyright content detected');
      // Don't block, just log warning
    }

    return { safe: true };
  }

  /**
   * Get prompt suggestions with multi-turn context
   */
  async getSuggestion(request: SuggestionRequest): Promise<SuggestionResponse> {
    const {
      message,
      sessionId,
      userId,
      mode = 'optimize',
      context = {},
      language = 'auto',
    } = request;

    // Security check
    const securityCheck = await this.checkSecurity(message);
    if (!securityCheck.safe) {
      throw new Error(`Security filter: ${securityCheck.reason}`);
    }

    // Detect language if auto
    const detectedLanguage = language === 'auto'
      ? await this.detectLanguage(message)
      : language;

    // Build system prompt
    const provider = context.provider || 'flux';
    const systemPrompt = this.buildSystemPrompt(provider, mode, detectedLanguage);

    // Get conversation history
    const history = await sessionStore.getConversationHistory(sessionId, userId);

    // Build messages array
    let messages: Message[] = [
      { role: 'system', content: systemPrompt },
      ...history,
      { role: 'user', content: message },
    ];

    // Trim to fit token limit
    messages = await this.trimConversation(messages);

    // Add context snapshot if available
    if (context.aspectRatio || context.style || context.quality) {
      const contextInfo = `Context: ${JSON.stringify({
        aspectRatio: context.aspectRatio,
        style: context.style,
        quality: context.quality,
      })}`;

      messages.splice(1, 0, {
        role: 'system',
        content: contextInfo,
      });
    }

    try {
      // Call OpenAI
      const completion = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: messages.map(m => ({ role: m.role, content: m.content })),
        temperature: mode === 'rewrite' ? 0.8 : 0.7,
        max_tokens: 800,
      });

      const suggestion = completion.choices[0].message.content || '';
      const tokenUsage = {
        prompt: completion.usage?.prompt_tokens || 0,
        completion: completion.usage?.completion_tokens || 0,
        total: completion.usage?.total_tokens || 0,
      };

      // Store conversation
      await sessionStore.addMessage(sessionId, userId, {
        role: 'user',
        content: message,
      });
      await sessionStore.addMessage(sessionId, userId, {
        role: 'assistant',
        content: suggestion,
      });

      // Generate alternatives for certain modes
      let alternatives: string[] | undefined;
      if (mode === 'style' || mode === 'camera') {
        alternatives = await this.generateAlternatives(message, mode, provider, detectedLanguage);
      }

      // Build response
      const response: SuggestionResponse = {
        suggestion,
        mode,
        detectedLanguage,
        tokenUsage,
        alternatives,
      };

      // For optimize mode, try to extract config suggestions
      if (mode === 'optimize' && context.provider) {
        response.appliedToConfig = this.extractConfigFromSuggestion(suggestion, context.provider);
      }

      return response;
    } catch (error) {
      logger.error('AI Assistant error:', error);
      throw new Error('Failed to generate suggestion');
    }
  }

  /**
   * Generate alternative suggestions
   */
  private async generateAlternatives(
    prompt: string,
    mode: AssistantMode,
    _provider: string,
    _language: 'tr' | 'en'
  ): Promise<string[]> {
    try {
      const systemPrompt = `Generate 3 alternative ${mode} suggestions for this prompt. Return only the suggestions, one per line.`;

      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
        temperature: 0.8,
        max_tokens: 300,
      });

      const result = completion.choices[0].message.content || '';
      return result.split('\n').filter(line => line.trim().length > 0).slice(0, 3);
    } catch (error) {
      logger.error('Failed to generate alternatives:', error);
      return [];
    }
  }

  /**
   * Extract config parameters from AI suggestion
   */
  private extractConfigFromSuggestion(suggestion: string, provider: string): Record<string, any> {
    const config: Record<string, any> = {};

    if (provider === 'midjourney') {
      // Extract Midjourney parameters
      const arMatch = suggestion.match(/--ar\s+(\d+):(\d+)/);
      if (arMatch) {
        config.aspectRatio = `${arMatch[1]}:${arMatch[2]}`;
      }

      const sMatch = suggestion.match(/--s\s+(\d+)/);
      if (sMatch) {
        config.stylization = parseInt(sMatch[1]);
      }

      const qMatch = suggestion.match(/--q\s+([\d.]+)/);
      if (qMatch) {
        config.quality = parseFloat(qMatch[1]);
      }
    }

    // Extract common parameters
    const dimensionMatch = suggestion.match(/(\d{3,4})\s*[x×]\s*(\d{3,4})/);
    if (dimensionMatch) {
      config.width = parseInt(dimensionMatch[1]);
      config.height = parseInt(dimensionMatch[2]);
    }

    return config;
  }

  /**
   * Quick action: Translate prompt
   */
  async translatePrompt(prompt: string, targetLang: 'tr' | 'en'): Promise<string> {
    const sourceLang = await this.detectLanguage(prompt);

    if (sourceLang === targetLang) {
      return prompt; // Already in target language
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `Translate the following AI image generation prompt from ${sourceLang === 'tr' ? 'Turkish' : 'English'} to ${targetLang === 'tr' ? 'Turkish' : 'English'}. Maintain technical terms and prompt structure.`,
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3,
      max_tokens: 500,
    });

    return completion.choices[0].message.content || prompt;
  }

  /**
   * Clear conversation history
   */
  async clearHistory(sessionId: string, _userId: string): Promise<void> {
    await sessionStore.clearConversation(sessionId);
  }
}

// Export singleton
export const aiAssistant = new EnhancedAIAssistant();
