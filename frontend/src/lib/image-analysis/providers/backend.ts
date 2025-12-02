/**
 * Backend Provider for Image Analysis
 * 
 * Calls the backend API for image analysis with timeout and retry support.
 * 
 * @module image-analysis/providers/backend
 */

import {
  AnalysisProvider,
  AnalysisOptions,
  AnalysisResult,
  ProviderState,
  PROVIDER_CONFIGS
} from './types';

const config = PROVIDER_CONFIGS.backend;

/**
 * Creates an AbortController with timeout.
 */
function createTimeoutController(timeoutMs: number, signal?: AbortSignal): AbortController {
  const controller = new AbortController();
  
  const timeoutId = setTimeout(() => {
    controller.abort(new Error('Request timeout'));
  }, timeoutMs);
  
  // Link to parent signal if provided
  if (signal) {
    signal.addEventListener('abort', () => {
      clearTimeout(timeoutId);
      controller.abort(signal.reason);
    });
  }
  
  return controller;
}

/**
 * Performs a single analysis request to the backend.
 */
async function performRequest(
  url: string,
  options: AnalysisOptions,
  timeoutMs: number
): Promise<{ result: AnalysisResult; status: number }> {
  const controller = createTimeoutController(timeoutMs, options.signal);
  
  const response = await fetch('/api/analyze-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      url,
      seed: options.seed
    }),
    signal: controller.signal
  });
  
  if (!response.ok) {
    throw new Error(`Backend error: ${response.status}`);
  }
  
  const data = await response.json();
  return { result: data, status: response.status };
}


/**
 * Backend analysis provider.
 * Timeout: 3s, 1 retry with exponential backoff.
 */
export const backendProvider: AnalysisProvider = {
  name: 'backend',
  timeout: config.timeout,
  
  async analyze(url: string, options: AnalysisOptions): Promise<AnalysisResult> {
    let lastError: Error | null = null;
    
    for (let attempt = 0; attempt <= config.retries; attempt++) {
      try {
        // Apply backoff on retry
        if (attempt > 0) {
          await new Promise(resolve => 
            setTimeout(resolve, config.backoffMs * Math.pow(2, attempt - 1))
          );
        }
        
        const { result } = await performRequest(url, options, config.timeout);
        return result;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        
        // Don't retry on abort
        if (lastError.name === 'AbortError') {
          throw lastError;
        }
      }
    }
    
    throw lastError || new Error('Backend provider failed');
  }
};

/**
 * Analyzes an image using the backend provider with state tracking.
 */
export async function analyzeWithBackend(
  url: string,
  options: AnalysisOptions
): Promise<{ result?: AnalysisResult; state: ProviderState }> {
  const startTime = Date.now();
  
  try {
    const result = await backendProvider.analyze(url, options);
    
    return {
      result,
      state: {
        name: 'backend',
        ok: true,
        durationMs: Date.now() - startTime
      }
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    return {
      state: {
        name: 'backend',
        ok: false,
        durationMs: Date.now() - startTime,
        error: errorMessage
      }
    };
  }
}

export default backendProvider;
