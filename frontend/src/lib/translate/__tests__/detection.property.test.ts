/**
 * Property-Based Tests for Detection
 * 
 * Feature: scene-translation-upgrade
 * Property 7: Brand Detection Accuracy
 * Validates: Requirements 3.3
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  detectSceneType,
  detectBrand,
  detectColor,
  detectAll,
  type SceneType,
} from '../detection';
import { CAR_BRANDS, MOTORCYCLE_BRANDS } from '../dictionaries';

// Get brand keys for testing
const carBrandKeys = Object.keys(CAR_BRANDS);
const motorcycleBrandKeys = Object.keys(MOTORCYCLE_BRANDS);
const allBrandKeys = [...carBrandKeys, ...motorcycleBrandKeys];

const carBrandArb = fc.constantFrom(...carBrandKeys);
const motorcycleBrandArb = fc.constantFrom(...motorcycleBrandKeys);

describe('detectBrand - Property 7: Brand Detection Accuracy', () => {
  /**
   * Feature: scene-translation-upgrade, Property 7: Brand Detection Accuracy
   * Validates: Requirements 3.3
   * 
   * For any text containing a known car brand name, the detectedBrand field
   * SHALL be populated with the correct brand name.
   */
  it('should detect all known car brands', () => {
    fc.assert(
      fc.property(carBrandArb, fc.string(), (brandKey, prefix) => {
        const text = `${prefix} ${brandKey} ${prefix}`;
        const result = detectBrand(text);
        
        expect(result.brand).not.toBeNull();
        expect(result.brandKey).toBe(brandKey);
        expect(result.isMotorcycle).toBe(false);
      }),
      { numRuns: 100 }
    );
  });

  it('should detect all known motorcycle brands', () => {
    // Filter out brands that conflict with car brands (e.g., bmw motorrad vs bmw)
    const nonConflictingMotorcycleBrands = motorcycleBrandKeys.filter(
      key => !carBrandKeys.some(carKey => key.includes(carKey) || carKey.includes(key))
    );
    
    if (nonConflictingMotorcycleBrands.length === 0) {
      // Skip if all motorcycle brands conflict
      return;
    }
    
    const nonConflictingArb = fc.constantFrom(...nonConflictingMotorcycleBrands);
    
    fc.assert(
      fc.property(nonConflictingArb, fc.string(), (brandKey, prefix) => {
        const text = `${prefix} ${brandKey} ${prefix}`;
        const result = detectBrand(text);
        
        expect(result.brand).not.toBeNull();
        expect(result.brandKey).toBe(brandKey);
        expect(result.isMotorcycle).toBe(true);
      }),
      { numRuns: 50 }
    );
  });

  it('should return correct brand info', () => {
    fc.assert(
      fc.property(carBrandArb, (brandKey) => {
        const result = detectBrand(brandKey);
        const expectedBrand = CAR_BRANDS[brandKey];
        
        expect(result.brand?.fullName).toBe(expectedBrand.fullName);
        expect(result.brand?.latestModel).toBe(expectedBrand.latestModel);
        expect(result.brand?.year).toBe(expectedBrand.year);
      }),
      { numRuns: 100 }
    );
  });

  it('should return null for unknown brands', () => {
    const unknownBrands = ['xyzcar', 'unknownbrand', 'notacar123'];
    
    for (const brand of unknownBrands) {
      const result = detectBrand(brand);
      expect(result.brand).toBeNull();
      expect(result.brandKey).toBeNull();
    }
  });

  it('should handle empty input', () => {
    const result = detectBrand('');
    expect(result.brand).toBeNull();
    expect(result.brandKey).toBeNull();
  });

  it('should be case-insensitive', () => {
    const result1 = detectBrand('ferrari');
    const result2 = detectBrand('FERRARI');
    const result3 = detectBrand('Ferrari');
    
    expect(result1.brand?.fullName).toBe(result2.brand?.fullName);
    expect(result2.brand?.fullName).toBe(result3.brand?.fullName);
  });
});

