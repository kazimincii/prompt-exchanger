/**
 * ===================================
 * ADMIN API SERVICE
 * ===================================
 * Admin dashboard and management operations
 */

import { apiClient } from '../api-client';

// ═══════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════

export interface AdminStats {
  totalUsers: number;
  totalPrompts: number;
  totalTemplates: number;
  totalImages: number;
  totalVideos: number;
  activeSubscriptions: number;
  dailyActiveUsers: number;
  weeklyGrowth: {
    users: number;
    prompts: number;
    templates: number;
  };
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  username?: string;
  role: "user" | "admin" | "premium";
  promptCount: number;
  templateCount: number;
  createdAt: string;
  lastActive?: string;
  status: "active" | "inactive" | "banned";
}

export interface AdminTemplate {
  id: string;
  name: string;
  category: string;
  author: string;
  uses: number;
  createdAt: string;
  status: "published" | "draft" | "archived";
}

export interface PaginationParams {
  limit?: number;
  offset?: number;
  search?: string;
  role?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

export interface StandardResponse {
  success: boolean;
  message: string;
}

// ═══════════════════════════════════════════════════════════════════
// API CLIENT
// ═══════════════════════════════════════════════════════════════════

export const adminApi = {
  /**
   * Get dashboard statistics
   */
  getStats: async (): Promise<{ success: boolean; data: AdminStats }> => {
    const response = await apiClient.get('/admin/stats');
    return response.data;
  },

  /**
   * Get all users with pagination and filtering
   */
  getUsers: async (params?: PaginationParams): Promise<PaginatedResponse<AdminUser>> => {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', params.limit.toString());
    if (params?.offset) queryParams.set('offset', params.offset.toString());
    if (params?.search) queryParams.set('search', params.search);
    if (params?.role) queryParams.set('role', params.role);

    const response = await apiClient.get(`/admin/users?${queryParams.toString()}`);
    return response.data;
  },

  /**
   * Get all templates with pagination
   */
  getTemplates: async (params?: PaginationParams): Promise<PaginatedResponse<AdminTemplate>> => {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', params.limit.toString());
    if (params?.offset) queryParams.set('offset', params.offset.toString());

    const response = await apiClient.get(`/admin/templates?${queryParams.toString()}`);
    return response.data;
  },

  /**
   * Update user status (active/inactive/banned)
   */
  updateUserStatus: async (
    userId: string,
    status: "active" | "inactive" | "banned"
  ): Promise<StandardResponse> => {
    const response = await apiClient.patch(`/admin/users/${userId}/status`, { status });
    return response.data;
  },

  /**
   * Update user role (USER/PREMIUM/ADMIN)
   */
  updateUserRole: async (
    userId: string,
    role: "user" | "premium" | "admin"
  ): Promise<StandardResponse> => {
    // Backend expects uppercase
    const backendRole = role.toUpperCase();
    const response = await apiClient.patch(`/admin/users/${userId}/role`, { role: backendRole });
    return response.data;
  },

  /**
   * Delete a user
   */
  deleteUser: async (userId: string): Promise<StandardResponse> => {
    const response = await apiClient.delete(`/admin/users/${userId}`);
    return response.data;
  },

  /**
   * Update template status (published/draft/archived)
   */
  updateTemplateStatus: async (
    templateId: string,
    status: "published" | "draft" | "archived"
  ): Promise<StandardResponse> => {
    const response = await apiClient.patch(`/admin/templates/${templateId}/status`, { status });
    return response.data;
  },

  /**
   * Delete a template
   */
  deleteTemplate: async (templateId: string): Promise<StandardResponse> => {
    const response = await apiClient.delete(`/admin/templates/${templateId}`);
    return response.data;
  },
};
