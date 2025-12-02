/**
 * Lingva Translation Provider
 * 
 * Google Translate alternative, no API key needed
 * Timeout: 3 seconds
 */

import {
  TranslationProvider,
  TranslationProviderResult,
  PROVIDER_CONFIGS,
  createTimeoutController,
  clearTimeoutController,
} from './types';

const config = PROVIDER_CONFIGS.find(c => c.name === 'lingva')!;

// Lingva mirrors for fallback
const LINGVA_MIRRORS = [
  'https://lingva.ml',
  'https://lingva.lunar.icu',
  'https://translate.plausibility.cloud',
];

export const lingvaProvider: TranslationProvider = {
  name: 'lingva',
  
  async translate(
    text: string,
    from: string,
    to: string,
    signal?: AbortSignal
  ): Promise<TranslationProviderResult> {
    const { controller, timeoutId } = createTimeoutController(config.timeout);
    
    // Try each mirror
    for (const mirror of LINGVA_MIRRORS) {
      try {
        const encodedText = encodeURIComponent(text);
        const url = `${mirror}/api/v1/${from}/${to}/${encodedText}`;
        
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'User-Agent': 'PromptBuilder/1.0',
          },
          signal: signal || controller.signal,
        });
        
        if (!response.ok) {
          continue; // Try next mirror
        }
        
        const data = await response.json();
        
        if (data.translation) {
          clearTimeoutController(timeoutId);
          return {
            success: true,
            translatedText: data.translation,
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
      error: 'All Lingva mirrors failed',
    };
  },
};
