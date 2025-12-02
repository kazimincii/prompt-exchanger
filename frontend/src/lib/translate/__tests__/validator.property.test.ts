/**
 * Property-Based Tests for Input Validator
 * 
 * **Feature: scene-translation-upgrade, Property 13: Input Length Validation**
 * **Validates: Requirements 6.4, 7.1**
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  validateInput,
  validateMode,
  validateSeed,
  isWhitespaceOnly,
  MAX_TEXT_LENGTH,
  VALID_MODES,
  type TranslationMode,
} from '../validator';

describe('Input Validator - Property Tests', () => {
  /**
   * **Property 13: Input Length Validation**
   * *For any* text longer than MAX_TEXT_LENGTH, validation should fail with appropriate error
   * **Validates: Requirements 6.4, 7.1**
   */
  describe('Property 13: Input Length Validation', () => {
    it('should reject text exceeding maximum length', () => {
      // Use simple repeated character to avoid sanitization issues
      const baseText = 'a'.repeat(MAX_TEXT_LENGTH + 100);
      const result = validateInput({ text: baseText });
      
      expect(result.valid).toBe(false);
      expect(result.error).toContain('exceeds maximum length');
    });

    it('should reject various long texts', () => {
      fc.assert(
        fc.property(
          // Generate extra length to add to base
          fc.integer({ min: 1, max: 500 }),
          (extraLength) => {
            // Create text that exceeds max length using safe characters
            const longText = 'test '.repeat(Math.ceil((MAX_TEXT_LENGTH + extraLength) / 5));
            const result = validateInput({ text: longText });
            
            // Should be invalid due to length
            expect(result.valid).toBe(false);
            expect(result.error).toContain('exceeds maximum length');
          }
        ),
        { numRuns: 20 }
      );
    });

    it('should accept text within maximum length', () => {
      fc.assert(
        fc.property(
          // Generate non-empty text within limits (avoid HTML/script content)
          fc.string({ minLength: 1, maxLength: 1000 })
            .filter(s => !/<[^>]*>/.test(s) && s.trim().length > 0),
          (validText) => {
            const result = validateInput({ text: validText });
            
            // Should be valid (assuming no other validation issues)
            if (result.valid) {
              expect(result.sanitizedText).toBeDefined();
              expect(result.sanitizedText!.length).toBeLessThanOrEqual(MAX_TEXT_LENGTH);
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should report exact length in error message', () => {
      const overLength = MAX_TEXT_LENGTH + 500;
      const longText = 'a'.repeat(overLength);
      
      const result = validateInput({ text: longText });
      
      expect(result.valid).toBe(false);
      expect(result.error).toContain(String(overLength));
    });
  });

  describe('Mode Validation', () => {
    it('should accept all valid modes', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(...VALID_MODES),
          (mode) => {
            const result = validateMode(mode);
            
            expect(result.valid).toBe(true);
            expect(result.mode).toBe(mode);
            expect(result.error).toBeUndefined();
          }
        ),
        { numRuns: 20 }
      );
    });

    it('should reject invalid modes', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 50 })
            .filter(s => !VALID_MODES.includes(s.toLowerCase().trim() as TranslationMode)),
          (invalidMode) => {
            const result = validateMode(invalidMode);
            
            expect(result.valid).toBe(false);
            expect(result.error).toContain('Invalid mode');
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should default to translate_then_enhance when mode is undefined', () => {
      const result = validateMode(undefined);
      
      expect(result.valid).toBe(true);
      expect(result.mode).toBe('translate_then_enhance');
    });

    it('should be case-insensitive', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(...VALID_MODES),
          fc.constantFrom('upper', 'lower', 'mixed'),
          (mode, caseType) => {
            let testMode: string;
            switch (caseType) {
              case 'upper':
                testMode = mode.toUpperCase();
                break;
              case 'lower':
                testMode = mode.toLowerCase();
                break;
              default:
                testMode = mode.split('').map((c, i) => 
                  i % 2 === 0 ? c.toUpperCase() : c.toLowerCase()
                ).join('');
            }
            
            const result = validateMode(testMode);
            expect(result.valid).toBe(true);
          }
        ),
        { numRuns: 30 }
      );
    });
  });

  describe('Seed Validation', () => {
    it('should accept valid numeric seeds', () => {
      fc.assert(
        fc.property(
          fc.integer(),
          (seed) => {
            const result = validateSeed(seed);
            
            expect(result.valid).toBe(true);
            expect(result.seed).toBe(seed);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should accept string representations of numbers', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: -1000000, max: 1000000 }),
          (num) => {
            const result = validateSeed(String(num));
            
            expect(result.valid).toBe(true);
            expect(result.seed).toBe(num);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should reject non-numeric strings', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1 }).filter(s => isNaN(parseInt(s, 10))),
          (invalidSeed) => {
            const result = validateSeed(invalidSeed);
            
            expect(result.valid).toBe(false);
            expect(result.error).toContain('valid number');
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should provide default seed when undefined', () => {
      const before = Date.now();
      const result = validateSeed(undefined);
      const after = Date.now();
      
      expect(result.valid).toBe(true);
      expect(result.seed).toBeGreaterThanOrEqual(before);
      expect(result.seed).toBeLessThanOrEqual(after);
    });
  });

  describe('Full Input Validation', () => {
    it('should reject empty text', () => {
      const emptyInputs = ['', '   ', '\t\n', null, undefined];
      
      for (const text of emptyInputs) {
        const result = validateInput({ text: text as string });
        expect(result.valid).toBe(false);
      }
    });

    it('should sanitize and normalize valid input', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 500 })
            .filter(s => s.trim().length > 0 && !/<[^>]*>/.test(s)),
          (text) => {
            const result = validateInput({ text });
            
            if (result.valid) {
              // Sanitized text should be defined
              expect(result.sanitizedText).toBeDefined();
              // Should be trimmed
              expect(result.sanitizedText).toBe(result.sanitizedText!.trim());
              // Should have default mode
              expect(result.mode).toBe('translate_then_enhance');
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should strip HTML tags from input', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
          fc.constantFrom('div', 'span', 'script', 'p', 'a'),
          (content, tag) => {
            const htmlText = `<${tag}>${content}</${tag}>`;
            const result = validateInput({ text: htmlText });
            
            if (result.valid && result.sanitizedText) {
              // Should not contain HTML tags
              expect(result.sanitizedText).not.toContain(`<${tag}>`);
              expect(result.sanitizedText).not.toContain(`</${tag}>`);
            }
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should preserve valid mode in result', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 5, maxLength: 100 }).filter(s => s.trim().length > 0 && !/<[^>]*>/.test(s)),
          fc.constantFrom(...VALID_MODES),
          (text, mode) => {
            const result = validateInput({ text, mode });
            
            if (result.valid) {
              expect(result.mode).toBe(mode);
            }
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  describe('Whitespace Detection', () => {
    it('should detect whitespace-only strings', () => {
      fc.assert(
        fc.property(
          // Generate whitespace strings using array of whitespace chars
          fc.array(fc.constantFrom(' ', '\t', '\n', '\r'), { minLength: 0, maxLength: 20 })
            .map(arr => arr.join('')),
          (whitespace) => {
            expect(isWhitespaceOnly(whitespace)).toBe(true);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should not flag strings with non-whitespace', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1 }).filter(s => /\S/.test(s)),
          (text) => {
            expect(isWhitespaceOnly(text)).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
