/**
 * Property-Based Tests for Translation Service
 * 
 * Feature: scene-translation-upgrade
 * Property 9: Fallback Chain Execution
 * Validates: Requirements 4.1, 4.2, 4.3
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as fc from 'fast-check';
import {
  translateText,
  translateWithTerminology,
  translateTerminologyOnly,
} from '../translation-service';

// Mock fetch for testing
const originalFetch = global.fetch;

describe('translateTerminologyOnly', () => {
  /**
   * Feature: scene-translation-upgrade, Property 9: Fallback Chain Execution
   * Validates: Requirements 4.3
   * 
   * When all external providers fail, the system SHALL fall back to
   * terminology-only translation using the local dictionary.
   */
  it('should always return a result without external calls', () => {
    fc.assert(
      fc.property(fc.string(), (text) => {
        const result = translateTerminologyOnly(text);
        
        // Should always return a result
        expect(result).toBeDefined();
        expect(result.translatedText).toBeDefined();
        expect(result.translationMethod).toBe('terminology');
        expect(result.fallbackChain).toContain('terminology');
        expect(result.glossaryHits).toBeDefined();
        expect(Array.isArray(result.glossaryHits)).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  it('should track glossary hits for known terms', () => {
    const result = translateTerminologyOnly('geniş açı ve yumuşak ışık');
    
    expect(result.glossaryHits.length).toBeGreaterThan(0);
    expect(result.wasTranslated).toBe(true);
  });

  it('should return original text for unknown terms', () => {
    const unknownText = 'xyzabc123 unknown text';
    const result = translateTerminologyOnly(unknownText);
    
    expect(result.translatedText).toBe(unknownText);
    expect(result.wasTranslated).toBe(false);
    expect(result.glossaryHits).toEqual([]);
  });

  it('should include duration in result', () => {
    fc.assert(
      fc.property(fc.string(), (text) => {
        const result = translateTerminologyOnly(text);
        
        expect(result.durationMs).toBeGreaterThanOrEqual(0);
        expect(typeof result.durationMs).toBe('number');
      }),
      { numRuns: 50 }
    );
  });
});

describe('translateText - Fallback Chain', () => {
  beforeEach(() => {
    // Mock fetch to simulate provider failures
    global.fetch = vi.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('should record all attempted providers in fallbackChain', async () => {
    // Mock all providers to fail
    (global.fetch as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('Network error'));
    
    const result = await translateText('merhaba dünya');
    
    // Should have tried providers and fallen back to terminology
    expect(result.fallbackChain.length).toBeGreaterThan(0);
    expect(result.fallbackChain).toContain('terminology');
  });

  it('should return terminology result when all providers fail', async () => {
    // Mock all providers to fail
    (global.fetch as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('Network error'));
    
    const result = await translateText('geniş açı çekim');
    
    expect(result.translationMethod).toBe('terminology');
    expect(result.wasTranslated).toBe(true); // Dictionary should translate known terms
  });

  it('should not translate non-Turkish text', async () => {
    const result = await translateText('hello world');
    
    expect(result.wasTranslated).toBe(false);
    expect(result.translationMethod).toBe('none');
    expect(result.fallbackChain).toEqual([]);
    expect(result.translatedText).toBe('hello world');
  });

  it('should include duration for all results', async () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('Network error'));
    
    const result = await translateText('test metni');
    
    expect(result.durationMs).toBeGreaterThanOrEqual(0);
  });
});

describe('translateWithTerminology', () => {
  beforeEach(() => {
    global.fetch = vi.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('should apply dictionary first', async () => {
    // Mock providers to fail
    (global.fetch as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('Network error'));
    
    const result = await translateWithTerminology('geniş açı shot');
    
    // Should have glossary hits from dictionary
    expect(result.glossaryHits).toBeDefined();
    expect(result.glossaryHits.length).toBeGreaterThan(0);
  });

  it('should return early if dictionary translates everything', async () => {
    // Text that dictionary can fully translate
    const result = await translateWithTerminology('portre');
    
    expect(result.translationMethod).toBe('terminology');
    expect(result.glossaryHits).toContain('portre');
  });

  it('should include all required fields', async () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('Network error'));
    
    const result = await translateWithTerminology('test');
    
    expect(result).toHaveProperty('translatedText');
    expect(result).toHaveProperty('wasTranslated');
    expect(result).toHaveProperty('translationMethod');
    expect(result).toHaveProperty('fallbackChain');
    expect(result).toHaveProperty('durationMs');
    expect(result).toHaveProperty('glossaryHits');
  });
});

describe('Translation Result Structure', () => {
  it('should have consistent result structure', () => {
    fc.assert(
      fc.property(fc.string(), (text) => {
        const result = translateTerminologyOnly(text);
        
        // Check all required fields exist
        expect(typeof result.translatedText).toBe('string');
        expect(typeof result.wasTranslated).toBe('boolean');
        expect(typeof result.translationMethod).toBe('string');
        expect(Array.isArray(result.fallbackChain)).toBe(true);
        expect(typeof result.durationMs).toBe('number');
        expect(Array.isArray(result.glossaryHits)).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  it('should have valid translation method', () => {
    const validMethods = ['mymemory', 'lingva', 'libretranslate', 'terminology', 'none'];
    
    fc.assert(
      fc.property(fc.string(), (text) => {
        const result = translateTerminologyOnly(text);
        
        expect(validMethods).toContain(result.translationMethod);
      }),
      { numRuns: 100 }
    );
  });
});
