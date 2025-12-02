/**
 * ===================================
 * EXPORT API SERVICE
 * ===================================
 * Export operations for prompts and images
 */

import { apiClient } from '../api-client';

export type ExportFormat = 'json' | 'txt' | 'csv' | 'zip';

export interface ExportOptions {
  format: ExportFormat;
  includeMetadata?: boolean;
  includeImages?: boolean;
  imageQuality?: 'original' | 'high' | 'medium' | 'low';
  dateRange?: {
    start: string;
    end: string;
  };
}

export const exportApi = {
  /**
   * Export prompts
   */
  exportPrompts: async (
    ids: string[],
    options: ExportOptions
  ): Promise<Blob> => {
    const response = await apiClient.post(
      '/export/prompts',
      { ids, ...options },
      { responseType: 'blob' }
    );
    return response.data;
  },

  /**
   * Export all prompts
   */
  exportAllPrompts: async (options: ExportOptions): Promise<Blob> => {
    const response = await apiClient.post(
      '/export/prompts/all',
      options,
      { responseType: 'blob' }
    );
    return response.data;
  },

  /**
   * Export images with metadata
   */
  exportImages: async (
    ids: string[],
    options: ExportOptions
  ): Promise<Blob> => {
    const response = await apiClient.post(
      '/export/images',
      { ids, ...options },
      { responseType: 'blob' }
    );
    return response.data;
  },

  /**
   * Export all images
   */
  exportAllImages: async (options: ExportOptions): Promise<Blob> => {
    const response = await apiClient.post(
      '/export/images/all',
      options,
      { responseType: 'blob' }
    );
    return response.data;
  },

  /**
   * Export templates
   */
  exportTemplates: async (
    ids: string[],
    format: 'json' = 'json'
  ): Promise<Blob> => {
    const response = await apiClient.post(
      '/export/templates',
      { ids, format },
      { responseType: 'blob' }
    );
    return response.data;
  },

  /**
   * Export complete project (prompts + images + templates)
   */
  exportProject: async (options: {
    includePrompts?: boolean;
    includeImages?: boolean;
    includeTemplates?: boolean;
    imageQuality?: 'original' | 'high' | 'medium' | 'low';
  }): Promise<Blob> => {
    const response = await apiClient.post(
      '/export/project',
      options,
      { responseType: 'blob' }
    );
    return response.data;
  },

  /**
   * Import prompts from file
   */
  importPrompts: async (file: File): Promise<{
    success: boolean;
    imported: number;
    failed: number;
    errors?: string[];
  }> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post('/import/prompts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  /**
   * Import templates from file
   */
  importTemplates: async (file: File): Promise<{
    success: boolean;
    imported: number;
    failed: number;
    errors?: string[];
  }> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post('/import/templates', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  /**
   * Get export job status (for large exports)
   */
  getExportStatus: async (jobId: string): Promise<{
    success: boolean;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    progress?: number;
    downloadUrl?: string;
    expiresAt?: string;
    error?: string;
  }> => {
    const response = await apiClient.get(`/export/status/${jobId}`);
    return response.data;
  },
};

export default exportApi;
