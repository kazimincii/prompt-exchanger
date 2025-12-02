/**
 * Property-Based Tests for Turkish Text Utilities
 * 
 * Feature: scene-translation-upgrade
 * Property 1: Turkish Character Preservation
 * Property 3: Turkish Language Detection
 * Validates: Requirements 1.1, 1.3
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  normalizeTurkish,
  isTurkish,
  turkishToAscii,
  turkishToLower,
  turkishToUpper,
  isTurkishChar,
  getTurkishChars,
  TURKISH_CHARS,
  TURKISH_STOP_WORDS,
} from '../turkish';

// Custom arbitrary for Turkish text
const turkishCharArb = fc.constantFrom(...TURKISH_CHARS.split(''));
const turkishWordArb = fc.constantFrom(...Array.from(TURKISH_STOP_WORDS));

describe('normalizeTurkish - Property 1: Turkish Character Preservation', () => {
  /**
   * Feature: scene-translation-upgrade, Property 1: Turkish Character Preservation
   * Validates: Requirements 1.1
   * 
   * For any Turkish text containing special characters, when processed through
   * the normalization pipeline, the output SHALL contain the same Turkish
   * characters without encoding corruption.
   */
  it('should preserve all Turkish characters after normalization', () => {
    fc.assert(
      fc.property(
        fc.array(turkishCharArb, { minLength: 1, maxLength: 20 }),
        fc.string(),
        (turkishChars, otherText) => {
          const input = otherText + turkishChars.join('') + otherText;
          const normalized = normalizeTurkish(input);
          
          // All Turkish characters should be preserved
          for (const char of turkishChars) {
            expect(normalized).toContain(char);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle empty and whitespace-only strings', () => {
    expect(normalizeTurkish('')).toBe('');
    expect(normalizeTurkish('   ')).toBe('');
    expect(normalizeTurkish('\t\n')).toBe('');
  });

  it('should trim whitespace while preserving content', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1 }), (str) => {
        const withWhitespace = `  ${str}  `;
        const normalized = normalizeTurkish(withWhitespace);
        
        expect(normalized).toBe(str.trim().normalize('NFC'));
      }),
      { numRuns: 100 }
    );
  });

  it('should produce NFC-normalized output', () => {
    fc.assert(
      fc.property(fc.string(), (str) => {
        const normalized = normalizeTurkish(str);
        
        // Output should be in NFC form
        expect(normalized).toBe(normalized.normalize('NFC'));
      }),
      { numRuns: 100 }
    );
  });
});

describe('isTurkish - Property 3: Turkish Language Detection', () => {
  /**
   * Feature: scene-translation-upgrade, Property 3: Turkish Language Detection
   * Validates: Requirements 1.3
   * 
   * For any text containing Turkish-specific characters or common Turkish words,
   * the isTurkish function SHALL return true.
   */
  it('should detect text with Turkish characters', () => {
    fc.assert(
      fc.property(
        turkishCharArb,
        fc.string(),
        (turkishChar, otherText) => {
          const text = otherText + turkishChar + otherText;
          expect(isTurkish(text)).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should detect text with Turkish stop words', () => {
    fc.assert(
      fc.property(turkishWordArb, (word) => {
        expect(isTurkish(word)).toBe(true);
        expect(isTurkish(`prefix ${word} suffix`)).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  it('should return false for ASCII-only English text', () => {
    const englishTexts = [
      'hello world',
      'the quick brown fox',
      'photography lighting composition',
      'red blue green yellow',
      '12345 numbers only',
    ];
    
    for (const text of englishTexts) {
      expect(isTurkish(text)).toBe(false);
    }
  });

  it('should return false for empty input', () => {
    expect(isTurkish('')).toBe(false);
    expect(isTurkish('   ')).toBe(false);
  });

  it('should handle mixed Turkish and English text', () => {
    fc.assert(
      fc.property(
        turkishCharArb,
        fc.string(),
        (turkishChar, englishText) => {
          const mixed = `English text ${turkishChar} more English`;
          expect(isTurkish(mixed)).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('turkishToAscii', () => {
  it('should convert all Turkish characters to ASCII equivalents', () => {
    const conversions: [string, string][] = [
      ['ç', 'c'], ['Ç', 'C'],
      ['ğ', 'g'], ['Ğ', 'G'],
      ['ı', 'i'], ['İ', 'I'],
      ['ö', 'o'], ['Ö', 'O'],
      ['ş', 's'], ['Ş', 'S'],
      ['ü', 'u'], ['Ü', 'U'],
    ];
    
    for (const [turkish, ascii] of conversions) {
      expect(turkishToAscii(turkish)).toBe(ascii);
    }
  });

  it('should preserve non-Turkish characters', () => {
    fc.assert(
      fc.property(
        fc.string().filter(s => !/[çğıöşüÇĞİÖŞÜ]/.test(s)),
        (str) => {
          expect(turkishToAscii(str)).toBe(str);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle mixed content', () => {
    expect(turkishToAscii('Türkçe text')).toBe('Turkce text');
    expect(turkishToAscii('İstanbul şehri')).toBe('Istanbul sehri');
  });
});

describe('turkishToLower', () => {
  it('should handle Turkish I/İ correctly', () => {
    expect(turkishToLower('İ')).toBe('i');
    expect(turkishToLower('I')).toBe('ı');
    expect(turkishToLower('İSTANBUL')).toBe('istanbul');
    expect(turkishToLower('IŞIK')).toBe('ışık');
  });

  it('should lowercase all characters', () => {
    fc.assert(
      fc.property(fc.string(), (str) => {
        const result = turkishToLower(str);
        // Result should not contain uppercase letters (except for edge cases)
        expect(result).toBe(result.toLowerCase().replace(/i/g, result.includes('İ') ? 'i' : result.charAt(result.indexOf('i'))));
      }),
      { numRuns: 50 }
    );
  });
});

describe('turkishToUpper', () => {
  it('should handle Turkish i/ı correctly', () => {
    expect(turkishToUpper('i')).toBe('İ');
    expect(turkishToUpper('ı')).toBe('I');
    expect(turkishToUpper('istanbul')).toBe('İSTANBUL');
    expect(turkishToUpper('ışık')).toBe('IŞIK');
  });
});

describe('isTurkishChar', () => {
  it('should return true for all Turkish characters', () => {
    for (const char of TURKISH_CHARS) {
      expect(isTurkishChar(char)).toBe(true);
    }
  });

  it('should return false for non-Turkish characters', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 1 }).filter(c => !TURKISH_CHARS.includes(c)),
        (char) => {
          expect(isTurkishChar(char)).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('getTurkishChars', () => {
  it('should find all Turkish characters in text', () => {
    fc.assert(
      fc.property(
        fc.array(turkishCharArb, { minLength: 1, maxLength: 10 }),
        fc.string(),
        (turkishChars, otherText) => {
          const uniqueChars = [...new Set(turkishChars)];
          const text = otherText + turkishChars.join('') + otherText;
          const found = getTurkishChars(text);
          
          // All unique Turkish chars should be found
          for (const char of uniqueChars) {
            expect(found).toContain(char);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return empty array for text without Turkish chars', () => {
    expect(getTurkishChars('hello world')).toEqual([]);
    expect(getTurkishChars('')).toEqual([]);
  });

  it('should not return duplicates', () => {
    const text = 'çççğğğşşş';
    const found = getTurkishChars(text);
    const unique = [...new Set(found)];
    
    expect(found.length).toBe(unique.length);
  });
});
