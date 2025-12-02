/**
 * Translation Module
 * 
 * Comprehensive translation and enhancement system for scene descriptions.
 * Provides Turkish-to-English translation with deterministic prompt enhancement.
 */

// Core utilities
export {
  escapeRegExp,
  fnv1aHash,
  stableSelect,
  stableSelectMultiple,
  createSeed,
} from './utils';

// Turkish text utilities
export {
  normalizeTurkish,
  isTurkish,
  turkishToAscii,
  turkishToLower,
  turkishToUpper,
  isTurkishChar,
  getTurkishChars,
  TURKISH_CHARS,
  TURKISH_CHAR_REGEX,
  TURKISH_STOP_WORDS,
} from './turkish';

// Cleanup pipeline
export {
  sanitizeInput,
  normalizeUnicode,
  cleanupText,
  fullCleanup,
  validateLength,
  removeDuplicateWords,
  removeDuplicateTerms,
} from './cleanup';

// Dictionary modules
export {
  getAllTerms,
  getSortedTerms,
  getEscapedTerms,
  getTermsMap,
  getDictionaryStats,
  CAMERA_TERMS,
  LIGHTING_TERMS,
  STYLE_TERMS,
  ATMOSPHERE_TERMS,
  QUALITY_TERMS,
  COLOR_TERMS,
  AUTOMOTIVE_TERMS,
  CAR_BRANDS,
  MOTORCYCLE_BRANDS,
  type CarBrandInfo,
} from './dictionaries';

// Dictionary matcher
export {
  applyDictionary,
  findDictionaryTerms,
  translateTerm,
  applyDictionaryStrict,
  applyDictionaryPreserveCase,
  type DictionaryMatchResult,
} from './dictionary-matcher';

// Detection
export {
  detectSceneType,
  detectBrand,
  detectColor,
  detectAll,
  type SceneType,
  type BrandDetectionResult,
  type DetectionMetadata,
} from './detection';

// Enhancement service
export {
  enhance,
  enhanceIfNeeded,
  getAvailableEnhancements,
  type EnhancementResult,
} from './enhancement-service';

// Translation service
export {
  translateText,
  translateWithTerminology,
  translateTerminologyOnly,
} from './translation-service';

// Provider types
export {
  type TranslationProvider,
  type TranslationProviderResult,
  type ProviderConfig,
  type TranslationMethod,
  type TranslationResult,
  PROVIDER_CONFIGS,
} from './providers/types';

// Validator
export {
  validateInput,
  validateMode,
  validateSeed,
  createErrorResponse,
  isWhitespaceOnly,
  MAX_TEXT_LENGTH,
  VALID_MODES,
  type TranslationMode,
  type ValidationResult,
  type TranslateInput,
} from './validator';
