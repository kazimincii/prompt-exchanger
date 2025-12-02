/**
 * LibreTranslate Provider
 * 
 * Free and open source translation API
 * Timeout: 4 seconds
 */

import {
  TranslationProvider,
  TranslationProviderResult,
  PROVIDER_CONFIGS,
  createTimeoutController,
  clearTimeoutController,
} from './types';

const config = PROVIDER_CONFIGS.find(c => c.name === 'libretranslate')!;

// LibreTranslate mirrors
const LIBRE_MIRRORS = [
  'https://libretranslate.com',
  'https://translate.argosopentech.com',
  'https://translate.terraprint.co',
];

export const libreTranslateProvider: TranslationProvider = {
  name: 'libretranslate',
  
  async translate(
    text: string,
    from: string,
    to: string,
    signal?: AbortSignal
  ): Promise<TranslationProviderResult> {
    const { controller, timeoutId } = createTimeoutController(config.timeout);
    
    // Try each mirror
    for (const mirror of LIBRE_MIRRORS) {
      try {
        const response = await fetch(`${mirror}/translate`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'PromptBuilder/1.0',
          },
          body: JSON.stringify({
            q: text,
            source: from,
            target: to,
            format: 'text',
          }),
          signal: signal || controller.signal,
        });
        
        if (!response.ok) {
          continue; // Try next mirror
        }
        
        const data = await response.json();
        
        if (data.translatedText) {
          clearTimeoutController(timeoutId);
          return {
            success: true,
            translatedText: data.translatedText,
          };
        }
      } catch {
        // Try next mirror
        continue;
      }
    }
    
    clearTimeoutController(timeoutId);
    
    return {
      success: false,
      error: 'All LibreTranslate mirrors failed',
    };
  },
};
