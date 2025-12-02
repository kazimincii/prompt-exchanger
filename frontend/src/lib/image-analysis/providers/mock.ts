/**
 * Mock Fallback Provider for Image Analysis
 * 
 * Provides deterministic mock analysis when external providers fail.
 * Uses hash-based selection for consistent results.
 * 
 * @module image-analysis/providers/mock
 */

import {
  AnalysisProvider,
  AnalysisOptions,
  AnalysisResult,
  ProviderState
} from './types';
import { fnv1aHash, stableSelect } from '../hash';

// Category templates for mock analysis
const CATEGORIES = ['portrait', 'landscape', 'product', 'abstract', 'architecture', 'nature'];

const SCENES: Record<string, string[]> = {
  portrait: ['studio portrait', 'outdoor portrait', 'environmental portrait', 'headshot'],
  landscape: ['mountain vista', 'coastal scene', 'forest clearing', 'urban skyline'],
  product: ['product showcase', 'lifestyle shot', 'flat lay', 'detail shot'],
  abstract: ['geometric patterns', 'fluid forms', 'light play', 'texture study'],
  architecture: ['modern building', 'historic structure', 'interior space', 'urban detail'],
  nature: ['wildlife scene', 'botanical study', 'natural texture', 'weather phenomenon']
};

const SUBJECTS: Record<string, string[][]> = {
  portrait: [['person', 'face'], ['model', 'expression'], ['individual', 'pose']],
  landscape: [['mountains', 'sky'], ['ocean', 'horizon'], ['trees', 'path']],
  product: [['item', 'surface'], ['object', 'background'], ['merchandise', 'props']],
  abstract: [['shapes', 'colors'], ['lines', 'forms'], ['patterns', 'textures']],
  architecture: [['building', 'structure'], ['facade', 'windows'], ['interior', 'space']],
  nature: [['animal', 'habitat'], ['plant', 'environment'], ['element', 'setting']]
};

const LIGHTING_OPTIONS = ['natural light', 'studio lighting', 'golden hour', 'dramatic shadows', 'soft diffused', 'high contrast'];
const MOOD_OPTIONS = ['serene', 'energetic', 'mysterious', 'joyful', 'contemplative', 'dramatic'];
const COMPOSITION_OPTIONS = ['rule of thirds', 'centered', 'diagonal', 'symmetrical', 'leading lines', 'frame within frame'];
const STYLE_OPTIONS = ['photorealistic', 'cinematic', 'minimalist', 'vintage', 'modern', 'artistic'];


const COLOR_PALETTES: Record<string, string[][]> = {
  portrait: [['warm beige', 'soft pink', 'cream'], ['cool gray', 'navy', 'white']],
  landscape: [['sky blue', 'forest green', 'earth brown'], ['sunset orange', 'purple', 'gold']],
  product: [['clean white', 'accent color', 'neutral gray'], ['black', 'metallic', 'pop color']],
  abstract: [['vibrant red', 'electric blue', 'neon green'], ['pastel pink', 'lavender', 'mint']],
  architecture: [['concrete gray', 'steel blue', 'glass green'], ['brick red', 'wood brown', 'sky']],
  nature: [['leaf green', 'earth brown', 'sky blue'], ['flower colors', 'grass green', 'soil']]
};

/**
 * Generates deterministic mock analysis based on URL and seed.
 */
function generateMockAnalysis(url: string, seed: number): AnalysisResult {
  const hash = fnv1aHash(url, seed);
  
  // Select category deterministically
  const category = stableSelect(CATEGORIES, hash, 0);
  
  // Select scene based on category
  const scenes = SCENES[category] || SCENES.portrait;
  const scene = stableSelect(scenes, hash, 1);
  
  // Select subjects based on category
  const subjectOptions = SUBJECTS[category] || SUBJECTS.portrait;
  const subjects = stableSelect(subjectOptions, hash, 2);
  
  // Select other attributes
  const lighting = stableSelect(LIGHTING_OPTIONS, hash, 3);
  const mood = stableSelect(MOOD_OPTIONS, hash, 4);
  const composition = stableSelect(COMPOSITION_OPTIONS, hash, 5);
  const style = stableSelect(STYLE_OPTIONS, hash, 6);
  
  // Select colors based on category
  const colorOptions = COLOR_PALETTES[category] || COLOR_PALETTES.portrait;
  const colors = stableSelect(colorOptions, hash, 7);
  
  // Generate prompt
  const prompt = `${scene}, ${subjects.join(' and ')}, ${lighting}, ${mood} mood, ${composition} composition, ${style} style`;
  
  return {
    scene,
    subjects,
    lighting,
    mood,
    colors,
    composition,
    style,
    prompt,
    negativePrompt: 'blurry, low quality, distorted'
  };
}

/**
 * Mock fallback provider.
 * Always succeeds with deterministic results.
 */
export const mockProvider: AnalysisProvider = {
  name: 'mock',
  timeout: 100,
  
  async analyze(url: string, options: AnalysisOptions): Promise<AnalysisResult> {
    // Simulate minimal processing time
    await new Promise(resolve => setTimeout(resolve, 10));
    return generateMockAnalysis(url, options.seed);
  }
};

/**
 * Analyzes an image using mock provider with state tracking.
 */
export async function analyzeWithMock(
  url: string,
  options: AnalysisOptions
): Promise<{ result: AnalysisResult; state: ProviderState }> {
  const startTime = Date.now();
  const result = await mockProvider.analyze(url, options);
  
  return {
    result,
    state: {
      name: 'mock',
      ok: true,
      durationMs: Date.now() - startTime
    }
  };
}

/**
 * Detects category from URL using hash.
 */
export function detectCategory(url: string, seed: number): string {
  const hash = fnv1aHash(url, seed);
  return stableSelect(CATEGORIES, hash, 0);
}

export default mockProvider;
