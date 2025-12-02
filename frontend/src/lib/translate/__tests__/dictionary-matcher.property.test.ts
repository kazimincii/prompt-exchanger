/**
 * Property-Based Tests for Dictionary Matcher
 * 
 * Feature: scene-translation-upgrade
 * Property 8: Glossary Hit Tracking
 * Validates: Requirements 3.4
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  applyDictionary,
  findDictionaryTerms,
  translateTerm,
  applyDictionaryPreserveCase,
} from '../dictionary-matcher';
import { getSortedTerms, CAMERA_TERMS, LIGHTING_TERMS } from '../dictionaries';

// Get some known terms for testing
const knownTerms = getSortedTerms().slice(0, 20);
const knownTermArb = fc.constantFrom(...knownTerms.map(([t]) => t));

describe('applyDictionary - Property 8: Glossary Hit Tracking', () => {
  /**
   * Feature: scene-translation-upgrade, Property 8: Glossary Hit Tracking
   * Validates: Requirements 3.4
   * 
   * For any text containing terms from the dictionary, the glossaryHits array
   * SHALL contain all matched terms.
   */
  it('should track all matched terms in hits array', () => {
    fc.assert(
      fc.property(
        fc.array(knownTermArb, { minLength: 1, maxLength: 5 }),
        fc.string(),
        (terms, separator) => {
          // Create text with known terms
          const uniqueTerms = [...new Set(terms)];
          const text = uniqueTerms.join(` ${separator} `);
          
          const result = applyDictionary(text);
          
          // All terms should be in hits
          for (const term of uniqueTerms) {
            expect(result.hits).toContain(term);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return correct hit count', () => {
    fc.assert(
      fc.property(
        fc.array(knownTermArb, { minLength: 1, maxLength: 5 }),
        (terms) => {
          const uniqueTerms = [...new Set(terms)];
          const text = uniqueTerms.join(' ');
          
          const result = applyDictionary(text);
          
          expect(result.hitCount).toBe(result.hits.length);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not have duplicate hits', () => {
    fc.assert(
      fc.property(
        fc.array(knownTermArb, { minLength: 1, maxLength: 10 }),
        (terms) => {
          // Include duplicates in input
          const text = [...terms, ...terms].join(' ');
          
          const result = applyDictionary(text);
          
          // Hits should be unique
          const uniqueHits = new Set(result.hits);
          expect(uniqueHits.size).toBe(result.hits.length);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should translate all matched terms', () => {
    fc.assert(
      fc.property(knownTermArb, (term) => {
        const result = applyDictionary(term);
        
        // Original term should not be in result (it should be translated)
        expect(result.result.toLowerCase()).not.toContain(term.toLowerCase());
        
        // Should have at least one hit
        expect(result.hits.length).toBeGreaterThan(0);
      }),
      { numRuns: 100 }
    );
  });

  it('should handle empty input', () => {
    const result = applyDictionary('');
    
    expect(result.result).toBe('');
    expect(result.hits).toEqual([]);
    expect(result.hitCount).toBe(0);
  });

  it('should handle text with no dictionary terms', () => {
    const result = applyDictionary('hello world 12345');
    
    expect(result.result).toBe('hello world 12345');
    expect(result.hits).toEqual([]);
    expect(result.hitCount).toBe(0);
  });
});

describe('findDictionaryTerms', () => {
  it('should find all dictionary terms in text', () => {
    fc.assert(
      fc.property(
        fc.array(knownTermArb, { minLength: 1, maxLength: 5 }),
        (terms) => {
          const uniqueTerms = [...new Set(terms)];
          const text = uniqueTerms.join(' ');
          
          const found = findDictionaryTerms(text);
          
          // All terms should be found
          for (const term of uniqueTerms) {
            expect(found).toContain(term.toLowerCase());
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return empty array for text without terms', () => {
    expect(findDictionaryTerms('hello world')).toEqual([]);
    expect(findDictionaryTerms('')).toEqual([]);
  });
});

describe('translateTerm', () => {
  it('should translate known terms', () => {
    fc.assert(
      fc.property(knownTermArb, (term) => {
        const translation = translateTerm(term);
        
        expect(translation).not.toBeNull();
        expect(typeof translation).toBe('string');
      }),
      { numRuns: 100 }
    );
  });

  it('should return null for unknown terms', () => {
    expect(translateTerm('xyzabc123')).toBeNull();
    expect(translateTerm('')).toBeNull();
  });

  it('should be case-insensitive for ASCII terms', () => {
    // Test with an ASCII-only term from dictionary
    const term = 'portre'; // This is ASCII-compatible
    const lower = translateTerm(term.toLowerCase());
    const mixed = translateTerm('Portre');
    
    // Both should return the same translation
    expect(lower).not.toBeNull();
    expect(mixed).not.toBeNull();
    expect(lower).toBe(mixed);
  });
});

describe('applyDictionaryPreserveCase', () => {
  it('should preserve case of first character', () => {
    // Test with capitalized term
    const result = applyDictionaryPreserveCase('Geniş açı shot');
    
    // First character should be uppercase in translation
    expect(result.result.charAt(0)).toBe(result.result.charAt(0).toUpperCase());
  });

  it('should track hits same as regular applyDictionary', () => {
    fc.assert(
      fc.property(
        fc.array(knownTermArb, { minLength: 1, maxLength: 5 }),
        (terms) => {
          const uniqueTerms = [...new Set(terms)];
          const text = uniqueTerms.join(' ');
          
          const regular = applyDictionary(text);
          const preserveCase = applyDictionaryPreserveCase(text);
          
          // Same hits
          expect(preserveCase.hits.sort()).toEqual(regular.hits.sort());
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('Dictionary consistency', () => {
  it('should have camera terms', () => {
    expect(Object.keys(CAMERA_TERMS).length).toBeGreaterThan(0);
  });

  it('should have lighting terms', () => {
    expect(Object.keys(LIGHTING_TERMS).length).toBeGreaterThan(0);
  });

  it('should translate camera terms correctly', () => {
    const cameraTerms = Object.entries(CAMERA_TERMS);
    
    for (const [turkish, english] of cameraTerms.slice(0, 10)) {
      const result = applyDictionary(turkish);
      expect(result.result).toBe(english);
      expect(result.hits).toContain(turkish);
    }
  });

  it('should translate lighting terms correctly', () => {
    const lightingTerms = Object.entries(LIGHTING_TERMS);
    
    for (const [turkish, english] of lightingTerms.slice(0, 10)) {
      const result = applyDictionary(turkish);
      expect(result.result).toBe(english);
      expect(result.hits).toContain(turkish);
    }
  });
});
