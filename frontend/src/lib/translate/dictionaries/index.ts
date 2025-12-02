/**
 * Dictionary Module Index
 * 
 * Combines all dictionary modules and provides sorted, escaped terms
 * for safe regex matching.
 */

import { escapeRegExp } from '../utils';
import { CAMERA_TERMS } from './camera';
import { LIGHTING_TERMS } from './lighting';
import { STYLE_TERMS } from './style';
import { ATMOSPHERE_TERMS, QUALITY_TERMS, COLOR_TERMS } from './atmosphere';
import { AUTOMOTIVE_TERMS, CAR_BRANDS, MOTORCYCLE_BRANDS, type CarBrandInfo } from './automotive';

// Re-export brand types and data
export { CAR_BRANDS, MOTORCYCLE_BRANDS, type CarBrandInfo };

/**
 * Combined dictionary of all terms.
 * Terms are sorted by length (longest first) for correct matching.
 */
export function getAllTerms(): Record<string, string> {
  return {
    ...CAMERA_TERMS,
    ...LIGHTING_TERMS,
    ...STYLE_TERMS,
    ...ATMOSPHERE_TERMS,
    ...QUALITY_TERMS,
    ...COLOR_TERMS,
    ...AUTOMOTIVE_TERMS,
  };
}

/**
 * Gets all terms sorted by key length (longest first).
 * This ensures longer phrases are matched before shorter ones.
 * 
 * @returns Array of [turkish, english] tuples sorted by turkish length
 */
export function getSortedTerms(): [string, string][] {
  const allTerms = getAllTerms();
  return Object.entries(allTerms)
    .sort((a, b) => b[0].length - a[0].length);
}

/**
 * Gets terms with regex-escaped keys for safe pattern matching.
 * 
 * @returns Array of [escapedTurkish, english] tuples
 */
export function getEscapedTerms(): [string, string][] {
  return getSortedTerms().map(([turkish, english]) => [
    escapeRegExp(turkish),
    english,
  ]);
}

/**
 * Creates a Map for O(1) lookup of terms.
 * Keys are lowercase for case-insensitive matching.
 */
export function getTermsMap(): Map<string, string> {
  const map = new Map<string, string>();
  const allTerms = getAllTerms();
  
  for (const [turkish, english] of Object.entries(allTerms)) {
    map.set(turkish.toLowerCase(), english);
  }
  
  return map;
}

/**
 * Dictionary statistics for debugging and monitoring.
 */
export function getDictionaryStats(): {
  totalTerms: number;
  byCategory: Record<string, number>;
  longestTerm: string;
  shortestTerm: string;
} {
  const categories = {
    camera: Object.keys(CAMERA_TERMS).length,
    lighting: Object.keys(LIGHTING_TERMS).length,
    style: Object.keys(STYLE_TERMS).length,
    atmosphere: Object.keys(ATMOSPHERE_TERMS).length,
    quality: Object.keys(QUALITY_TERMS).length,
    color: Object.keys(COLOR_TERMS).length,
    automotive: Object.keys(AUTOMOTIVE_TERMS).length,
  };
  
  const allTerms = getAllTerms();
  const keys = Object.keys(allTerms);
  const sortedByLength = keys.sort((a, b) => b.length - a.length);
  
  return {
    totalTerms: keys.length,
    byCategory: categories,
    longestTerm: sortedByLength[0] || '',
    shortestTerm: sortedByLength[sortedByLength.length - 1] || '',
  };
}

// Export individual dictionaries for direct access
export {
  CAMERA_TERMS,
  LIGHTING_TERMS,
  STYLE_TERMS,
  ATMOSPHERE_TERMS,
  QUALITY_TERMS,
  COLOR_TERMS,
  AUTOMOTIVE_TERMS,
};
