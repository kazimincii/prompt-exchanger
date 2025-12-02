/**
 * Property-Based Tests for API Route Mode Separation and Metadata
 * 
 * **Feature: scene-translation-upgrade**
 * **Property 10: Mode Separation - Translate Only**
 * **Property 11: Mode Separation - Enhance Only**
 * **Property 12: Mode Separation - Translate Then Enhance**
 * **Property 6: Metadata Completeness**
 * **Validates: Requirements 3.1, 4.4, 5.1, 5.2, 5.3**
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { isTurkish } from '../turkish';
import { enhance } from '../enhancement-service';
import { translateWithTerminology } from '../translation-service';
import { validateInput, type TranslationMode } from '../validator';
import { cleanupText } from '../cleanup';

/**
 * Simulates the API route processing logic for testing
 */
async function processRequest(
  text: string,
  mode: TranslationMode,
  seed: number
): Promise<{
  result: string;
  metadata: {
    wasTranslated: boolean;
    translationMethod: string;
    fallbackChain: string[];
    glossaryHits: string[];
    mode: TranslationMode;
    seed?: number;
    sceneType?: string;
    enhancementsApplied?: string[];
  };
}> {
  const validation = validateInput({ text, mode });
  if (!validation.valid) {
    throw new Error(validation.error);
  }
  
  const sanitizedText = validation.sanitizedText!;
  
  const metadata: {
    wasTranslated: boolean;
    translationMethod: string;
    fallbackChain: string[];
    glossaryHits: string[];
    mode: TranslationMode;
    seed?: number;
    sceneType?: string;
    enhancementsApplied?: string[];
  } = {
    wasTranslated: false,
    translationMethod: 'none',
    fallbackChain: [],
    glossaryHits: [],
    mode,
  };
  
  let result = sanitizedText;
  
  switch (mode) {
    case 'translate': {
      if (isTurkish(sanitizedText)) {
        const translationResult = await translateWithTerminology(sanitizedText);
        result = translationResult.translatedText;
        metadata.wasTranslated = translationResult.wasTranslated;
        metadata.translationMethod = translationResult.translationMethod;
        metadata.fallbackChain = translationResult.fallbackChain;
        metadata.glossaryHits = translationResult.glossaryHits;
      }
      break;
    }
    
    case 'enhance': {
      const enhancementResult = enhance(sanitizedText, seed);
      result = enhancementResult.enhancedText;
      metadata.seed = seed;
      metadata.sceneType = enhancementResult.sceneType;
      metadata.enhancementsApplied = enhancementResult.addedEnhancements;
      break;
    }
    
    case 'translate_then_enhance': {
      let translatedText = sanitizedText;
      
      if (isTurkish(sanitizedText)) {
        const translationResult = await translateWithTerminology(sanitizedText);
        translatedText = translationResult.translatedText;
        metadata.wasTranslated = translationResult.wasTranslated;
        metadata.translationMethod = translationResult.translationMethod;
        metadata.fallbackChain = translationResult.fallbackChain;
        metadata.glossaryHits = translationResult.glossaryHits;
      }
      
      const enhancementResult = enhance(translatedText, seed);
      result = enhancementResult.enhancedText;
      metadata.seed = seed;
      metadata.sceneType = enhancementResult.sceneType;
      metadata.enhancementsApplied = enhancementResult.addedEnhancements;
      break;
    }
  }
  
  return { result: cleanupText(result), metadata };
}

