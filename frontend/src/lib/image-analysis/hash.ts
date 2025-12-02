/**
 * Hash Utilities for Deterministic Image Analysis
 * 
 * Provides FNV-1a hashing and stable selection functions to ensure
 * deterministic output across multiple executions.
 * 
 * @module image-analysis/hash
 */

// FNV-1a constants for 32-bit hash
const FNV_PRIME = 0x01000193;
const FNV_OFFSET_BASIS = 0x811c9dc5;
const DEFAULT_SEED = 1337;

/**
 * FNV-1a 32-bit hash function for deterministic selection.
 * Same input always produces the same hash value.
 * 
 * @param str - The string to hash
 * @param seed - Optional seed value (default: 1337)
 * @returns A 32-bit unsigned integer hash
 * 
 * @example
 * fnv1aHash("hello") // Always returns same value
 * fnv1aHash("hello", 42) // Different seed, different hash
 */
export function fnv1aHash(str: string, seed: number = DEFAULT_SEED): number {
  let hash = FNV_OFFSET_BASIS ^ seed;
  
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    // Multiply by FNV prime and keep as 32-bit unsigned
    hash = Math.imul(hash, FNV_PRIME) >>> 0;
  }
  
  return hash >>> 0; // Ensure unsigned 32-bit
}

/**
 * Stable selection from an array using a hash value.
 * Given the same array, hash, and index, always returns the same element.
 * 
 * @param array - The array to select from
 * @param hash - The hash value for selection
 * @param index - Additional index for multiple selections from same hash
 * @returns The selected element
 * @throws Error if array is empty
 * 
 * @example
 * const items = ['a', 'b', 'c'];
 * stableSelect(items, fnv1aHash("key"), 0) // Always same element
 */
export function stableSelect<T>(array: T[], hash: number, index: number = 0): T {
  if (array.length === 0) {
    throw new Error('Cannot select from empty array');
  }
  
  // Combine hash with index for multiple selections
  const combinedHash = (hash + index * FNV_PRIME) >>> 0;
  const selectedIndex = combinedHash % array.length;
  
  return array[selectedIndex];
}


/**
 * Normalizes a URL for consistent hashing.
 * - Trims whitespace
 * - Lowercases the host
 * - Preserves path and query string
 * 
 * @param url - The URL to normalize
 * @returns Normalized URL string
 * 
 * @example
 * normalizeUrl("  HTTPS://Example.COM/Path?Query=1  ")
 * // Returns "https://example.com/Path?Query=1"
 */
export function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  
  if (!trimmed) {
    return '';
  }
  
  try {
    const parsed = new URL(trimmed);
    
    // Lowercase protocol and host, preserve path and query
    const protocol = parsed.protocol.toLowerCase();
    const host = parsed.host.toLowerCase();
    const pathname = parsed.pathname;
    const search = parsed.search;
    const hash = parsed.hash;
    
    return `${protocol}//${host}${pathname}${search}${hash}`;
  } catch {
    // If URL parsing fails, return trimmed original
    return trimmed;
  }
}

/**
 * Generates a cache key from URL and seed.
 * 
 * @param url - The image URL
 * @param seed - The seed value
 * @returns A unique cache key string
 */
export function generateCacheKey(url: string, seed: number = DEFAULT_SEED): string {
  const normalizedUrl = normalizeUrl(url);
  return `${normalizedUrl}::${seed}`;
}

/**
 * Default seed value for deterministic operations.
 */
export const DEFAULT_HASH_SEED = DEFAULT_SEED;
