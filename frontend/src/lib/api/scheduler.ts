/**
 * ===================================
 * SCHEDULER API SERVICE  
 * ===================================
 * Scheduled job management
 */

import { apiClient } from '../api-client';

export interface ScheduledJob {
  id: string;
  userId: string;
  name: string;
  prompt: string;
  provider: string;
  config: Record<string, unknown>;
  schedule: {
    type: 'once' | 'recurring';
    cronExpression?: string;
    scheduledAt?: string;
    timezone: string;
  };
  status: 'active' | 'paused' | 'completed' | 'failed';
  lastRun?: string;
  nextRun?: string;
  runCount: number;
  maxRuns?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateScheduledJobRequest {
  name: string;
  prompt: string;
  provider: string;
  config?: Record<string, unknown>;
  schedule: {
    type: 'once' | 'recurring';
    cronExpression?: string;
    scheduledAt?: string;
    timezone?: string;
  };
  maxRuns?: number;
}

export const schedulerApi = {
  /**
   * Create scheduled job
   */
  create: async (data: CreateScheduledJobRequest): Promise<{ success: boolean; data: ScheduledJob }> => {
    const response = await apiClient.post('/scheduler/jobs', data);
    return response.data;
  },

  /**
   * Get scheduled job
   */
  get: async (id: string): Promise<{ success: boolean; data: ScheduledJob }> => {
    const response = await apiClient.get(`/scheduler/jobs/${id}`);
    return response.data;
  },

  /**
   * List user's scheduled jobs
   */
  list: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<{
    success: boolean;
    data: {
      jobs: ScheduledJob[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    };
  }> => {
    const response = await apiClient.get('/scheduler/jobs', { params });
    return response.data;
  },

  /**
   * Update scheduled job
   */
  update: async (
    id: string,
    data: Partial<CreateScheduledJobRequest>
  ): Promise<{ success: boolean; data: ScheduledJob }> => {
    const response = await apiClient.put(`/scheduler/jobs/${id}`, data);
    return response.data;
  },

  /**
   * Delete scheduled job
   */
  delete: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete(`/scheduler/jobs/${id}`);
    return response.data;
  },

  /**
   * Pause scheduled job
   */
  pause: async (id: string): Promise<{ success: boolean; data: ScheduledJob }> => {
    const response = await apiClient.post(`/scheduler/jobs/${id}/pause`);
    return response.data;
  },

  /**
   * Resume scheduled job
   */
  resume: async (id: string): Promise<{ success: boolean; data: ScheduledJob }> => {
    const response = await apiClient.post(`/scheduler/jobs/${id}/resume`);
    return response.data;
  },

  /**
   * Run job immediately
   */
  runNow: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.post(`/scheduler/jobs/${id}/run`);
    return response.data;
  },

  /**
   * Get job run history
   */
  getHistory: async (
    id: string,
    params?: { page?: number; limit?: number }
  ): Promise<{
    success: boolean;
    data: {
      runs: {
        id: string;
        status: string;
        startedAt: string;
        completedAt?: string;
        error?: string;
        result?: Record<string, unknown>;
      }[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    };
  }> => {
    const response = await apiClient.get(`/scheduler/jobs/${id}/history`, { params });
    return response.data;
  },

  /**
   * Validate cron expression
   */
  validateCron: async (cronExpression: string): Promise<{
    success: boolean;
    valid: boolean;
    nextRuns?: string[];
    error?: string;
  }> => {
    const response = await apiClient.post('/scheduler/validate-cron', { cronExpression });
    return response.data;
  },
};

export default schedulerApi;