describe('API Route Mode Separation - Property Tests', () => {
  /**
   * **Property 10: Mode Separation - Translate Only**
   * *For any* input in translate mode, the result should not include enhancement terms
   * **Validates: Requirements 5.1**
   */
  describe('Property 10: Mode Separation - Translate Only', () => {
    it('should not add enhancement terms in translate mode', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 5, maxLength: 100 })
            .filter(s => s.trim().length > 0 && !/<[^>]*>/.test(s)),
          fc.integer({ min: 1, max: 10000 }),
          async (text, seed) => {
            const { result, metadata } = await processRequest(text, 'translate', seed);
            
            // In translate mode, no enhancements should be applied
            expect(metadata.enhancementsApplied).toBeUndefined();
            expect(metadata.sceneType).toBeUndefined();
            expect(metadata.seed).toBeUndefined();
            expect(metadata.mode).toBe('translate');
          }
        ),
        { numRuns: 30 }
      );
    });
  });

  /**
   * **Property 11: Mode Separation - Enhance Only**
   * *For any* input in enhance mode, translation should not be performed
   * **Validates: Requirements 5.2**
   */
  describe('Property 11: Mode Separation - Enhance Only', () => {
    it('should not translate in enhance mode', async () => {
      await fc.assert(
        fc.asyncProperty(
          // Use English text to ensure no translation happens
          fc.constantFrom(
            'beautiful sunset over mountains',
            'sports car on highway',
            'portrait of a woman',
            'city skyline at night'
          ),
          fc.integer({ min: 1, max: 10000 }),
          async (text, seed) => {
            const { metadata } = await processRequest(text, 'enhance', seed);
            
            // In enhance mode, translation metadata should be default
            expect(metadata.wasTranslated).toBe(false);
            expect(metadata.translationMethod).toBe('none');
            expect(metadata.fallbackChain).toEqual([]);
            expect(metadata.mode).toBe('enhance');
            
            // Enhancement metadata should be present
            expect(metadata.seed).toBe(seed);
            expect(metadata.sceneType).toBeDefined();
            expect(metadata.enhancementsApplied).toBeDefined();
          }
        ),
        { numRuns: 20 }
      );
    });

    it('should apply enhancements deterministically', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(
            'beautiful sunset over mountains',
            'sports car on highway',
            'portrait of a woman'
          ),
          fc.integer({ min: 1, max: 10000 }),
          async (text, seed) => {
            // Same input and seed should produce same result
            const result1 = await processRequest(text, 'enhance', seed);
            const result2 = await processRequest(text, 'enhance', seed);
            
            expect(result1.result).toBe(result2.result);
            expect(result1.metadata.enhancementsApplied).toEqual(result2.metadata.enhancementsApplied);
          }
        ),
        { numRuns: 20 }
      );
    });
  });

  /**
   * **Property 12: Mode Separation - Translate Then Enhance**
   * *For any* input in translate_then_enhance mode, both operations should be performed
   * **Validates: Requirements 5.3**
   */
  describe('Property 12: Mode Separation - Translate Then Enhance', () => {
    it('should include both translation and enhancement metadata', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(
            'beautiful sunset',
            'sports car',
            'portrait photo'
          ),
          fc.integer({ min: 1, max: 10000 }),
          async (text, seed) => {
            const { metadata } = await processRequest(text, 'translate_then_enhance', seed);
            
            // Should have enhancement metadata
            expect(metadata.seed).toBe(seed);
            expect(metadata.sceneType).toBeDefined();
            expect(metadata.enhancementsApplied).toBeDefined();
            expect(metadata.mode).toBe('translate_then_enhance');
          }
        ),
        { numRuns: 20 }
      );
    });
  });
});

describe('API Route Metadata Completeness - Property Tests', () => {
  /**
   * **Property 6: Metadata Completeness**
   * *For any* valid request, the response should include all required metadata fields
   * **Validates: Requirements 3.1, 4.4**
   */
  describe('Property 6: Metadata Completeness', () => {
    it('should always include core metadata fields', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 5, maxLength: 100 })
            .filter(s => s.trim().length > 0 && !/<[^>]*>/.test(s)),
          fc.constantFrom('translate', 'enhance', 'translate_then_enhance') as fc.Arbitrary<TranslationMode>,
          fc.integer({ min: 1, max: 10000 }),
          async (text, mode, seed) => {
            const { metadata } = await processRequest(text, mode, seed);
            
            // Core fields should always be present
            expect(typeof metadata.wasTranslated).toBe('boolean');
            expect(typeof metadata.translationMethod).toBe('string');
            expect(Array.isArray(metadata.fallbackChain)).toBe(true);
            expect(Array.isArray(metadata.glossaryHits)).toBe(true);
            expect(metadata.mode).toBe(mode);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should include enhancement metadata when mode includes enhancement', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom('beautiful sunset', 'sports car', 'portrait'),
          fc.constantFrom('enhance', 'translate_then_enhance') as fc.Arbitrary<TranslationMode>,
          fc.integer({ min: 1, max: 10000 }),
          async (text, mode, seed) => {
            const { metadata } = await processRequest(text, mode, seed);
            
            // Enhancement fields should be present
            expect(metadata.seed).toBe(seed);
            expect(typeof metadata.sceneType).toBe('string');
            expect(Array.isArray(metadata.enhancementsApplied)).toBe(true);
          }
        ),
        { numRuns: 30 }
      );
    });

    it('should track fallback chain when translation is attempted', async () => {
      // Test with Turkish text that needs translation
      const turkishText = 'güzel gün batımı dağların üzerinde';
      
      const { metadata } = await processRequest(turkishText, 'translate', 1337);
      
      // Fallback chain should be populated
      expect(metadata.fallbackChain.length).toBeGreaterThan(0);
      // Translation method should be set
      expect(metadata.translationMethod).not.toBe('none');
    });
  });
});
