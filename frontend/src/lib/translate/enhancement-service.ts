/**
 * Enhancement Service
 * 
 * Provides deterministic prompt enhancement based on scene type.
 * Uses hash-based selection instead of Math.random for reproducibility.
 */

import { fnv1aHash, stableSelect, createSeed } from './utils';
import { cleanupText, removeDuplicateTerms } from './cleanup';
import { detectSceneType, detectAll, type SceneType, type DetectionMetadata } from './detection';

/**
 * Enhancement templates by scene type
 */
const ENHANCEMENTS: Record<SceneType, {
  quality: string[];
  lighting: string[];
  composition: string[];
  details: string[];
  atmosphere: string[];
}> = {
  automotive: {
    quality: ['8K UHD resolution', 'hyperrealistic render', 'photorealistic quality'],
    lighting: ['dramatic studio lighting', 'three-point lighting setup', 'rim lighting highlights'],
    composition: ['professional automotive photography', 'dynamic composition', 'perfect framing'],
    details: ['intricate mechanical details', 'visible carbon fiber weave', 'gleaming paint finish'],
    atmosphere: ['showroom quality', 'magazine cover worthy', 'award-winning photography'],
  },
  landscape: {
    quality: ['stunning 8K resolution', 'National Geographic quality', 'breathtaking detail'],
    lighting: ['golden hour sunlight', 'dramatic sky colors', 'volumetric god rays'],
    composition: ['epic wide-angle shot', 'rule of thirds', 'leading lines'],
    details: ['crystal clear sharpness', 'rich textures', 'vibrant natural colors'],
    atmosphere: ['awe-inspiring vista', 'pristine wilderness', 'untouched nature'],
  },
  urban: {
    quality: ['ultra-high resolution', 'crystal clear detail', 'professional cityscape'],
    lighting: ['neon reflections', 'ambient city glow', 'dramatic urban lighting'],
    composition: ['architectural photography', 'symmetrical framing', 'urban geometry'],
    details: ['reflective surfaces', 'glass and steel textures', 'city light bokeh'],
    atmosphere: ['bustling metropolis', 'modern urban jungle', 'city that never sleeps'],
  },
  night: {
    quality: ['low-light mastery', 'clean high ISO', 'sharp night photography'],
    lighting: ['neon light reflections', 'dramatic shadows', 'ambient street lighting'],
    composition: ['moody night scene', 'cinematic framing', 'noir aesthetic'],
    details: ['light trails', 'wet street reflections', 'glowing signage'],
    atmosphere: ['mysterious night mood', 'urban noir', 'after dark ambiance'],
  },
  portrait: {
    quality: ['studio quality', 'professional portrait', 'magazine cover quality'],
    lighting: ['soft diffused lighting', 'Rembrandt lighting', 'beauty lighting'],
    composition: ['rule of thirds', 'shallow depth of field', 'perfect framing'],
    details: ['skin texture detail', 'catchlights in eyes', 'hair detail'],
    atmosphere: ['intimate mood', 'professional studio', 'editorial style'],
  },
  general: {
    quality: ['high resolution', 'professional quality', 'detailed'],
    lighting: ['natural lighting', 'balanced exposure', 'soft shadows'],
    composition: ['well composed', 'balanced framing', 'clear focus'],
    details: ['fine details', 'sharp focus', 'rich colors'],
    atmosphere: ['pleasing aesthetic', 'professional look', 'polished finish'],
  },
};

/**
 * Enhancement result
 */
export interface EnhancementResult {
  enhancedText: string;
  addedEnhancements: string[];
  sceneType: SceneType;
  metadata: DetectionMetadata;
}

/**
 * Selects enhancements deterministically based on text hash.
 * 
 * @param text - The input text
 * @param sceneType - The detected scene type
 * @param seed - Seed for deterministic selection
 * @returns Array of selected enhancements
 */
function selectEnhancements(
  text: string,
  sceneType: SceneType,
  seed: number
): string[] {
  const enhancements = ENHANCEMENTS[sceneType];
  const hash = createSeed(text, seed);
  const selected: string[] = [];
  const lowerText = text.toLowerCase();
  
  // Select one from each category deterministically
  const categories = ['quality', 'lighting', 'composition', 'details', 'atmosphere'] as const;
  
  for (let i = 0; i < categories.length; i++) {
    const category = categories[i];
    const options = enhancements[category];
    const enhancement = stableSelect(options, hash, i);
    
    // Only add if not already in text
    if (!lowerText.includes(enhancement.toLowerCase())) {
      selected.push(enhancement);
    }
  }
  
  // Limit to 4 enhancements max
  return selected.slice(0, 4);
}

/**
 * Enhances a prompt with scene-appropriate terms.
 * Uses deterministic selection based on input hash.
 * 
 * @param text - The text to enhance
 * @param seed - Optional seed for reproducibility (default: 1337)
 * @returns Enhancement result
 */
export function enhance(text: string, seed: number = 1337): EnhancementResult {
  if (!text) {
    return {
      enhancedText: '',
      addedEnhancements: [],
      sceneType: 'general',
      metadata: {
        sceneType: 'general',
        detectedBrand: null,
        detectedModel: null,
        detectedColor: null,
        isMotorcycle: false,
      },
    };
  }
  
  // Detect scene type and metadata
  const metadata = detectAll(text);
  const sceneType = metadata.sceneType;
  
  // Select enhancements deterministically
  const enhancements = selectEnhancements(text, sceneType, seed);
  
  // Build enhanced text
  let enhancedText = text;
  
  if (enhancements.length > 0) {
    enhancedText = `${text}, ${enhancements.join(', ')}`;
  }
  
  // Clean up the result
  enhancedText = cleanupText(enhancedText);
  enhancedText = removeDuplicateTerms(enhancedText);
  
  return {
    enhancedText,
    addedEnhancements: enhancements,
    sceneType,
    metadata,
  };
}

/**
 * Enhances text only if it doesn't already have quality terms.
 * 
 * @param text - The text to enhance
 * @param seed - Optional seed for reproducibility
 * @returns Enhancement result
 */
export function enhanceIfNeeded(text: string, seed: number = 1337): EnhancementResult {
  // Check if text already has quality indicators
  const qualityIndicators = [
    '8k', '4k', 'hd', 'resolution', 'detailed', 'professional',
    'cinematic', 'photorealistic', 'hyperrealistic', 'quality'
  ];
  
  const lowerText = text.toLowerCase();
  const hasQuality = qualityIndicators.some(q => lowerText.includes(q));
  
  if (hasQuality) {
    const metadata = detectAll(text);
    return {
      enhancedText: cleanupText(text),
      addedEnhancements: [],
      sceneType: metadata.sceneType,
      metadata,
    };
  }
  
  return enhance(text, seed);
}

/**
 * Gets available enhancements for a scene type.
 * Useful for UI display.
 */
export function getAvailableEnhancements(sceneType: SceneType): typeof ENHANCEMENTS[SceneType] {
  return ENHANCEMENTS[sceneType];
}
