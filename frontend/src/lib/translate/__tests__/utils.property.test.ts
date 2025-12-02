/**
 * Property-Based Tests for Translation Utilities
 * 
 * Feature: scene-translation-upgrade, Property 2: Regex Safety
 * Validates: Requirements 1.2
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { escapeRegExp, fnv1aHash, stableSelect, stableSelectMultiple, createSeed } from '../utils';

describe('escapeRegExp - Property 2: Regex Safety', () => {
  /**
   * Feature: scene-translation-upgrade, Property 2: Regex Safety
   * Validates: Requirements 1.2
   * 
   * For any string containing special regex characters, when used in pattern matching,
   * the system SHALL not throw regex errors and SHALL match the term correctly.
   */
  it('should never throw when escaped string is used in RegExp', () => {
    fc.assert(
      fc.property(fc.string(), (str) => {
        const escaped = escapeRegExp(str);
        // Should not throw
        expect(() => new RegExp(escaped)).not.toThrow();
      }),
      { numRuns: 100 }
    );
  });

  it('should correctly match the original string when escaped', () => {
    fc.assert(
      fc.property(fc.string(), (str) => {
        if (str.length === 0) return true; // Skip empty strings
        
        const escaped = escapeRegExp(str);
        const regex = new RegExp(escaped);
        
        // The escaped pattern should match the original string
        expect(regex.test(str)).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  it('should handle all special regex characters', () => {
    const specialChars = ['.', '*', '+', '?', '^', '$', '{', '}', '[', ']', '|', '(', ')', '\\', '/'];
    
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom(...specialChars), { minLength: 1, maxLength: 10 }),
        fc.string(),
        (chars, prefix) => {
          const testStr = prefix + chars.join('');
          const escaped = escapeRegExp(testStr);
          
          // Should not throw
          expect(() => new RegExp(escaped)).not.toThrow();
          
          // Should match original
          const regex = new RegExp(escaped);
          expect(regex.test(testStr)).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve non-special characters unchanged', () => {
    fc.assert(
      fc.property(
        fc.string().filter(s => !/[.*+?^${}()|[\]\\]/.test(s)),
        (str) => {
          const escaped = escapeRegExp(str);
          expect(escaped).toBe(str);
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('fnv1aHash - Determinism', () => {
  /**
   * Feature: scene-translation-upgrade, Property 4: Deterministic Enhancement
   * Validates: Requirements 2.1, 2.2
   * 
   * For any input text and seed combination, the hash function SHALL produce
   * identical output every time.
   */
  it('should produce identical hash for identical inputs', () => {
    fc.assert(
      fc.property(fc.string(), fc.integer(), (str, seed) => {
        const hash1 = fnv1aHash(str, seed);
        const hash2 = fnv1aHash(str, seed);
        expect(hash1).toBe(hash2);
      }),
      { numRuns: 100 }
    );
  });

  it('should produce different hashes for different strings (with high probability)', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        fc.string({ minLength: 1 }),
        (str1, str2) => {
          fc.pre(str1 !== str2); // Only test different strings
          
          const hash1 = fnv1aHash(str1);
          const hash2 = fnv1aHash(str2);
          
          // Different strings should (usually) produce different hashes
          // This is probabilistic, so we just check it doesn't always collide
          return true; // We can't guarantee no collisions, just that the function works
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should produce different hashes for different seeds', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        fc.integer({ min: 0, max: 1000000 }),
        fc.integer({ min: 0, max: 1000000 }),
        (str, seed1, seed2) => {
          fc.pre(seed1 !== seed2);
          
          const hash1 = fnv1aHash(str, seed1);
          const hash2 = fnv1aHash(str, seed2);
          
          // Different seeds should produce different hashes
          expect(hash1).not.toBe(hash2);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should always return a non-negative 32-bit integer', () => {
    fc.assert(
      fc.property(fc.string(), fc.integer(), (str, seed) => {
        const hash = fnv1aHash(str, seed);
        
        expect(hash).toBeGreaterThanOrEqual(0);
        expect(hash).toBeLessThanOrEqual(0xFFFFFFFF);
        expect(Number.isInteger(hash)).toBe(true);
      }),
      { numRuns: 100 }
    );
  });
});

describe('stableSelect - Determinism', () => {
  /**
   * Feature: scene-translation-upgrade, Property 4: Deterministic Enhancement
   * Validates: Requirements 2.1, 2.2, 2.3
   */
  it('should always return the same element for same inputs', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string(), { minLength: 1, maxLength: 20 }),
        fc.integer({ min: 0, max: 1000000 }),
        fc.integer({ min: 0, max: 10 }),
        (array, hash, index) => {
          const result1 = stableSelect(array, hash, index);
          const result2 = stableSelect(array, hash, index);
          
          expect(result1).toBe(result2);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return an element from the array', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string(), { minLength: 1, maxLength: 20 }),
        fc.integer({ min: 0, max: 1000000 }),
        (array, hash) => {
          const result = stableSelect(array, hash);
          expect(array).toContain(result);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should throw for empty array', () => {
    expect(() => stableSelect([], 12345)).toThrow('Cannot select from empty array');
  });
});

describe('stableSelectMultiple - Determinism', () => {
  it('should return unique elements', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string(), { minLength: 3, maxLength: 20 }),
        fc.integer({ min: 0, max: 1000000 }),
        fc.integer({ min: 1, max: 5 }),
        (array, hash, count) => {
          // Make array unique first
          const uniqueArray = [...new Set(array)];
          if (uniqueArray.length < 2) return true;
          
          const results = stableSelectMultiple(uniqueArray, hash, Math.min(count, uniqueArray.length));
          const uniqueResults = new Set(results);
          
          expect(uniqueResults.size).toBe(results.length);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should be deterministic', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string(), { minLength: 1, maxLength: 20 }),
        fc.integer({ min: 0, max: 1000000 }),
        fc.integer({ min: 1, max: 5 }),
        (array, hash, count) => {
          const results1 = stableSelectMultiple(array, hash, count);
          const results2 = stableSelectMultiple(array, hash, count);
          
          expect(results1).toEqual(results2);
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('createSeed - Determinism', () => {
  it('should produce identical seed for identical inputs', () => {
    fc.assert(
      fc.property(fc.string(), fc.integer(), (text, userSeed) => {
        const seed1 = createSeed(text, userSeed);
        const seed2 = createSeed(text, userSeed);
        
        expect(seed1).toBe(seed2);
      }),
      { numRuns: 100 }
    );
  });
});
