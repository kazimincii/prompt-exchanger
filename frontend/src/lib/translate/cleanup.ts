/**
 * Text Cleanup Pipeline
 * 
 * Provides deterministic text cleanup and sanitization functions.
 * All operations are performed in a fixed order for consistent results.
 */

/**
 * Sanitizes input text by removing potentially dangerous content.
 * Removes HTML tags and JavaScript code.
 * 
 * @param text - The text to sanitize
 * @returns Sanitized text
 */
export function sanitizeInput(text: string): string {
  if (!text) return '';
  
  let result = text;
  
  // Remove HTML tags
  result = result.replace(/<[^>]*>/g, '');
  
  // Remove script content (including inline)
  result = result.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  
  // Remove event handlers (onclick, onerror, etc.)
  result = result.replace(/\bon\w+\s*=\s*["'][^"']*["']/gi, '');
  
  // Remove javascript: URLs
  result = result.replace(/javascript:/gi, '');
  
  // Remove data: URLs (potential XSS vector)
  result = result.replace(/data:/gi, '');
  
  // Remove HTML entities that could be used for obfuscation
  result = result.replace(/&#x?[0-9a-f]+;?/gi, '');
  
  return result;
}

/**
 * Normalizes Unicode text to NFC form.
 * Ensures consistent character representation.
 * 
 * @param text - The text to normalize
 * @returns NFC-normalized text
 */
export function normalizeUnicode(text: string): string {
  if (!text) return '';
  return text.normalize('NFC');
}

/**
 * Cleans up text formatting with deterministic rules.
 * Applied in a fixed order:
 * 1. Normalize Unicode to NFC
 * 2. Trim whitespace
 * 3. Collapse multiple spaces to single space
 * 4. Fix comma spacing
 * 5. Remove leading/trailing commas
 * 6. Capitalize first letter
 * 
 * @param text - The text to clean up
 * @returns Cleaned text
 */
export function cleanupText(text: string): string {
  if (!text) return '';
  
  let result = text;
  
  // Step 1: Normalize Unicode
  result = normalizeUnicode(result);
  
  // Step 2: Trim whitespace
  result = result.trim();
  
  // Step 3: Collapse multiple spaces to single space
  result = result.replace(/\s+/g, ' ');
  
  // Step 4: Fix comma spacing (ensure space after comma, no space before)
  result = result.replace(/\s*,\s*/g, ', ');
  
  // Step 5: Collapse multiple commas to single comma
  result = result.replace(/,+/g, ',');
  
  // Step 6: Remove leading commas
  result = result.replace(/^[\s,]+/, '');
  
  // Step 7: Remove trailing commas
  result = result.replace(/[\s,]+$/, '');
  
  // Step 8: Capitalize first letter (preserve rest of case)
  if (result.length > 0) {
    result = result.charAt(0).toUpperCase() + result.slice(1);
  }
  
  return result;
}

/**
 * Full cleanup pipeline combining sanitization and formatting.
 * 
 * @param text - The text to process
 * @returns Fully cleaned and sanitized text
 */
export function fullCleanup(text: string): string {
  if (!text) return '';
  
  let result = text;
  
  // First sanitize
  result = sanitizeInput(result);
  
  // Then clean up formatting
  result = cleanupText(result);
  
  return result;
}

/**
 * Validates text length against maximum allowed.
 * 
 * @param text - The text to validate
 * @param maxLength - Maximum allowed length (default: 8000)
 * @returns Object with valid flag and error message if invalid
 */
export function validateLength(
  text: string,
  maxLength: number = 8000
): { valid: boolean; error?: string } {
  if (!text) {
    return { valid: false, error: 'Text is required' };
  }
  
  if (text.length > maxLength) {
    return {
      valid: false,
      error: `Text exceeds maximum length of ${maxLength} characters (current: ${text.length})`,
    };
  }
  
  return { valid: true };
}

/**
 * Removes duplicate words while preserving order.
 * Useful for cleaning up enhancement terms.
 * 
 * @param text - The text to deduplicate
 * @returns Text with duplicate words removed
 */
export function removeDuplicateWords(text: string): string {
  if (!text) return '';
  
  const words = text.split(/\s+/);
  const seen = new Set<string>();
  const unique: string[] = [];
  
  for (const word of words) {
    const lowerWord = word.toLowerCase();
    if (!seen.has(lowerWord)) {
      seen.add(lowerWord);
      unique.push(word);
    }
  }
  
  return unique.join(' ');
}

/**
 * Removes duplicate comma-separated terms while preserving order.
 * 
 * @param text - The text with comma-separated terms
 * @returns Text with duplicate terms removed
 */
export function removeDuplicateTerms(text: string): string {
  if (!text) return '';
  
  const terms = text.split(',').map(t => t.trim()).filter(t => t.length > 0);
  const seen = new Set<string>();
  const unique: string[] = [];
  
  for (const term of terms) {
    const lowerTerm = term.toLowerCase();
    if (!seen.has(lowerTerm)) {
      seen.add(lowerTerm);
      unique.push(term);
    }
  }
  
  return unique.join(', ');
}
