/**
 * Enhance Prompt API Route - Refactored
 * 
 * Provides prompt enhancement using the new modular services.
 * This route is maintained for backward compatibility.
 * Consider using /api/translate with mode="enhance" instead.
 * 
 * _Requirements: 3.1, 3.2_
 */

import { NextRequest, NextResponse } from "next/server";
import {
  validateInput,
  validateSeed,
  createErrorResponse,
} from "@/lib/translate/validator";
import { enhance } from "@/lib/translate/enhancement-service";
import { cleanupText } from "@/lib/translate/cleanup";
import { isTurkish } from "@/lib/translate/turkish";
import { translateWithTerminology } from "@/lib/translate/translation-service";

/**
 * POST /api/enhance-prompt
 * 
 * Request body:
 * - text: string (required) - Text to enhance
 * - mode: 'enhance' | 'translate' (optional, default: 'enhance')
 * - seed: number (optional) - Seed for deterministic enhancement
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validation = validateInput({
      text: body.text,
      mode: body.mode || 'enhance',
    });
    
    if (!validation.valid) {
      return NextResponse.json(
        createErrorResponse(validation.error || 'Invalid input'),
        { status: 400 }
      );
    }
    
    const text = validation.sanitizedText!;
    const mode = body.mode || 'enhance';
    
    // Get seed
    const seedValidation = validateSeed(body.seed);
    const seed = seedValidation.seed;
    
    let result = text;
    let wasTurkish = false;
    let translationMethod = 'none';
    
    // Translate if Turkish
    if (isTurkish(text)) {
      wasTurkish = true;
      const translationResult = await translateWithTerminology(text);
      result = translationResult.translatedText;
      translationMethod = translationResult.translationMethod;
    }
    
    // Enhance if mode is enhance
    let enhancementResult = null;
    if (mode === 'enhance') {
      enhancementResult = enhance(result, seed);
      result = enhancementResult.enhancedText;
    }
    
    // Final cleanup
    result = cleanupText(result);
    
    return NextResponse.json({
      success: true,
      original: body.text,
      enhanced: result,
      metadata: {
        wasTurkish,
        translationMethod,
        detectedBrand: enhancementResult?.metadata.detectedBrand || null,
        detectedModel: enhancementResult?.metadata.detectedModel || null,
        detectedColor: enhancementResult?.metadata.detectedColor || null,
        sceneType: enhancementResult?.sceneType || null,
        mode,
        seed: mode === 'enhance' ? seed : undefined,
        enhancementsApplied: enhancementResult?.addedEnhancements || [],
      },
    });
  } catch (error) {
    console.error("Enhance prompt error:", error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    return NextResponse.json(
      createErrorResponse(`Failed to enhance prompt: ${errorMessage}`, 'PROCESSING_ERROR'),
      { status: 500 }
    );
  }
}
