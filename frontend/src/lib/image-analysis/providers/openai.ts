/**
 * OpenAI Vision Provider for Image Analysis
 * 
 * Calls OpenAI Vision API for image analysis with timeout and retry support.
 * 
 * @module image-analysis/providers/openai
 */

import {
  AnalysisProvider,
  AnalysisOptions,
  AnalysisResult,
  ProviderState,
  PROVIDER_CONFIGS
} from './types';

const config = PROVIDER_CONFIGS.openai;

/**
 * Creates an AbortController with timeout.
 */
function createTimeoutController(timeoutMs: number, signal?: AbortSignal): AbortController {
  const controller = new AbortController();
  
  const timeoutId = setTimeout(() => {
    controller.abort(new Error('Request timeout'));
  }, timeoutMs);
  
  if (signal) {
    signal.addEventListener('abort', () => {
      clearTimeout(timeoutId);
      controller.abort(signal.reason);
    });
  }
  
  return controller;
}

/**
 * Performs a single analysis request to OpenAI Vision API.
 */
async function performRequest(
  url: string,
  options: AnalysisOptions,
  timeoutMs: number
): Promise<{ result: AnalysisResult; status: number }> {
  const controller = createTimeoutController(timeoutMs, options.signal);
  
  const response = await fetch('/api/openai-vision', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      imageUrl: url,
      seed: options.seed
    }),
    signal: controller.signal
  });
  
  if (!response.ok) {
    throw new Error(`OpenAI Vision error: ${response.status}`);
  }
  
  const data = await response.json();
  return { result: data, status: response.status };
}


/**
 * OpenAI Vision analysis provider.
 * Timeout: 4s, 1 retry with exponential backoff.
 */
export const openaiProvider: AnalysisProvider = {
  name: 'openai',
  timeout: config.timeout,
  
  async analyze(url: string, options: AnalysisOptions): Promise<AnalysisResult> {
    let lastError: Error | null = null;
    
    for (let attempt = 0; attempt <= config.retries; attempt++) {
      try {
        if (attempt > 0) {
          await new Promise(resolve => 
            setTimeout(resolve, config.backoffMs * Math.pow(2, attempt - 1))
          );
        }
        
        const { result } = await performRequest(url, options, config.timeout);
        return result;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        
        if (lastError.name === 'AbortError') {
          throw lastError;
        }
      }
    }
    
    throw lastError || new Error('OpenAI Vision provider failed');
  }
};

/**
 * Analyzes an image using OpenAI Vision with state tracking.
 */
export async function analyzeWithOpenAI(
  url: string,
  options: AnalysisOptions
): Promise<{ result?: AnalysisResult; state: ProviderState }> {
  const startTime = Date.now();
  
  try {
    const result = await openaiProvider.analyze(url, options);
    
    return {
      result,
      state: {
        name: 'openai',
        ok: true,
        durationMs: Date.now() - startTime
      }
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    return {
      state: {
        name: 'openai',
        ok: false,
        durationMs: Date.now() - startTime,
        error: errorMessage
      }
    };
  }
}

export default openaiProvider;
