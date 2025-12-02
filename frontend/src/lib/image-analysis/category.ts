/**
 * Category Detection Module for Image Analysis
 * 
 * Provides keyword-based heuristic detection with hash-based fallback.
 * No Math.random usage - fully deterministic.
 * 
 * @module image-analysis/category
 */

import { fnv1aHash, stableSelect } from './hash';

/**
 * Available image categories
 */
export const CATEGORIES = [
  'portrait',
  'landscape',
  'product',
  'abstract',
  'architecture',
  'nature',
  'food',
  'fashion',
  'automotive',
  'technology'
] as const;

export type ImageCategory = typeof CATEGORIES[number];

/**
 * Keywords associated with each category
 */
const CATEGORY_KEYWORDS: Record<ImageCategory, string[]> = {
  portrait: ['person', 'face', 'people', 'model', 'headshot', 'selfie', 'portrait', 'human'],
  landscape: ['mountain', 'ocean', 'sky', 'sunset', 'sunrise', 'horizon', 'vista', 'scenery', 'panorama'],
  product: ['product', 'item', 'merchandise', 'goods', 'package', 'box', 'bottle', 'container'],
  abstract: ['abstract', 'pattern', 'geometric', 'shapes', 'texture', 'artistic', 'modern art'],
  architecture: ['building', 'structure', 'house', 'tower', 'bridge', 'interior', 'exterior', 'facade'],
  nature: ['animal', 'plant', 'flower', 'tree', 'wildlife', 'forest', 'garden', 'leaf', 'bird'],
  food: ['food', 'meal', 'dish', 'cuisine', 'restaurant', 'cooking', 'recipe', 'ingredient'],
  fashion: ['fashion', 'clothing', 'outfit', 'dress', 'style', 'accessory', 'jewelry', 'shoes'],
  automotive: ['car', 'vehicle', 'automobile', 'motorcycle', 'truck', 'racing', 'engine', 'wheel'],
  technology: ['tech', 'computer', 'phone', 'device', 'gadget', 'electronic', 'digital', 'screen']
};

/**
 * URL patterns that suggest categories
 */
const URL_PATTERNS: Record<ImageCategory, RegExp[]> = {
  portrait: [/portrait/i, /face/i, /headshot/i, /selfie/i],
  landscape: [/landscape/i, /nature/i, /scenic/i, /outdoor/i],
  product: [/product/i, /item/i, /shop/i, /store/i],
  abstract: [/abstract/i, /art/i, /pattern/i],
  architecture: [/architecture/i, /building/i, /interior/i],
  nature: [/wildlife/i, /animal/i, /plant/i, /flower/i],
  food: [/food/i, /recipe/i, /meal/i, /dish/i],
  fashion: [/fashion/i, /style/i, /outfit/i, /clothing/i],
  automotive: [/car/i, /auto/i, /vehicle/i, /motor/i],
  technology: [/tech/i, /gadget/i, /device/i, /electronic/i]
};


/**
 * Detects category from text using keyword matching.
 * Returns scores for each category.
 * 
 * @param text - Text to analyze (URL, filename, description)
 * @returns Map of category to score
 */
function scoreCategories(text: string): Map<ImageCategory, number> {
  const scores = new Map<ImageCategory, number>();
  const lowerText = text.toLowerCase();
  
  for (const category of CATEGORIES) {
    let score = 0;
    
    // Check keywords
    const keywords = CATEGORY_KEYWORDS[category];
    for (const keyword of keywords) {
      if (lowerText.includes(keyword)) {
        score += 2;
      }
    }
    
    // Check URL patterns
    const patterns = URL_PATTERNS[category];
    for (const pattern of patterns) {
      if (pattern.test(text)) {
        score += 3;
      }
    }
    
    scores.set(category, score);
  }
  
  return scores;
}

/**
 * Detects the most likely category for an image.
 * Uses keyword-based heuristics with hash-based tie-breaking.
 * 
 * @param url - The image URL
 * @param seed - Seed for deterministic fallback
 * @param additionalText - Optional additional text (filename, description)
 * @returns The detected category
 * 
 * @example
 * detectCategory('https://example.com/portrait-photo.jpg', 1337)
 * // Returns 'portrait'
 */
export function detectCategory(
  url: string,
  seed: number,
  additionalText?: string
): ImageCategory {
  // Combine URL and additional text for analysis
  const textToAnalyze = additionalText ? `${url} ${additionalText}` : url;
  
  // Score all categories
  const scores = scoreCategories(textToAnalyze);
  
  // Find max score
  let maxScore = 0;
  for (const score of scores.values()) {
    if (score > maxScore) {
      maxScore = score;
    }
  }
  
  // If no keywords matched, use hash-based fallback
  if (maxScore === 0) {
    const hash = fnv1aHash(url, seed);
    return stableSelect([...CATEGORIES], hash, 0);
  }
  
  // Get all categories with max score (for tie-breaking)
  const topCategories: ImageCategory[] = [];
  for (const [category, score] of scores.entries()) {
    if (score === maxScore) {
      topCategories.push(category);
    }
  }
  
  // If single winner, return it
  if (topCategories.length === 1) {
    return topCategories[0];
  }
  
  // Use hash for deterministic tie-breaking
  const hash = fnv1aHash(url, seed);
  return stableSelect(topCategories, hash, 0);
}

/**
 * Gets all matching categories above a threshold.
 * 
 * @param url - The image URL
 * @param threshold - Minimum score threshold (default: 2)
 * @returns Array of matching categories sorted by score
 */
export function getMatchingCategories(
  url: string,
  threshold: number = 2
): ImageCategory[] {
  const scores = scoreCategories(url);
  
  const matches: Array<{ category: ImageCategory; score: number }> = [];
  for (const [category, score] of scores.entries()) {
    if (score >= threshold) {
      matches.push({ category, score });
    }
  }
  
  // Sort by score descending
  matches.sort((a, b) => b.score - a.score);
  
  return matches.map(m => m.category);
}

/**
 * Checks if a URL likely contains a specific category.
 * 
 * @param url - The image URL
 * @param category - The category to check
 * @returns True if URL likely contains the category
 */
export function hasCategory(url: string, category: ImageCategory): boolean {
  const scores = scoreCategories(url);
  return (scores.get(category) || 0) > 0;
}
