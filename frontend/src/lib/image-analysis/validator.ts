/**
 * Input Validator for Image Analysis
 * 
 * Validates image URLs and analysis options before processing.
 * 
 * @module image-analysis/validator
 */

import { normalizeUrl } from './hash';

// Validation constants
const MAX_URL_LENGTH = 2048;
const ALLOWED_PROTOCOLS = ['http:', 'https:'];

/**
 * Validation result interface
 */
export interface ValidationResult {
  valid: boolean;
  error?: string;
  errorCode?: number;
  normalizedUrl?: string;
}

/**
 * Input options for validation
 */
export interface ValidationInput {
  url?: string;
  seed?: number;
  allowData?: boolean;
}

/**
 * Validates image analysis input.
 * 
 * @param input - The input to validate
 * @returns Validation result with normalized URL if valid
 * 
 * @example
 * validateImageInput({ url: "https://example.com/image.jpg" })
 * // { valid: true, normalizedUrl: "https://example.com/image.jpg" }
 */
export function validateImageInput(input: ValidationInput): ValidationResult {
  const { url, seed, allowData = false } = input;
  
  // Check for missing or empty URL
  if (!url || url.trim() === '') {
    return {
      valid: false,
      error: 'URL is required',
      errorCode: 400
    };
  }
  
  const trimmedUrl = url.trim();
  
  // Check URL length
  if (trimmedUrl.length > MAX_URL_LENGTH) {
    return {
      valid: false,
      error: `URL exceeds maximum length of ${MAX_URL_LENGTH} characters`,
      errorCode: 400
    };
  }

  // Check for data: URI
  if (trimmedUrl.startsWith('data:')) {
    if (!allowData) {
      return {
        valid: false,
        error: 'Data URIs are not allowed. Set allowData flag to enable.',
        errorCode: 400
      };
    }
    // Data URIs don't need further URL validation
    return {
      valid: true,
      normalizedUrl: trimmedUrl
    };
  }
  
  // Parse and validate URL
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(trimmedUrl);
  } catch {
    return {
      valid: false,
      error: 'Invalid URL format',
      errorCode: 400
    };
  }
  
  // Check protocol
  if (!ALLOWED_PROTOCOLS.includes(parsedUrl.protocol)) {
    return {
      valid: false,
      error: `Invalid protocol. Only ${ALLOWED_PROTOCOLS.join(', ')} are allowed`,
      errorCode: 400
    };
  }
  
  // Validate seed if provided
  if (seed !== undefined) {
    if (typeof seed !== 'number' || !Number.isFinite(seed)) {
      return {
        valid: false,
        error: 'Seed must be a finite number',
        errorCode: 400
      };
    }
  }
  
  // All validations passed
  return {
    valid: true,
    normalizedUrl: normalizeUrl(trimmedUrl)
  };
}

/**
 * Validates URL only (without seed validation).
 * 
 * @param url - The URL to validate
 * @returns True if URL is valid
 */
export function isValidUrl(url: string): boolean {
  const result = validateImageInput({ url });
  return result.valid;
}

/**
 * Checks if a URL is a data URI.
 * 
 * @param url - The URL to check
 * @returns True if URL is a data URI
 */
export function isDataUri(url: string): boolean {
  return url.trim().startsWith('data:');
}

/**
 * Extracts the protocol from a URL.
 * 
 * @param url - The URL to parse
 * @returns The protocol (e.g., "https:") or null if invalid
 */
export function getUrlProtocol(url: string): string | null {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol;
  } catch {
    return null;
  }
}
