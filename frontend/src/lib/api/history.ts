/**
 * ===================================
 * HISTORY API SERVICE
 * ===================================
 * Prompt history management
 */

import { apiClient } from '../api-client';

export interface HistoryItem {
  id: string;
  userId: string;
  prompt: string;
  provider: string;
  config: Record<string, unknown>;
  imageId?: string;
  imageUrl?: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
  updatedAt: string;
}

export interface HistoryListParams {
  page?: number;
  limit?: number;
  provider?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  sortBy?: 'createdAt' | 'updatedAt' | 'provider';
  sortOrder?: 'asc' | 'desc';
}

export interface HistoryListResponse {
  success: boolean;
  data: {
    items: HistoryItem[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export const historyApi = {
  /**
   * Get paginated history list
   */
  list: async (params?: HistoryListParams): Promise<HistoryListResponse> => {
    const response = await apiClient.get('/history', { params });
    return response.data;
  },

  /**
   * Get single history item
   */
  get: async (id: string): Promise<{ success: boolean; data: HistoryItem }> => {
    const response = await apiClient.get(`/history/${id}`);
    return response.data;
  },

  /**
   * Delete history item
   */
  delete: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete(`/history/${id}`);
    return response.data;
  },

  /**
   * Delete multiple history items
   */
  deleteMany: async (ids: string[]): Promise<{ success: boolean; deletedCount: number }> => {
    const response = await apiClient.post('/history/delete-many', { ids });
    return response.data;
  },

  /**
   * Clear all history
   */
  clearAll: async (): Promise<{ success: boolean; deletedCount: number }> => {
    const response = await apiClient.delete('/history/clear');
    return response.data;
  },

  /**
   * Export history to JSON
   */
  export: async (format: 'json' | 'csv' = 'json'): Promise<Blob> => {
    const response = await apiClient.get('/history/export', {
      params: { format },
      responseType: 'blob',
    });
    return response.data;
  },

  /**
   * Get history statistics
   */
  getStats: async (): Promise<{
    success: boolean;
    data: {
      total: number;
      byProvider: Record<string, number>;
      byStatus: Record<string, number>;
      last7Days: number;
      last30Days: number;
    };
  }> => {
    const response = await apiClient.get('/history/stats');
    return response.data;
  },

  /**
   * Retry failed generation
   */
  retry: async (id: string): Promise<{ success: boolean; data: HistoryItem }> => {
    const response = await apiClient.post(`/history/${id}/retry`);
    return response.data;
  },

  /**
   * Duplicate history item config to new generation
   */
  duplicate: async (id: string): Promise<{ success: boolean; data: HistoryItem }> => {
    const response = await apiClient.post(`/history/${id}/duplicate`);
    return response.data;
  },
};

export default historyApi;
