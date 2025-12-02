/**
 * MyMemory Translation Provider
 * 
 * Free tier: 1000 chars/day
 * Timeout: 3 seconds
 */

import {
  TranslationProvider,
  TranslationProviderResult,
  PROVIDER_CONFIGS,
  createTimeoutController,
  clearTimeoutController,
} from './types';

const config = PROVIDER_CONFIGS.find(c => c.name === 'mymemory')!;

export const myMemoryProvider: TranslationProvider = {
  name: 'mymemory',
  
  async translate(
    text: string,
    from: string,
    to: string,
    signal?: AbortSignal
  ): Promise<TranslationProviderResult> {
    const { controller, timeoutId } = createTimeoutController(config.timeout);
    
    try {
      const params = new URLSearchParams({
        q: text,
        langpair: `${from}|${to}`,
      });
      
      const response = await fetch(
        `${config.baseUrl}/get?${params.toString()}`,
        {
          method: 'GET',
          headers: {
            'User-Agent': 'PromptBuilder/1.0',
          },
          signal: signal || controller.signal,
        }
      );
      
      clearTimeoutController(timeoutId);
      
      if (!response.ok) {
        return {
          success: false,
          error: `MyMemory API error: ${response.status}`,
        };
      }
      
      const data = await response.json();
      
      if (data.responseStatus !== 200) {
        return {
          success: false,
          error: data.responseDetails || 'MyMemory translation failed',
        };
      }
      
      const translatedText = data.responseData?.translatedText;
      
      if (!translatedText) {
        return {
          success: false,
          error: 'No translation returned',
        };
      }
      
      return {
        success: true,
        translatedText,
      };
    } catch (error) {
      clearTimeoutController(timeoutId);
      
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          return {
            success: false,
            error: 'MyMemory request timed out',
          };
        }
        return {
          success: false,
          error: `MyMemory error: ${error.message}`,
        };
      }
      
      return {
        success: false,
        error: 'Unknown MyMemory error',
      };
    }
  },
};
