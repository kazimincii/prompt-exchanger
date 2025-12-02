/**
 * Dictionary Matcher
 * 
 * Applies dictionary translations to text and tracks matched terms.
 * Uses regex-safe patterns and longest-match-first strategy.
 */

import { escapeRegExp } from './utils';
import { getSortedTerms, getTermsMap } from './dictionaries';

export interface DictionaryMatchResult {
  result: string;
  hits: string[];
  hitCount: number;
}

/**
 * Applies dictionary translations to text.
 * Uses longest-match-first strategy to ensure correct translations.
 * Tracks all matched terms in the hits array.
 * 
 * @param text - The text to translate
 * @returns Object with translated text and matched terms
 */
export function applyDictionary(text: string): DictionaryMatchResult {
  if (!text) {
    return { result: '', hits: [], hitCount: 0 };
  }
  
  let result = text;
  const hits: string[] = [];
  const sortedTerms = getSortedTerms();
  
  for (const [turkish, english] of sortedTerms) {
    // Create case-insensitive regex with escaped pattern
    const pattern = new RegExp(escapeRegExp(turkish), 'gi');
    
    // Check if pattern matches
    if (pattern.test(result)) {
      // Track the hit (use original Turkish term)
      if (!hits.includes(turkish)) {
        hits.push(turkish);
      }
      
      // Replace all occurrences
      result = result.replace(pattern, english);
    }
  }
  
  return {
    result,
    hits,
    hitCount: hits.length,
  };
}

/**
 * Checks if text contains any dictionary terms without translating.
 * Useful for quick detection.
 * 
 * @param text - The text to check
 * @returns Array of found terms
 */
export function findDictionaryTerms(text: string): string[] {
  if (!text) return [];
  
  const found: string[] = [];
  const lowerText = text.toLowerCase();
  const termsMap = getTermsMap();
  
  // Check each term
  for (const [turkish] of termsMap) {
    if (lowerText.includes(turkish)) {
      found.push(turkish);
    }
  }
  
  return found;
}

/**
 * Gets the English translation for a single term.
 * 
 * @param term - The Turkish term to translate
 * @returns English translation or null if not found
 */
export function translateTerm(term: string): string | null {
  if (!term) return null;
  
  const termsMap = getTermsMap();
  return termsMap.get(term.toLowerCase()) || null;
}

/**
 * Applies dictionary with word boundary awareness.
 * Only matches complete words, not partial matches.
 * 
 * @param text - The text to translate
 * @returns Object with translated text and matched terms
 */
export function applyDictionaryStrict(text: string): DictionaryMatchResult {
  if (!text) {
    return { result: '', hits: [], hitCount: 0 };
  }
  
  let result = text;
  const hits: string[] = [];
  const sortedTerms = getSortedTerms();
  
  for (const [turkish, english] of sortedTerms) {
    // Create word-boundary aware pattern
    // Use Unicode word boundaries for Turkish characters
    const escapedTurkish = escapeRegExp(turkish);
    const pattern = new RegExp(`(?<![\\p{L}])${escapedTurkish}(?![\\p{L}])`, 'giu');
    
    if (pattern.test(result)) {
      if (!hits.includes(turkish)) {
        hits.push(turkish);
      }
      // Reset lastIndex after test
      pattern.lastIndex = 0;
      result = result.replace(pattern, english);
    }
  }
  
  return {
    result,
    hits,
    hitCount: hits.length,
  };
}

/**
 * Applies dictionary translation preserving case of first character.
 * 
 * @param text - The text to translate
 * @returns Object with translated text and matched terms
 */
export function applyDictionaryPreserveCase(text: string): DictionaryMatchResult {
  if (!text) {
    return { result: '', hits: [], hitCount: 0 };
  }
  
  let result = text;
  const hits: string[] = [];
  const sortedTerms = getSortedTerms();
  
  for (const [turkish, english] of sortedTerms) {
    const pattern = new RegExp(escapeRegExp(turkish), 'gi');
    
    result = result.replace(pattern, (match) => {
      if (!hits.includes(turkish)) {
        hits.push(turkish);
      }
      
      // Preserve case of first character
      if (match.charAt(0) === match.charAt(0).toUpperCase()) {
        return english.charAt(0).toUpperCase() + english.slice(1);
      }
      return english;
    });
  }
  
  return {
    result,
    hits,
    hitCount: hits.length,
  };
}
