// backend/src/services/ai/ai.service.ts
import OpenAI from 'openai';
import { logger } from '../../utils/logger';

const MOCK_SUGGESTIONS = {
  add: [
    'cinematic lighting',
    'hyperrealistic',
    '8k resolution',
    'dramatic angle',
    'volumetric lighting',
  ],
  remove: [],
  change: [{ from: 'a photo of', to: 'a cinematic portrait of' }],
};

const openaiApiKey = process.env.OPENAI_API_KEY;
const openai = openaiApiKey ? new OpenAI({ apiKey: openaiApiKey }) : null;

export class AIService {
  /**
   * Generates prompt suggestions based on the current prompt and context.
   * @param prompt - The current prompt text.
   * @param context - Additional context about the prompt configuration.
   * @returns An object with suggestions to add, remove, or change parts of the prompt.
   */
  public static async getSuggestions(prompt: string, context: any): Promise<any> {
    logger.info('Generating suggestions for:', { prompt, context });

    // Prefer real OpenAI call when API key is present
    if (openai) {
      try {
        const response = await openai.chat.completions.create({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content:
                'You are an expert prompt engineer. Return JSON with keys: add[], remove[], change[{from,to}]. Keep it concise and avoid existing terms.',
            },
            {
              role: 'user',
              content: `Prompt: "${prompt}"\nContext: ${JSON.stringify(context || {})}`,
            },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.4,
          max_tokens: 200,
        });

        const content = response.choices?.[0]?.message?.content;
        if (content) {
          return JSON.parse(content);
        }
      } catch (error) {
        logger.error('[AIService] OpenAI suggestion fallback:', error);
      }
    }

    // Fallback to mock data
    await new Promise((resolve) => setTimeout(resolve, 500)); // Simulate network delay

    const suggestions = {
      add: [...MOCK_SUGGESTIONS.add, `shot on ${context?.camera?.lensMm || '50'}mm lens`],
      remove: MOCK_SUGGESTIONS.remove,
      change: MOCK_SUGGESTIONS.change,
    };

    return suggestions;
  }
}
