/**
 * Vision AI Service Types
 * Shared types for Vision AI microservice communication
 */

// ============================================
// ERROR TYPES
// ============================================

export enum VisionErrorCode {
  // Client errors (4xx)
  INVALID_REQUEST = 'INVALID_REQUEST',
  IMAGE_TOO_LARGE = 'IMAGE_TOO_LARGE',
  UNSUPPORTED_FORMAT = 'UNSUPPORTED_FORMAT',
  INVALID_IMAGE = 'INVALID_IMAGE',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',

  // Server errors (5xx)
  SERVICE_ERROR = 'SERVICE_ERROR',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
  INFERENCE_TIMEOUT = 'INFERENCE_TIMEOUT',
  MODEL_ERROR = 'MODEL_ERROR',

  // Internal errors
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export interface VisionError {
  code: VisionErrorCode;
  message: string;
  details?: any;
  retryable: boolean;
}

// ============================================
// REQUEST TYPES
// ============================================

export interface AnalyzeImageRequest {
  userId: string;
  imageUrl?: string;
  file?: Express.Multer.File;
  options?: AnalysisOptions;
}

export interface AnalysisBatchRequest {
  userId: string;
  images: Array<{
    url?: string;
    file?: Express.Multer.File;
  }>;
  options?: AnalysisOptions;
}

export interface AnalysisOptions {
  includeSegmentation?: boolean;
  includeTags?: boolean;
  includeDescription?: boolean;
  includeColorPalette?: boolean;
  minConfidence?: number;
}

// ============================================
// RESPONSE TYPES
// ============================================

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  label?: string;
}

export interface SegmentationMask {
  id: string;
  boundingBox: BoundingBox;
  mask: number[][];
  area: number;
  confidence: number;
}

export interface ColorInfo {
  hex: string;
  rgb: [number, number, number];
  percentage: number;
  name?: string;
}

export interface VisionAnalysisResponse {
  // Segmentation results (from SAM)
  masks?: SegmentationMask[];
  boundingBoxes?: BoundingBox[];
  objectCount?: number;

  // Semantic analysis (from CLIP)
  tags: string[];
  description?: string;
  colorPalette?: ColorInfo[];

  // Metadata
  confidence: number;
  processingTime: number;
  modelVersions: {
    sam: string;
    clip: string;
  };
}

export interface VisionBatchResponse {
  results: VisionAnalysisResponse[];
  count: number;
  totalProcessingTime: number;
  averageProcessingTime: number;
}

// ============================================
// DATABASE TYPES
// ============================================

export interface SavedAnalysis {
  id: string;
  userId: string;
  originalUrl: string;
  generatedPrompt: string;
  tags: string[];
  colors: string[];
  objects: string[];
  masks?: SegmentationMask[];
  boundingBoxes?: BoundingBox[];
  confidence?: number;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// HEALTH CHECK
// ============================================

export interface VisionServiceHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  service: string;
  gpu_available: boolean;
  models_loaded: boolean;
  uptime?: number;
  lastCheck: Date;
}
