/**
 * Translation Utility Functions
 * 
 * Core utilities for the translation and enhancement system:
 * - escapeRegExp: Makes strings safe for use in regex patterns
 * - fnv1aHash: Deterministic hash function for consistent selection
 * - stableSelect: Deterministic array element selection
 */

/**
 * Escapes special regex characters in a string.
 * This ensures dictionary keys with special characters don't break regex patterns.
 * 
 * @param str - The string to escape
 * @returns The escaped string safe for use in RegExp
 * 
 * @example
 * escapeRegExp("hello (world)") // "hello \\(world\\)"
 * escapeRegExp("price: $100") // "price: \\$100"
 */
export function escapeRegExp(str: string): string {
  // Escape all special regex characters: . * + ? ^ $ { } [ ] | ( ) \ /
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * FNV-1a 32-bit hash function.
 * Produces a deterministic hash value for any string input.
 * Used for consistent, reproducible selection from arrays.
 * 
 * @param str - The string to hash
 * @param seed - Optional seed value (default: 2166136261, the FNV offset basis)
 * @returns A 32-bit unsigned integer hash
 * 
 * @example
 * fnv1aHash("hello") // Always returns the same number
 * fnv1aHash("hello", 1337) // Different result with different seed
 */
export function fnv1aHash(str: string, seed: number = 2166136261): number {
  let hash = seed >>> 0; // Ensure unsigned 32-bit
  const FNV_PRIME = 16777619;
  
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    // Multiply by FNV prime and keep as 32-bit unsigned
    hash = Math.imul(hash, FNV_PRIME) >>> 0;
  }
  
  return hash >>> 0;
}

/**
 * Deterministically selects an element from an array based on a hash value.
 * Given the same hash and index, always returns the same element.
 * 
 * @param array - The array to select from
 * @param hash - The hash value (from fnv1aHash)
 * @param index - An index offset for selecting multiple different elements
 * @returns The selected element
 * @throws Error if array is empty
 * 
 * @example
 * const items = ['a', 'b', 'c'];
 * stableSelect(items, 12345, 0) // Always returns same element for same inputs
 * stableSelect(items, 12345, 1) // Different element with different index
 */
export function stableSelect<T>(array: T[], hash: number, index: number = 0): T {
  if (array.length === 0) {
    throw new Error('Cannot select from empty array');
  }
  
  // Combine hash with index to allow multiple selections
  const combinedHash = (hash + index * 2654435761) >>> 0;
  const selectedIndex = combinedHash % array.length;
  
  return array[selectedIndex];
}

/**
 * Generates multiple unique selections from an array deterministically.
 * Useful for selecting multiple enhancement terms without duplicates.
 * 
 * @param array - The array to select from
 * @param hash - The hash value (from fnv1aHash)
 * @param count - Number of elements to select
 * @returns Array of selected elements (may be fewer than count if array is smaller)
 * 
 * @example
 * const items = ['a', 'b', 'c', 'd', 'e'];
 * stableSelectMultiple(items, 12345, 3) // Returns 3 unique elements
 */
export function stableSelectMultiple<T>(array: T[], hash: number, count: number): T[] {
  if (array.length === 0) return [];
  
  const maxCount = Math.min(count, array.length);
  const selected: T[] = [];
  const usedIndices = new Set<number>();
  
  let attempt = 0;
  while (selected.length < maxCount && attempt < maxCount * 3) {
    const combinedHash = (hash + attempt * 2654435761) >>> 0;
    const index = combinedHash % array.length;
    
    if (!usedIndices.has(index)) {
      usedIndices.add(index);
      selected.push(array[index]);
    }
    attempt++;
  }
  
  return selected;
}

/**
 * Creates a deterministic seed from text input.
 * Combines user-provided seed with text hash for reproducible results.
 * 
 * @param text - The input text
 * @param userSeed - Optional user-provided seed (default: 1337)
 * @returns Combined seed value
 */
export function createSeed(text: string, userSeed: number = 1337): number {
  const textHash = fnv1aHash(text);
  return (textHash ^ userSeed) >>> 0;
}
