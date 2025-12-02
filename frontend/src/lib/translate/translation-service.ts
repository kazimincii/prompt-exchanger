/**
 * Translation Service
 * 
 * Provides translation with fallback chain:
 * MyMemory → Lingva → LibreTranslate → terminology-only
 */

import {
  TranslationProvider,
  TranslationResult,
  TranslationMethod,
  PROVIDER_CONFIGS,
} from './providers/types';
import { myMemoryProvider } from './providers/mymemory';
import { lingvaProvider } from './providers/lingva';
import { libreTranslateProvider } from './providers/libretranslate';
import { applyDictionary } from './dictionary-matcher';
import { isTurkish } from './turkish';

// Provider chain in order of preference
const PROVIDERS: TranslationProvider[] = [
  myMemoryProvider,
  lingvaProvider,
  libreTranslateProvider,
];

/**
 * Delays execution for exponential backoff
 */
async function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Attempts translation with a single provider, with retry
 */
async function tryProvider(
  provider: TranslationProvider,
  text: string,
  from: string,
  to: string,
  maxRetries: number
): Promise<{ success: boolean; translatedText?: string }> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    if (attempt > 0) {
      // Exponential backoff: 100ms, 200ms, 400ms...
      await delay(100 * Math.pow(2, attempt - 1));
    }
    
    const result = await provider.translate(text, from, to);
    
    if (result.success && result.translatedText) {
      return { success: true, translatedText: result.translatedText };
    }
  }
  
  return { success: false };
}

/**
 * Translates text using the fallback chain
 */
export async function translateText(
  text: string,
  from: string = 'tr',
  to: string = 'en'
): Promise<TranslationResult> {
  const startTime = Date.now();
  const fallbackChain: string[] = [];
  
  // Check if translation is needed
  if (!isTurkish(text)) {
    return {
      translatedText: text,
      wasTranslated: false,
      translationMethod: 'none',
      fallbackChain: [],
      durationMs: Date.now() - startTime,
    };
  }
  
  // Try each provider in order
  for (const provider of PROVIDERS) {
    const config = PROVIDER_CONFIGS.find(c => c.name === provider.name);
    if (!config?.enabled) continue;
    
    fallbackChain.push(provider.name);
    
    const result = await tryProvider(
      provider,
      text,
      from,
      to,
      config.maxRetries
    );
    
    if (result.success && result.translatedText) {
      return {
        translatedText: result.translatedText,
        wasTranslated: true,
        translationMethod: provider.name as TranslationMethod,
        fallbackChain,
        durationMs: Date.now() - startTime,
      };
    }
  }
  
  // All providers failed, use terminology-only fallback
  fallbackChain.push('terminology');
  const terminologyResult = applyDictionary(text);
  
  return {
    translatedText: terminologyResult.result,
    wasTranslated: terminologyResult.hitCount > 0,
    translationMethod: 'terminology',
    fallbackChain,
    durationMs: Date.now() - startTime,
  };
}

/**
 * Translates text with terminology enhancement
 * First applies dictionary, then uses external provider if needed
 */
export async function translateWithTerminology(
  text: string,
  from: string = 'tr',
  to: string = 'en'
): Promise<TranslationResult & { glossaryHits: string[] }> {
  const startTime = Date.now();
  
  // First apply dictionary for known terms
  const dictionaryResult = applyDictionary(text);
  
  // If all text was translated by dictionary, return early
  if (!isTurkish(dictionaryResult.result)) {
    return {
      translatedText: dictionaryResult.result,
      wasTranslated: dictionaryResult.hitCount > 0,
      translationMethod: 'terminology',
      fallbackChain: ['terminology'],
      durationMs: Date.now() - startTime,
      glossaryHits: dictionaryResult.hits,
    };
  }
  
  // Still has Turkish content, use external provider
  const translationResult = await translateText(dictionaryResult.result, from, to);
  
  return {
    ...translationResult,
    glossaryHits: dictionaryResult.hits,
  };
}

/**
 * Quick terminology-only translation (no external API calls)
 */
export function translateTerminologyOnly(text: string): TranslationResult & { glossaryHits: string[] } {
  const startTime = Date.now();
  const dictionaryResult = applyDictionary(text);
  
  return {
    translatedText: dictionaryResult.result,
    wasTranslated: dictionaryResult.hitCount > 0,
    translationMethod: 'terminology',
    fallbackChain: ['terminology'],
    durationMs: Date.now() - startTime,
    glossaryHits: dictionaryResult.hits,
  };
}