describe('detectSceneType', () => {
  const sceneTypes: SceneType[] = ['automotive', 'landscape', 'urban', 'night', 'portrait', 'general'];
  
  it('should return valid scene type', () => {
    fc.assert(
      fc.property(fc.string(), (text) => {
        const result = detectSceneType(text);
        expect(sceneTypes).toContain(result);
      }),
      { numRuns: 100 }
    );
  });

  it('should detect night scenes', () => {
    const nightKeywords = ['gece', 'night', 'karanlık', 'neon', 'moonlight'];
    
    for (const keyword of nightKeywords) {
      expect(detectSceneType(keyword)).toBe('night');
    }
  });

  it('should detect urban scenes', () => {
    const urbanKeywords = ['şehir', 'city', 'sokak', 'street', 'gökdelen'];
    
    for (const keyword of urbanKeywords) {
      expect(detectSceneType(keyword)).toBe('urban');
    }
  });

  it('should detect landscape scenes', () => {
    const landscapeKeywords = ['dağ', 'mountain', 'orman', 'forest', 'deniz'];
    
    for (const keyword of landscapeKeywords) {
      expect(detectSceneType(keyword)).toBe('landscape');
    }
  });

  it('should detect automotive scenes from brand names', () => {
    fc.assert(
      fc.property(carBrandArb, (brandKey) => {
        const result = detectSceneType(brandKey);
        expect(result).toBe('automotive');
      }),
      { numRuns: 50 }
    );
  });

  it('should return general for unknown content', () => {
    expect(detectSceneType('xyzabc123')).toBe('general');
    expect(detectSceneType('')).toBe('general');
  });
});

describe('detectColor', () => {
  it('should detect Turkish color names', () => {
    const turkishColors = ['kırmızı', 'mavi', 'siyah', 'beyaz', 'sarı', 'yeşil'];
    
    for (const color of turkishColors) {
      const result = detectColor(color);
      expect(result).not.toBeNull();
    }
  });

  it('should detect English color names', () => {
    const englishColors = ['red', 'blue', 'black', 'white', 'yellow', 'green'];
    
    for (const color of englishColors) {
      const result = detectColor(color);
      expect(result).not.toBeNull();
    }
  });

  it('should return null for unknown colors', () => {
    expect(detectColor('xyzcolor')).toBeNull();
    expect(detectColor('')).toBeNull();
  });

  it('should be case-insensitive', () => {
    expect(detectColor('RED')).toBe(detectColor('red'));
    expect(detectColor('Blue')).toBe(detectColor('blue'));
  });
});

describe('detectAll', () => {
  it('should return all detection fields', () => {
    fc.assert(
      fc.property(fc.string(), (text) => {
        const result = detectAll(text);
        
        expect(result).toHaveProperty('sceneType');
        expect(result).toHaveProperty('detectedBrand');
        expect(result).toHaveProperty('detectedModel');
        expect(result).toHaveProperty('detectedColor');
        expect(result).toHaveProperty('isMotorcycle');
      }),
      { numRuns: 100 }
    );
  });

  it('should detect brand and model together', () => {
    fc.assert(
      fc.property(carBrandArb, (brandKey) => {
        const result = detectAll(brandKey);
        const expectedBrand = CAR_BRANDS[brandKey];
        
        expect(result.detectedBrand).toBe(expectedBrand.fullName);
        expect(result.detectedModel).toBe(expectedBrand.latestModel);
      }),
      { numRuns: 100 }
    );
  });

  it('should detect multiple attributes', () => {
    const text = 'kırmızı ferrari gece şehir';
    const result = detectAll(text);
    
    expect(result.detectedBrand).toBe('Ferrari');
    expect(result.detectedColor).not.toBeNull();
    expect(result.sceneType).toBe('night'); // night takes precedence
  });
});
