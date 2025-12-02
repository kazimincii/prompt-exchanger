/**
 * Shared Types for Image Analysis
 * 
 * Re-exports all public types from the image analysis module.
 * 
 * @module image-analysis/types
 */

export type {
  AnalysisProvider,
  AnalysisOptions,
  AnalysisResult,
  ProviderState,
  AnalysisMethod,
  AnalysisMetadata,
  AnalyzedImage,
  AnalysisResponse,
  ProviderConfig,
  CircuitBreakerState
} from './providers/types';

export {
  PROVIDER_CONFIGS,
  CIRCUIT_BREAKER_CONFIG
} from './providers/types';

export type { ValidationResult, ValidationInput } from './validator';

export type { CacheEntry } from './cache';

export type { ImageCategory } from './category';
export { CATEGORIES } from './category';
