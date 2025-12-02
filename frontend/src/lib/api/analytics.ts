/**
 * ===================================
 * ANALYTICS API SERVICE
 * ===================================
 * Usage analytics and statistics
 */

import { apiClient } from '../api-client';

export interface UsageStats {
  totalGenerations: number;
  totalCreditsUsed: number;
  totalCreditsRemaining: number;
  generationsByProvider: Record<string, number>;
  generationsByAspectRatio: Record<string, number>;
  generationsByDay: { date: string; count: number }[];
  averageGenerationTime: number;
  successRate: number;
}

export interface DashboardStats {
  today: {
    generations: number;
    creditsUsed: number;
  };
  thisWeek: {
    generations: number;
    creditsUsed: number;
  };
  thisMonth: {
    generations: number;
    creditsUsed: number;
  };
  allTime: {
    generations: number;
    creditsUsed: number;
  };
  recentActivity: {
    type: string;
    description: string;
    timestamp: string;
  }[];
  topTemplates: {
    id: string;
    name: string;
    uses: number;
  }[];
  favoriteProviders: {
    provider: string;
    percentage: number;
  }[];
}

export interface ProviderStats {
  provider: string;
  totalGenerations: number;
  successfulGenerations: number;
  failedGenerations: number;
  averageTime: number;
  creditsUsed: number;
}

export const analyticsApi = {
  /**
   * Get user's usage statistics
   */
  getUsageStats: async (params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<{ success: boolean; data: UsageStats }> => {
    const response = await apiClient.get('/analytics/usage', { params });
    return response.data;
  },

  /**
   * Get dashboard statistics
   */
  getDashboardStats: async (): Promise<{ success: boolean; data: DashboardStats }> => {
    const response = await apiClient.get('/analytics/dashboard');
    return response.data;
  },

  /**
   * Get provider-specific stats
   */
  getProviderStats: async (): Promise<{ success: boolean; data: ProviderStats[] }> => {
    const response = await apiClient.get('/analytics/providers');
    return response.data;
  },

  /**
   * Get generation history chart data
   */
  getGenerationChart: async (params: {
    period: 'day' | 'week' | 'month' | 'year';
    startDate?: string;
    endDate?: string;
  }): Promise<{
    success: boolean;
    data: {
      labels: string[];
      datasets: {
        label: string;
        data: number[];
      }[];
    };
  }> => {
    const response = await apiClient.get('/analytics/chart/generations', { params });
    return response.data;
  },

  /**
   * Get credit usage chart data
   */
  getCreditChart: async (params: {
    period: 'day' | 'week' | 'month' | 'year';
  }): Promise<{
    success: boolean;
    data: {
      labels: string[];
      datasets: {
        label: string;
        data: number[];
      }[];
    };
  }> => {
    const response = await apiClient.get('/analytics/chart/credits', { params });
    return response.data;
  },

  /**
   * Export analytics report
   */
  exportReport: async (params: {
    format: 'pdf' | 'csv' | 'json';
    startDate?: string;
    endDate?: string;
  }): Promise<Blob> => {
    const response = await apiClient.get('/analytics/export', {
      params,
      responseType: 'blob',
    });
    return response.data;
  },

  /**
   * Get leaderboard (community stats)
   */
  getLeaderboard: async (params?: {
    period?: 'week' | 'month' | 'allTime';
    limit?: number;
  }): Promise<{
    success: boolean;
    data: {
      rank: number;
      user: {
        id: string;
        username: string;
        avatar?: string;
      };
      generations: number;
      likes: number;
    }[];
  }> => {
    const response = await apiClient.get('/analytics/leaderboard', { params });
    return response.data;
  },
};

export default analyticsApi;
