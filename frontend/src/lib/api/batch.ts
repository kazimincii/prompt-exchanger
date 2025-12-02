/**
 * ===================================
 * BATCH API SERVICE
 * ===================================
 * Batch generation operations
 */

import { apiClient } from '../api-client';

export interface BatchJob {
  id: string;
  userId: string;
  name?: string;
  prompt: string;
  providers: string[];
  aspectRatios: string[];
  totalImages: number;
  completedImages: number;
  failedImages: number;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  results: BatchResult[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface BatchResult {
  id: string;
  provider: string;
  aspectRatio: string;
  imageUrl?: string;
  thumbnailUrl?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  error?: string;
  processingTime?: number;
  createdAt: string;
}

export interface BatchCreateRequest {
  name?: string;
  prompt: string;
  providers: string[];
  aspectRatios: string[];
  config?: Record<string, unknown>;
}

export const batchApi = {
  /**
   * Create batch generation job
   */
  create: async (data: BatchCreateRequest): Promise<{ success: boolean; data: BatchJob }> => {
    const response = await apiClient.post('/batch/generate', data);
    return response.data;
  },

  /**
   * Get batch job status
   */
  get: async (id: string): Promise<{ success: boolean; data: BatchJob }> => {
    const response = await apiClient.get(`/batch/${id}`);
    return response.data;
  },

  /**
   * List user's batch jobs
   */
  list: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<{
    success: boolean;
    data: {
      jobs: BatchJob[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    };
  }> => {
    const response = await apiClient.get('/batch', { params });
    return response.data;
  },

  /**
   * Cancel batch job
   */
  cancel: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.post(`/batch/${id}/cancel`);
    return response.data;
  },

  /**
   * Retry failed items in batch
   */
  retry: async (id: string): Promise<{ success: boolean; data: BatchJob }> => {
    const response = await apiClient.post(`/batch/${id}/retry`);
    return response.data;
  },

  /**
   * Delete batch job
   */
  delete: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete(`/batch/${id}`);
    return response.data;
  },

  /**
   * Download all batch results as ZIP
   */
  downloadZip: async (id: string): Promise<Blob> => {
    const response = await apiClient.get(`/batch/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },

  /**
   * Get estimated cost for batch job
   */
  estimateCost: async (data: {
    providers: string[];
    aspectRatios: string[];
  }): Promise<{ success: boolean; totalCredits: number; breakdown: Record<string, number> }> => {
    const response = await apiClient.post('/batch/estimate', data);
    return response.data;
  },
};

export default batchApi;
