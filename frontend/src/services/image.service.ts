import apiClient from '@/lib/api-client';

export interface GenerateImageParams {
  prompt: string;
  negativePrompt?: string;
  model?: string;
  width?: number;
  height?: number;
  aspectRatio?: string;
  seed?: number;
  safetyTolerance?: number;
  isPublic?: boolean;
}

export interface GenerationResult {
  id: string;
  url: string;
  thumbnailUrl?: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  progress?: number;
  error?: string;
}

export const imageService = {
  /**
   * Generate a new image
   */
  generate: async (params: GenerateImageParams): Promise<GenerationResult> => {
    const response = await apiClient.post('/images/generate', params);
    return response.data.data;
  },

  /**
   * Check generation status (polling)
   */
  checkStatus: async (jobId: string): Promise<GenerationResult> => {
    const response = await apiClient.get(`/images/status/${jobId}`);
    return response.data.data;
  },

  /**
   * Get user's generated images
   */
  getMyImages: async (limit = 20, offset = 0) => {
    const response = await apiClient.get('/images/me', {
      params: { limit, offset }
    });
    return response.data;
  }
};
