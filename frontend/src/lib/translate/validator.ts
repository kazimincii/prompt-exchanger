/**
 * Input Validator Module
 * 
 * Provides comprehensive input validation for translation API.
 * Integrates sanitization, normalization, and validation rules.
 * 
 * _Requirements: 6.4, 7.1, 7.2, 7.4_
 */

import { sanitizeInput, normalizeUnicode, validateLength } from './cleanup';

/**
 * Valid translation modes
 */
export type TranslationMode = 'translate' | 'enhance' | 'translate_then_enhance';

/**
 * Validation result with processed text
 */
export interface ValidationResult {
  valid: boolean;
  error?: string;
  sanitizedText?: string;
  mode?: TranslationMode;
}

/**
 * Input request structure
 */
export interface TranslateInput {
  text: string;
  mode?: string;
  seed?: number;
}

/**
 * Maximum allowed text length
 */
export const MAX_TEXT_LENGTH = 8000;

/**
 * Valid modes for translation API
 */
export const VALID_MODES: TranslationMode[] = ['translate', 'enhance', 'translate_then_enhance'];

/**
 * Validates the translation mode.
 * 
 * @param mode - The mode to validate
 * @returns Validation result with parsed mode
 */
export function validateMode(mode: string | undefined): { valid: boolean; mode: TranslationMode; error?: string } {
  // Default to translate_then_enhance if not specified
  if (!mode) {
    return { valid: true, mode: 'translate_then_enhance' };
  }

  const normalizedMode = mode.toLowerCase().trim();
  
  if (VALID_MODES.includes(normalizedMode as TranslationMode)) {
    return { valid: true, mode: normalizedMode as TranslationMode };
  }

  return {
    valid: false,
    mode: 'translate_then_enhance',
    error: `Invalid mode: "${mode}". Valid modes are: ${VALID_MODES.join(', ')}`,
  };
}

/**
 * Validates seed value for deterministic enhancement.
 * 
 * @param seed - The seed value to validate
 * @returns Validation result with parsed seed
 */
export function validateSeed(seed: unknown): { valid: boolean; seed: number; error?: string } {
  // Default seed based on current timestamp if not provided
  if (seed === undefined || seed === null) {
    return { valid: true, seed: Date.now() };
  }

  const numSeed = typeof seed === 'number' ? seed : parseInt(String(seed), 10);
  
  if (isNaN(numSeed)) {
    return {
      valid: false,
      seed: Date.now(),
      error: 'Seed must be a valid number',
    };
  }

  return { valid: true, seed: numSeed };
}

/**
 * Full input validation pipeline.
 * Performs sanitization, normalization, and validation in order:
 * 1. Check if text exists
 * 2. Sanitize input (remove HTML/JS)
 * 3. Normalize Unicode (NFC)
 * 4. Validate length
 * 5. Validate mode
 * 
 * @param input - The input to validate
 * @returns Validation result with sanitized text and mode
 */
export function validateInput(input: TranslateInput): ValidationResult {
  // Step 1: Check if text exists
  if (!input.text || typeof input.text !== 'string') {
    return {
      valid: false,
      error: 'Text is required and must be a string',
    };
  }

  // Step 2: Sanitize input
  let processedText = sanitizeInput(input.text);

  // Step 3: Normalize Unicode
  processedText = normalizeUnicode(processedText);

  // Step 4: Trim whitespace
  processedText = processedText.trim();

  // Step 5: Check if text is empty after sanitization
  if (processedText.length === 0) {
    return {
      valid: false,
      error: 'Text is empty after sanitization',
    };
  }

  // Step 6: Validate length
  const lengthResult = validateLength(processedText, MAX_TEXT_LENGTH);
  if (!lengthResult.valid) {
    return {
      valid: false,
      error: lengthResult.error,
    };
  }

  // Step 7: Validate mode
  const modeResult = validateMode(input.mode);
  if (!modeResult.valid) {
    return {
      valid: false,
      error: modeResult.error,
    };
  }

  return {
    valid: true,
    sanitizedText: processedText,
    mode: modeResult.mode,
  };
}

/**
 * Creates a standardized error response object.
 * 
 * @param error - Error message
 * @param code - Error code
 * @returns Standardized error response
 */
export function createErrorResponse(error: string, code: string = 'VALIDATION_ERROR') {
  return {
    success: false,
    error,
    code,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Checks if text contains only whitespace.
 * 
 * @param text - Text to check
 * @returns True if text is only whitespace
 */
export function isWhitespaceOnly(text: string): boolean {
  return /^\s*$/.test(text);
}
