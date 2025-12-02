/**
 * Image Analysis Module
 * 
 * Provides deterministic, resilient image analysis with provider fallback chain.
 * 
 * @module image-analysis
 * 
 * @example
 * // Basic usage
 * import { analyzeImage } from '@/lib/image-analysis';
 * 
 * const result = await analyzeImage('https://example.com/image.jpg');
 * if (result.success) {
 *   console.log(result.data.prompt);
 *   console.log(result.metadata.method); // 'backend' | 'openai' | 'mock'
 * }
 * 
 * @example
 * // With options
 * const result = await analyzeImage('https://example.com/image.jpg', {
 *   seed: 42,        // Custom seed for deterministic output
 *   noCache: true,   // Bypass cache
 *   allowData: true  // Allow data: URIs
 * });
 * 
 * @example
 * // With cancellation
 * const controller = new AbortController();
 * const result = await analyzeImage('https://example.com/image.jpg', {
 *   signal: controller.signal
 * });
 * // To cancel: controller.abort();
 */

// Main service
export {
  analyzeImage,
  clearAnalysisCache,
  getCacheStats,
  DEFAULT_HASH_SEED
} from './service';

export type { AnalyzeImageOptions } from './service';

// Validation
export {
  validateImageInput,
  isValidUrl,
  isDataUri,
  getUrlProtocol
} from './validator';

// Hash utilities
export {
  fnv1aHash,
  stableSelect,
  normalizeUrl,
  generateCacheKey
} from './hash';


// Encoding utilities
export {
  escapeRegExp,
  preserveTurkishChars,
  containsTurkishChars,
  cleanupPrompt,
  normalizeWhitespace,
  removeDuplicateTerms
} from './encoding';

// Category detection
export {
  detectCategory,
  getMatchingCategories,
  hasCategory,
  CATEGORIES
} from './category';

// Color utilities
export {
  getColorLabel,
  getColorLabels,
  getDominantColorCategory,
  formatPalette
} from './colors';

// Cache
export { LRUCache, createAnalysisCacheKey, getAnalysisCache } from './cache';

// Toast helpers
export { getErrorToast, getSuccessToast, getMockFallbackToast } from './toast-helpers';
export type { ToastConfig } from './toast-helpers';

// Types
export type {
  AnalysisProvider,
  AnalysisOptions,
  AnalysisResult,
  ProviderState,
  AnalysisMethod,
  AnalysisMetadata,
  AnalyzedImage,
  AnalysisResponse,
  ValidationResult,
  ValidationInput,
  CacheEntry,
  ImageCategory
} from './types';
