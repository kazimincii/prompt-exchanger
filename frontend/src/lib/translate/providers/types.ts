/**
 * Translation Provider Types
 * 
 * Defines interfaces for translation providers and their configuration.
 */

/**
 * Result from a translation provider
 */
export interface TranslationProviderResult {
  success: boolean;
  translatedText?: string;
  error?: string;
}

/**
 * Interface for translation providers
 */
export interface TranslationProvider {
  name: string;
  translate(text: string, from: string, to: string, signal?: AbortSignal): Promise<TranslationProviderResult>;
}

/**
 * Configuration for a translation provider
 */
export interface ProviderConfig {
  name: string;
  baseUrl: string;
  timeout: number;
  maxRetries: number;
  enabled: boolean;
}

/**
 * Default provider configurations
 */
export const PROVIDER_CONFIGS: ProviderConfig[] = [
  {
    name: 'mymemory',
    baseUrl: 'https://api.mymemory.translated.net',
    timeout: 3000,
    maxRetries: 1,
    enabled: true,
  },
  {
    name: 'lingva',
    baseUrl: 'https://lingva.ml/api/v1',
    timeout: 3000,
    maxRetries: 1,
    enabled: true,
  },
  {
    name: 'libretranslate',
    baseUrl: 'https://libretranslate.com',
    timeout: 4000,
    maxRetries: 1,
    enabled: true,
  },
];

/**
 * Translation method types
 */
export type TranslationMethod = 
  | 'mymemory' 
  | 'lingva' 
  | 'libretranslate' 
  | 'terminology' 
  | 'none';

/**
 * Result from the translation service
 */
export interface TranslationResult {
  translatedText: string;
  wasTranslated: boolean;
  translationMethod: TranslationMethod;
  fallbackChain: string[];
  durationMs: number;
}

/**
 * Creates an AbortController with timeout
 */
export function createTimeoutController(timeoutMs: number): {
  controller: AbortController;
  timeoutId: ReturnType<typeof setTimeout>;
} {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  
  return { controller, timeoutId };
}

/**
 * Clears the timeout and returns the controller
 */
export function clearTimeoutController(
  timeoutId: ReturnType<typeof setTimeout>
): void {
  clearTimeout(timeoutId);
}
