/**
 * Image Analysis API Route
 * 
 * Provides deterministic image analysis with provider fallback chain.
 * 
 * @module api/image-analysis
 */

import { NextRequest, NextResponse } from "next/server";
import {
  analyzeImage,
  validateImageInput,
  DEFAULT_HASH_SEED
} from "@/lib/image-analysis";

/**
 * Request body interface
 */
interface AnalysisRequestBody {
  url?: string;
  image?: string; // Base64 data URL (legacy support)
  seed?: number;
  noCache?: boolean;
  allowData?: boolean;
}

/**
 * Creates an error response with proper status code.
 */
function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { success: false, error: message },
    { status }
  );
}

/**
 * POST /api/image-analysis
 * 
 * Analyzes an image and returns visual metadata with generated prompt.
 * 
 * Request body:
 * - url: Image URL (required unless image is provided)
 * - image: Base64 data URL (legacy, requires allowData)
 * - seed: Optional seed for deterministic output
 * - noCache: Skip cache lookup
 * - allowData: Allow data: URIs
 * 
 * Response:
 * - success: boolean
 * - data: AnalyzedImage (if success)
 * - error: string (if failure)
 * - metadata: AnalysisMetadata
 */
export async function POST(req: NextRequest) {
  const startTime = Date.now();
  
  try {
    const body: AnalysisRequestBody = await req.json();
    
    // Support both 'url' and legacy 'image' field
    const imageUrl = body.url || body.image;
    const seed = body.seed ?? DEFAULT_HASH_SEED;
    const noCache = body.noCache ?? false;
    const allowData = body.allowData ?? (body.image ? true : false);

    // Validate input
    const validation = validateImageInput({
      url: imageUrl,
      seed,
      allowData
    });
    
    if (!validation.valid) {
      return errorResponse(validation.error || 'Invalid input', 400);
    }
    
    // Perform analysis
    const result = await analyzeImage(imageUrl!, {
      seed,
      noCache,
      allowData
    });
    
    if (!result.success) {
      const status = result.errorCode || 500;
      return errorResponse(result.error || 'Analysis failed', status);
    }
    
    // Build response in legacy-compatible format
    const response = {
      success: true,
      data: {
        id: `analysis_${Date.now()}`,
        originalUrl: imageUrl,
        thumbnail: imageUrl,
        timestamp: new Date().toISOString(),
        analysis: {
          scene: result.data!.scene,
          subjects: result.data!.subjects,
          lighting: result.data!.lighting,
          mood: result.data!.mood,
          colors: result.data!.colors,
          composition: result.data!.composition,
          style: result.data!.style
        },
        extractedPrompt: result.data!.prompt,
        negativePrompt: result.data!.negativePrompt,
        model: result.metadata.method,
        inferenceMs: result.metadata.durationMs,
        metadata: result.metadata
      }
    };
    
    return NextResponse.json(response, { status: 200 });
    
  } catch (error) {
    console.error('[image-analysis] Error:', error);
    
    // Handle specific error types
    if (error instanceof SyntaxError) {
      return errorResponse('Invalid JSON in request body', 400);
    }
    
    const message = error instanceof Error ? error.message : 'Unexpected error';
    return errorResponse(message, 500);
  }
}

/**
 * GET /api/image-analysis
 * 
 * Analyzes an image via query parameters.
 * 
 * Query params:
 * - url: Image URL (required)
 * - seed: Optional seed
 * - noCache: Skip cache (true/false)
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  
  const url = searchParams.get('url');
  const seedParam = searchParams.get('seed');
  const noCacheParam = searchParams.get('noCache');
  
  if (!url) {
    return errorResponse('URL parameter is required', 400);
  }
  
  const seed = seedParam ? parseInt(seedParam, 10) : DEFAULT_HASH_SEED;
  const noCache = noCacheParam === 'true';
  
  // Validate seed
  if (seedParam && isNaN(seed)) {
    return errorResponse('Seed must be a valid number', 400);
  }
  
  // Perform analysis
  const result = await analyzeImage(url, { seed, noCache });
  
  if (!result.success) {
    const status = result.errorCode || 500;
    return errorResponse(result.error || 'Analysis failed', status);
  }
  
  return NextResponse.json({
    success: true,
    data: result.data,
    metadata: result.metadata
  }, { status: 200 });
}
