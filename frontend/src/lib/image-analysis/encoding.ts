/**
 * Encoding Utilities for Image Analysis
 * 
 * Provides functions for safe text handling, Turkish character preservation,
 * regex escaping, and prompt cleanup.
 * 
 * @module image-analysis/encoding
 */

// Turkish special characters for preservation check
const TURKISH_CHARS = 'çğıöşüÇĞİÖŞÜ';
const TURKISH_CHAR_SET = new Set(TURKISH_CHARS.split(''));

/**
 * Escapes special regex characters in a string.
 * Prevents regex injection when using dynamic patterns.
 * 
 * @param str - The string to escape
 * @returns String with all regex special characters escaped
 * 
 * @example
 * escapeRegExp("hello.world") // "hello\\.world"
 * escapeRegExp("[test]") // "\\[test\\]"
 */
export function escapeRegExp(str: string): string {
  // Escape all regex special characters: \ ^ $ . | ? * + ( ) [ ] { }
  return str.replace(/[\\^$.|?*+()[\]{}]/g, '\\$&');
}

/**
 * Preserves Turkish characters in text without mojibake.
 * Ensures UTF-8 encoding is maintained.
 * 
 * @param text - The text to process
 * @returns Text with Turkish characters preserved
 * 
 * @example
 * preserveTurkishChars("Türkçe çok güzel") // Same output
 */
export function preserveTurkishChars(text: string): string {
  if (!text) return '';
  
  // Text is already in UTF-8 in JavaScript strings
  // This function ensures no transformation corrupts Turkish chars
  return text;
}

/**
 * Checks if text contains Turkish characters.
 * 
 * @param text - The text to check
 * @returns True if text contains Turkish characters
 */
export function containsTurkishChars(text: string): boolean {
  for (const char of text) {
    if (TURKISH_CHAR_SET.has(char)) {
      return true;
    }
  }
  return false;
}


/**
 * Cleans up a prompt text for consistent formatting.
 * - Removes duplicate commas
 * - Removes double spaces
 * - Applies consistent casing (sentence case for first word)
 * - Trims whitespace
 * 
 * @param text - The prompt text to clean
 * @returns Cleaned prompt text
 * 
 * @example
 * cleanupPrompt("  hello,,  world  ") // "Hello, world"
 */
export function cleanupPrompt(text: string): string {
  if (!text) return '';
  
  let result = text;
  
  // Trim leading/trailing whitespace
  result = result.trim();
  
  // Replace multiple spaces with single space
  result = result.replace(/\s{2,}/g, ' ');
  
  // Replace multiple commas (with optional spaces) with single comma
  result = result.replace(/,(\s*,)+/g, ',');
  
  // Remove space before comma
  result = result.replace(/\s+,/g, ',');
  
  // Ensure space after comma (if not at end)
  result = result.replace(/,([^\s])/g, ', $1');
  
  // Remove leading/trailing commas
  result = result.replace(/^,\s*/, '').replace(/,\s*$/, '');
  
  // Apply sentence case (capitalize first letter)
  if (result.length > 0) {
    result = result.charAt(0).toUpperCase() + result.slice(1);
  }
  
  return result;
}

/**
 * Normalizes whitespace in text.
 * 
 * @param text - The text to normalize
 * @returns Text with normalized whitespace
 */
export function normalizeWhitespace(text: string): string {
  if (!text) return '';
  return text.trim().replace(/\s+/g, ' ');
}

/**
 * Removes duplicate words from a comma-separated list.
 * 
 * @param text - Comma-separated text
 * @returns Text with duplicates removed
 */
export function removeDuplicateTerms(text: string): string {
  if (!text) return '';
  
  const terms = text.split(',').map(t => t.trim().toLowerCase());
  const seen = new Set<string>();
  const unique: string[] = [];
  
  for (const term of terms) {
    if (term && !seen.has(term)) {
      seen.add(term);
      unique.push(term);
    }
  }
  
  return unique.join(', ');
}
