/**
 * Translate API Route - Refactored
 * 
 * Comprehensive translation and enhancement API using the new modular services.
 * Supports three modes: translate, enhance, translate_then_enhance
 * 
 * _Requirements: 3.1, 5.1, 5.2, 5.3, 5.4_
 */

import { NextRequest, NextResponse } from "next/server";
import {
  validateInput,
  validateSeed,
  createErrorResponse,
  MAX_TEXT_LENGTH,
  type TranslationMode,
} from "@/lib/translate/validator";
import { translateWithTerminology } from "@/lib/translate/translation-service";
import { enhance, type EnhancementResult } from "@/lib/translate/enhancement-service";
import { isTurkish } from "@/lib/translate/turkish";
import { cleanupText } from "@/lib/translate/cleanup";
import { applyDictionary } from "@/lib/translate/dictionary-matcher";

/**
 * API Response metadata structure
 */
interface TranslateMetadata {
  wasTranslated: boolean;
  translationMethod: string;
  fallbackChain: string[];
  glossaryHits: string[];
  mode: TranslationMode;
  seed?: number;
  sceneType?: string;
  brandDetected?: string;
  enhancementsApplied?: string[];
  processingTimeMs: number;
}

/**
 * API Response structure
 */
interface TranslateResponse {
  success: boolean;
  original: string;
  enhanced: string;
  metadata: TranslateMetadata;
}

/**
 * Translation result for internal use
 */
interface InternalTranslationResult {
  translatedText: string;
  wasTranslated: boolean;
  translationMethod: string;
  fallbackChain: string[];
  glossaryHits: string[];
}

/**
 * Process translation only
 */
async function processTranslate(
  text: string
): Promise<{ result: string; translationResult: InternalTranslationResult }> {
  const needsTranslation = isTurkish(text);
  
  if (!needsTranslation) {
    // Apply dictionary for terminology even if not Turkish
    const dictResult = applyDictionary(text);
    return {
      result: dictResult.result,
      translationResult: {
        translatedText: dictResult.result,
        wasTranslated: false,
        translationMethod: 'none',
        fallbackChain: [],
        glossaryHits: dictResult.hits,
      },
    };
  }
  
  const translationResult = await translateWithTerminology(text);
  return {
    result: translationResult.translatedText,
    translationResult: {
      translatedText: translationResult.translatedText,
      wasTranslated: translationResult.wasTranslated,
      translationMethod: translationResult.translationMethod,
      fallbackChain: translationResult.fallbackChain,
      glossaryHits: translationResult.glossaryHits,
    },
  };
}

/**
 * Internal enhancement result
 */
interface InternalEnhancementResult {
  enhancedText: string;
  sceneType: string;
  brandDetected: string | null;
  enhancementsApplied: string[];
}

/**
 * Process enhancement only
 */
function processEnhance(
  text: string,
  seed: number
): { result: string; enhancementResult: InternalEnhancementResult } {
  const enhancementResult = enhance(text, seed);
  return {
    result: enhancementResult.enhancedText,
    enhancementResult: {
      enhancedText: enhancementResult.enhancedText,
      sceneType: enhancementResult.sceneType,
      brandDetected: enhancementResult.metadata.detectedBrand,
      enhancementsApplied: enhancementResult.addedEnhancements,
    },
  };
}

/**
 * POST /api/translate
 * 
 * Request body:
 * - text: string (required) - Text to process
 * - mode: 'translate' | 'enhance' | 'translate_then_enhance' (optional, default: 'translate_then_enhance')
 * - seed: number (optional) - Seed for deterministic enhancement
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    const body = await request.json();
    
    // Validate input
    const validation = validateInput({
      text: body.text,
      mode: body.mode,
    });
    
    if (!validation.valid) {
      return NextResponse.json(
        createErrorResponse(validation.error || 'Invalid input'),
        { status: 400 }
      );
    }
    
    const { sanitizedText, mode } = validation;
    const text = sanitizedText!;
    
    // Validate and get seed
    const seedValidation = validateSeed(body.seed);
    const seed = seedValidation.seed;
    
    // Initialize metadata
    const metadata: TranslateMetadata = {
      wasTranslated: false,
      translationMethod: 'none',
      fallbackChain: [],
      glossaryHits: [],
      mode: mode!,
      processingTimeMs: 0,
    };
    
    let result = text;
    
    // Process based on mode
    switch (mode) {
      case 'translate': {
        const { result: translated, translationResult } = await processTranslate(text);
        result = translated;
        
        metadata.wasTranslated = translationResult.wasTranslated;
        metadata.translationMethod = translationResult.translationMethod;
        metadata.fallbackChain = translationResult.fallbackChain;
        metadata.glossaryHits = translationResult.glossaryHits;
        break;
      }
      
      case 'enhance': {
        const { result: enhanced, enhancementResult } = processEnhance(text, seed);
        result = enhanced;
        
        metadata.seed = seed;
        metadata.sceneType = enhancementResult.sceneType;
        metadata.brandDetected = enhancementResult.brandDetected || undefined;
        metadata.enhancementsApplied = enhancementResult.enhancementsApplied;
        break;
      }
      
      case 'translate_then_enhance': {
        // First translate
        const { result: translated, translationResult } = await processTranslate(text);
        
        metadata.wasTranslated = translationResult.wasTranslated;
        metadata.translationMethod = translationResult.translationMethod;
        metadata.fallbackChain = translationResult.fallbackChain;
        metadata.glossaryHits = translationResult.glossaryHits;
        
        // Then enhance
        const { result: enhanced, enhancementResult } = processEnhance(translated, seed);
        result = enhanced;
        
        metadata.seed = seed;
        metadata.sceneType = enhancementResult.sceneType;
        metadata.brandDetected = enhancementResult.brandDetected || undefined;
        metadata.enhancementsApplied = enhancementResult.enhancementsApplied;
        break;
      }
    }
    
    // Final cleanup
    result = cleanupText(result);
    
    // Calculate processing time
    metadata.processingTimeMs = Date.now() - startTime;
    
    const response: TranslateResponse = {
      success: true,
      original: body.text,
      enhanced: result,
      metadata,
    };
    
    return NextResponse.json(response);
    
  } catch (error) {
    console.error("Translation/Enhancement error:", error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    return NextResponse.json(
      createErrorResponse(`Failed to process prompt: ${errorMessage}`, 'PROCESSING_ERROR'),
      { status: 500 }
    );
  }
}

/**
 * GET /api/translate
 * 
 * Returns API information and limits
 */
export async function GET() {
  return NextResponse.json({
    name: 'Scene Translation API',
    version: '2.0.0',
    modes: ['translate', 'enhance', 'translate_then_enhance'],
    limits: {
      maxTextLength: MAX_TEXT_LENGTH,
    },
    features: {
      turkishSupport: true,
      deterministicEnhancement: true,
      fallbackTranslation: true,
      glossaryTracking: true,
    },
  });
}
