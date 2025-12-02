/**
 * Main Analysis Service for Image Analysis
 * 
 * Orchestrates provider chain, caching, and metadata assembly.
 * 
 * @module image-analysis/service
 */

import { validateImageInput } from './validator';
import { LRUCache, createAnalysisCacheKey } from './cache';
import { DEFAULT_HASH_SEED } from './hash';
import { detectCategory } from './category';
import { getColorLabels } from './colors';
import { cleanupPrompt } from './encoding';
import { analyzeWithBackend } from './providers/backend';
import { analyzeWithOpenAI } from './providers/openai';
import { analyzeWithMock } from './providers/mock';
import {
  AnalysisResponse,
  AnalysisMetadata,
  AnalyzedImage,
  ProviderState,
  AnalysisMethod,
  AnalysisResult
} from './providers/types';

/**
 * Analysis options
 */
export interface AnalyzeImageOptions {
  seed?: number;
  noCache?: boolean;
  allowData?: boolean;
  signal?: AbortSignal;
}

// Cache instance
const analysisCache = new LRUCache<{ data: AnalyzedImage; metadata: AnalysisMetadata }>(256, 10 * 60 * 1000);

/**
 * Assembles complete metadata from provider states.
 */
function assembleMetadata(
  method: AnalysisMethod,
  providerStates: ProviderState[],
  startTime: number,
  seed: number,
  cacheHit: boolean,
  category?: string,
  palette?: string[]
): AnalysisMetadata {
  const fallbackChain = providerStates
    .filter(s => !s.ok)
    .map(s => s.name);
  
  return {
    wasAnalyzed: true,
    method,
    fallbackChain,
    category,
    palette,
    durationMs: Date.now() - startTime,
    cacheHit,
    seed,
    providerStates
  };
}


/**
 * Processes analysis result with cleanup and enrichment.
 */
function processResult(
  result: AnalysisResult,
  url: string,
  seed: number
): AnalyzedImage {
  // Clean up prompt
  const cleanedPrompt = cleanupPrompt(result.prompt);
  
  // Get color labels
  const colorLabels = result.colors.length > 0 
    ? getColorLabels(result.colors) 
    : result.colors;
  
  return {
    ...result,
    prompt: cleanedPrompt,
    colors: colorLabels
  };
}

/**
 * Analyzes an image using the provider chain.
 * 
 * Provider order: backend → OpenAI Vision → mock fallback
 * 
 * @param url - The image URL to analyze
 * @param options - Analysis options
 * @returns Analysis response with data and metadata
 * 
 * @example
 * const result = await analyzeImage('https://example.com/image.jpg');
 * if (result.success) {
 *   console.log(result.data.prompt);
 * }
 */
export async function analyzeImage(
  url: string,
  options: AnalyzeImageOptions = {}
): Promise<AnalysisResponse> {
  const startTime = Date.now();
  const seed = options.seed ?? DEFAULT_HASH_SEED;
  const providerStates: ProviderState[] = [];
  
  // Validate input
  const validation = validateImageInput({
    url,
    seed,
    allowData: options.allowData
  });
  
  if (!validation.valid) {
    return {
      success: false,
      error: validation.error,
      errorCode: validation.errorCode,
      metadata: {
        wasAnalyzed: false,
        method: 'mock',
        fallbackChain: [],
        durationMs: Date.now() - startTime,
        seed
      }
    };
  }
  
  const normalizedUrl = validation.normalizedUrl!;
  const cacheKey = createAnalysisCacheKey(normalizedUrl, seed);
  
  // Check cache (unless noCache is set)
  if (!options.noCache) {
    const cached = analysisCache.get(cacheKey);
    if (cached) {
      return {
        success: true,
        data: cached.data,
        metadata: {
          ...cached.metadata,
          cacheHit: true,
          durationMs: Date.now() - startTime
        }
      };
    }
  }
  
  // Detect category
  const category = detectCategory(normalizedUrl, seed);
  
  // Try backend provider
  const backendResult = await analyzeWithBackend(normalizedUrl, { seed, signal: options.signal });
  providerStates.push(backendResult.state);
  
  if (backendResult.result) {
    const data = processResult(backendResult.result, normalizedUrl, seed);
    const palette = data.colors;
    const metadata = assembleMetadata('backend', providerStates, startTime, seed, false, category, palette);
    
    // Cache result
    analysisCache.set(cacheKey, { data, metadata });
    
    return { success: true, data, metadata };
  }

  
  // Try OpenAI Vision provider
  const openaiResult = await analyzeWithOpenAI(normalizedUrl, { seed, signal: options.signal });
  providerStates.push(openaiResult.state);
  
  if (openaiResult.result) {
    const data = processResult(openaiResult.result, normalizedUrl, seed);
    const palette = data.colors;
    const metadata = assembleMetadata('openai', providerStates, startTime, seed, false, category, palette);
    
    // Cache result
    analysisCache.set(cacheKey, { data, metadata });
    
    return { success: true, data, metadata };
  }
  
  // Fall back to mock provider (always succeeds)
  const mockResult = await analyzeWithMock(normalizedUrl, { seed });
  providerStates.push(mockResult.state);
  
  const data = processResult(mockResult.result, normalizedUrl, seed);
  const palette = data.colors;
  const metadata = assembleMetadata('mock', providerStates, startTime, seed, false, category, palette);
  
  // Cache result
  analysisCache.set(cacheKey, { data, metadata });
  
  return { success: true, data, metadata };
}

/**
 * Clears the analysis cache.
 */
export function clearAnalysisCache(): void {
  analysisCache.clear();
}

/**
 * Gets cache statistics.
 */
export function getCacheStats(): { size: number; maxSize: number; ttlMs: number } {
  return analysisCache.getStats();
}

/**
 * Re-exports for convenience
 */
export type { AnalysisResponse, AnalysisMetadata, AnalyzedImage, ProviderState };
export { DEFAULT_HASH_SEED };
