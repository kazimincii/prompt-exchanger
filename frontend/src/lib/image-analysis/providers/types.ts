/**
 * Provider Types for Image Analysis
 * 
 * Defines interfaces for analysis providers and their states.
 * 
 * @module image-analysis/providers/types
 */

/**
 * Analysis options passed to providers
 */
export interface AnalysisOptions {
  seed: number;
  signal?: AbortSignal;
}

/**
 * Raw analysis result from a provider
 */
export interface AnalysisResult {
  scene: string;
  subjects: string[];
  lighting: string;
  mood: string;
  colors: string[];
  composition: string;
  style: string;
  prompt: string;
  negativePrompt?: string;
}

/**
 * Provider state tracking
 */
export interface ProviderState {
  name: string;
  ok: boolean;
  status?: number;
  durationMs?: number;
  error?: string;
}

/**
 * Analysis provider interface
 */
export interface AnalysisProvider {
  name: string;
  timeout: number;
  analyze(url: string, options: AnalysisOptions): Promise<AnalysisResult>;
}

/**
 * Analysis method types
 */
export type AnalysisMethod = 'backend' | 'openai' | 'mock';

/**
 * Complete analysis metadata
 */
export interface AnalysisMetadata {
  wasAnalyzed: boolean;
  method: AnalysisMethod;
  fallbackChain: string[];
  category?: string;
  palette?: string[];
  durationMs: number;
  cacheHit?: boolean;
  seed?: number;
  providerStates?: ProviderState[];
}


/**
 * Complete analyzed image with metadata
 */
export interface AnalyzedImage extends AnalysisResult {
  metadata?: AnalysisMetadata;
}

/**
 * Analysis response from the service
 */
export interface AnalysisResponse {
  success: boolean;
  data?: AnalyzedImage;
  error?: string;
  errorCode?: number;
  metadata: AnalysisMetadata;
}

/**
 * Provider configuration
 */
export interface ProviderConfig {
  timeout: number;
  retries: number;
  backoffMs: number;
}

/**
 * Default provider configurations
 */
export const PROVIDER_CONFIGS: Record<string, ProviderConfig> = {
  backend: {
    timeout: 3000,
    retries: 1,
    backoffMs: 500
  },
  openai: {
    timeout: 4000,
    retries: 1,
    backoffMs: 500
  },
  mock: {
    timeout: 100,
    retries: 0,
    backoffMs: 0
  }
};

/**
 * Circuit breaker state
 */
export interface CircuitBreakerState {
  failures: number;
  lastFailure: number;
  isOpen: boolean;
}

/**
 * Circuit breaker configuration
 */
export const CIRCUIT_BREAKER_CONFIG = {
  failureThreshold: 5,
  resetTimeoutMs: 30000,
  halfOpenRequests: 2
};
