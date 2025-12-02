/**
 * Scene and Brand Detection
 * 
 * Detects scene types and car/motorcycle brands from text.
 */

import { CAR_BRANDS, MOTORCYCLE_BRANDS, type CarBrandInfo } from './dictionaries';

/**
 * Scene types for enhancement selection
 */
export type SceneType = 'automotive' | 'landscape' | 'urban' | 'night' | 'portrait' | 'general';

/**
 * Brand detection result
 */
export interface BrandDetectionResult {
  brand: CarBrandInfo | null;
  brandKey: string | null;
  isMotorcycle: boolean;
}

/**
 * Scene detection patterns
 */
const SCENE_PATTERNS: Record<SceneType, RegExp> = {
  night: /gece|night|karanlık|neon|ay ışığı|moonlight|midnight|geceyarısı/i,
  urban: /şehir|city|sokak|street|cadde|avenue|gökdelen|skyscraper|urban|metropol|bina|building/i,
  landscape: /dağ|mountain|orman|forest|deniz|sea|ocean|manzara|landscape|doğa|nature|göl|lake|nehir|river|çöl|desert/i,
  portrait: /portre|portrait|yüz|face|kişi|person|kadın|woman|erkek|man|model/i,
  automotive: /araba|car|otomobil|automobile|motosiklet|motorcycle|motor|vehicle|araç/i,
  general: /.*/,
};

/**
 * Detects the scene type from text.
 * Returns the most specific matching scene type.
 * 
 * @param text - The text to analyze
 * @returns The detected scene type
 */
export function detectSceneType(text: string): SceneType {
  if (!text) return 'general';
  
  const lowerText = text.toLowerCase();
  
  // Check in order of specificity
  if (SCENE_PATTERNS.night.test(lowerText)) return 'night';
  if (SCENE_PATTERNS.urban.test(lowerText)) return 'urban';
  if (SCENE_PATTERNS.landscape.test(lowerText)) return 'landscape';
  if (SCENE_PATTERNS.portrait.test(lowerText)) return 'portrait';
  if (SCENE_PATTERNS.automotive.test(lowerText)) return 'automotive';
  
  // Check for car brands
  const brandResult = detectBrand(text);
  if (brandResult.brand) return 'automotive';
  
  return 'general';
}

/**
 * Detects car or motorcycle brand from text.
 * 
 * @param text - The text to analyze
 * @returns Brand detection result
 */
export function detectBrand(text: string): BrandDetectionResult {
  if (!text) {
    return { brand: null, brandKey: null, isMotorcycle: false };
  }
  
  const lowerText = text.toLowerCase();
  
  // Check car brands first (more common)
  for (const [key, info] of Object.entries(CAR_BRANDS)) {
    if (lowerText.includes(key)) {
      return { brand: info, brandKey: key, isMotorcycle: false };
    }
  }
  
  // Check motorcycle brands
  for (const [key, info] of Object.entries(MOTORCYCLE_BRANDS)) {
    if (lowerText.includes(key)) {
      return { brand: info, brandKey: key, isMotorcycle: true };
    }
  }
  
  return { brand: null, brandKey: null, isMotorcycle: false };
}

/**
 * Detects color from text.
 * 
 * @param text - The text to analyze
 * @returns Detected color or null
 */
export function detectColor(text: string): string | null {
  if (!text) return null;
  
  const lowerText = text.toLowerCase();
  
  const colorMap: Record<string, string> = {
    'kırmızı': 'Rosso Corsa red',
    'mavi': 'deep metallic blue',
    'siyah': 'glossy jet black',
    'beyaz': 'pearl white',
    'sarı': 'racing yellow',
    'yeşil': 'British racing green',
    'turuncu': 'vibrant orange',
    'gri': 'nardo gray',
    'gümüş': 'liquid silver',
    'altın': 'champagne gold',
    'mor': 'ultraviolet purple',
    'red': 'Rosso Corsa red',
    'blue': 'deep metallic blue',
    'black': 'glossy jet black',
    'white': 'pearl white',
    'yellow': 'racing yellow',
    'green': 'British racing green',
    'orange': 'vibrant orange',
    'gray': 'nardo gray',
    'silver': 'liquid silver',
    'gold': 'champagne gold',
    'purple': 'ultraviolet purple',
  };
  
  for (const [key, value] of Object.entries(colorMap)) {
    if (lowerText.includes(key)) {
      return value;
    }
  }
  
  return null;
}

/**
 * Gets all detected metadata from text.
 */
export interface DetectionMetadata {
  sceneType: SceneType;
  detectedBrand: string | null;
  detectedModel: string | null;
  detectedColor: string | null;
  isMotorcycle: boolean;
}

export function detectAll(text: string): DetectionMetadata {
  const brandResult = detectBrand(text);
  const color = detectColor(text);
  const sceneType = detectSceneType(text);
  
  return {
    sceneType,
    detectedBrand: brandResult.brand?.fullName || null,
    detectedModel: brandResult.brand?.latestModel || null,
    detectedColor: color,
    isMotorcycle: brandResult.isMotorcycle,
  };
}
