/**
 * Property-Based Tests for Cleanup Pipeline
 * 
 * Feature: scene-translation-upgrade
 * Property 14: HTML/JS Sanitization
 * Property 15: Unicode Normalization
 * Validates: Requirements 7.2, 7.4
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  sanitizeInput,
  normalizeUnicode,
  cleanupText,
  fullCleanup,
  validateLength,
  removeDuplicateWords,
  removeDuplicateTerms,
} from '../cleanup';

describe('sanitizeInput - Property 14: HTML/JS Sanitization', () => {
  /**
   * Feature: scene-translation-upgrade, Property 14: HTML/JS Sanitization
   * Validates: Requirements 7.2
   * 
   * For any input text containing HTML tags or JavaScript code,
   * the sanitized output SHALL not contain executable code.
   */
  it('should remove all HTML tags', () => {
    const htmlTags = ['<script>', '<div>', '<span>', '<a href="x">', '<img src="x">', '<iframe>'];
    
    fc.assert(
      fc.property(
        fc.constantFrom(...htmlTags),
        fc.string().filter(s => !/<|>/.test(s)), // Filter out strings with < or >
        (tag, content) => {
          const input = `${tag}${content}</div>`;
          const result = sanitizeInput(input);
          
          // After sanitization, no HTML tags should remain
          expect(result).not.toMatch(/<[^>]*>/);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should remove javascript: URLs', () => {
    fc.assert(
      fc.property(fc.string(), (code) => {
        const input = `javascript:${code}`;
        const result = sanitizeInput(input);
        
        expect(result.toLowerCase()).not.toContain('javascript:');
      }),
      { numRuns: 100 }
    );
  });

  it('should remove event handlers', () => {
    const handlers = ['onclick', 'onerror', 'onload', 'onmouseover'];
    
    fc.assert(
      fc.property(
        fc.constantFrom(...handlers),
        fc.string(),
        (handler, code) => {
          const input = `${handler}="alert('${code}')"`;
          const result = sanitizeInput(input);
          
          expect(result.toLowerCase()).not.toMatch(/on\w+\s*=/);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should remove data: URLs', () => {
    fc.assert(
      fc.property(fc.string(), (content) => {
        const input = `data:text/html,${content}`;
        const result = sanitizeInput(input);
        
        expect(result.toLowerCase()).not.toContain('data:');
      }),
      { numRuns: 100 }
    );
  });

  it('should preserve safe text content', () => {
    fc.assert(
      fc.property(
        fc.string().filter(s => !/<|>|javascript:|data:|on\w+=/.test(s)),
        (safeText) => {
          const result = sanitizeInput(safeText);
          // Safe text should be mostly preserved (HTML entities might be removed)
          expect(result.length).toBeLessThanOrEqual(safeText.length);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle empty input', () => {
    expect(sanitizeInput('')).toBe('');
  });
});

describe('normalizeUnicode - Property 15: Unicode Normalization', () => {
  /**
   * Feature: scene-translation-upgrade, Property 15: Unicode Normalization
   * Validates: Requirements 7.4
   * 
   * For any two strings that are canonically equivalent but use different
   * Unicode representations, after NFC normalization they SHALL produce
   * identical output.
   */
  it('should produce NFC-normalized output', () => {
    fc.assert(
      fc.property(fc.string(), (str) => {
        const result = normalizeUnicode(str);
        
        // Result should be in NFC form
        expect(result).toBe(result.normalize('NFC'));
      }),
      { numRuns: 100 }
    );
  });

  it('should normalize equivalent Unicode representations', () => {
    // é can be represented as single char (U+00E9) or e + combining accent (U+0065 U+0301)
    const singleChar = '\u00E9'; // é
    const combined = '\u0065\u0301'; // e + combining acute accent
    
    const result1 = normalizeUnicode(singleChar);
    const result2 = normalizeUnicode(combined);
    
    expect(result1).toBe(result2);
  });

  it('should handle empty input', () => {
    expect(normalizeUnicode('')).toBe('');
  });

  it('should be idempotent', () => {
    fc.assert(
      fc.property(fc.string(), (str) => {
        const once = normalizeUnicode(str);
        const twice = normalizeUnicode(once);
        
        expect(once).toBe(twice);
      }),
      { numRuns: 100 }
    );
  });
});

describe('cleanupText - Deterministic Cleanup', () => {
  it('should be deterministic (same input = same output)', () => {
    fc.assert(
      fc.property(fc.string(), (str) => {
        const result1 = cleanupText(str);
        const result2 = cleanupText(str);
        
        expect(result1).toBe(result2);
      }),
      { numRuns: 100 }
    );
  });

  it('should trim whitespace', () => {
    fc.assert(
      fc.property(fc.string(), (str) => {
        const withWhitespace = `  ${str}  `;
        const result = cleanupText(withWhitespace);
        
        expect(result).not.toMatch(/^\s/);
        expect(result).not.toMatch(/\s$/);
      }),
      { numRuns: 100 }
    );
  });

  it('should collapse multiple spaces', () => {
    fc.assert(
      fc.property(fc.string(), (str) => {
        const withMultipleSpaces = str.replace(/./g, c => c + '   ');
        const result = cleanupText(withMultipleSpaces);
        
        expect(result).not.toMatch(/  /);
      }),
      { numRuns: 100 }
    );
  });

  it('should fix comma spacing', () => {
    const result = cleanupText('word1,word2 , word3  ,  word4');
    expect(result).toBe('Word1, word2, word3, word4');
  });

  it('should remove leading and trailing commas', () => {
    const result = cleanupText(',,,word1, word2,,,');
    expect(result).toBe('Word1, word2');
  });

  it('should capitalize first letter', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter(s => /[a-z]/i.test(s)),
        (str) => {
          const result = cleanupText(str);
          if (result.length > 0 && /[a-z]/i.test(result.charAt(0))) {
            expect(result.charAt(0)).toBe(result.charAt(0).toUpperCase());
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle empty input', () => {
    expect(cleanupText('')).toBe('');
  });
});

describe('validateLength - Property 13: Input Length Validation', () => {
  /**
   * Feature: scene-translation-upgrade, Property 13: Input Length Validation
   * Validates: Requirements 6.4, 7.1
   * 
   * For any input text exceeding 8000 characters, the API SHALL return
   * an error response without processing the text.
   */
  it('should reject text exceeding max length', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 8001, max: 10000 }),
        (length) => {
          const text = 'a'.repeat(length);
          const result = validateLength(text);
          
          expect(result.valid).toBe(false);
          expect(result.error).toContain('exceeds maximum length');
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should accept text within max length', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 8000 }),
        (length) => {
          const text = 'a'.repeat(length);
          const result = validateLength(text);
          
          expect(result.valid).toBe(true);
          expect(result.error).toBeUndefined();
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should reject empty text', () => {
    const result = validateLength('');
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Text is required');
  });

  it('should respect custom max length', () => {
    const text = 'a'.repeat(100);
    
    expect(validateLength(text, 50).valid).toBe(false);
    expect(validateLength(text, 100).valid).toBe(true);
    expect(validateLength(text, 200).valid).toBe(true);
  });
});

describe('removeDuplicateWords', () => {
  it('should remove duplicate words', () => {
    expect(removeDuplicateWords('hello hello world world')).toBe('hello world');
  });

  it('should preserve order', () => {
    expect(removeDuplicateWords('c b a c b a')).toBe('c b a');
  });

  it('should be case-insensitive', () => {
    expect(removeDuplicateWords('Hello HELLO hello')).toBe('Hello');
  });

  it('should handle empty input', () => {
    expect(removeDuplicateWords('')).toBe('');
  });
});

describe('removeDuplicateTerms', () => {
  it('should remove duplicate comma-separated terms', () => {
    expect(removeDuplicateTerms('term1, term2, term1, term3')).toBe('term1, term2, term3');
  });

  it('should preserve order', () => {
    expect(removeDuplicateTerms('c, b, a, c, b')).toBe('c, b, a');
  });

  it('should be case-insensitive', () => {
    expect(removeDuplicateTerms('Hello, HELLO, hello')).toBe('Hello');
  });

  it('should handle empty input', () => {
    expect(removeDuplicateTerms('')).toBe('');
  });
});

describe('fullCleanup', () => {
  it('should combine sanitization and cleanup', () => {
    const input = '<script>alert("xss")</script>  hello,  world  ';
    const result = fullCleanup(input);
    
    expect(result).not.toContain('<');
    expect(result).not.toContain('>');
    expect(result).not.toMatch(/  /);
    expect(result.charAt(0)).toBe(result.charAt(0).toUpperCase());
  });

  it('should be deterministic', () => {
    fc.assert(
      fc.property(fc.string(), (str) => {
        const result1 = fullCleanup(str);
        const result2 = fullCleanup(str);
        
        expect(result1).toBe(result2);
      }),
      { numRuns: 100 }
    );
  });
});
