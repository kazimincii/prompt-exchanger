/**
 * ===================================
 * MARKETPLACE API SERVICE
 * ===================================
 * Template marketplace integration
 */

import { apiClient } from '../api-client';

export interface MarketplaceTemplate {
  id: string;
  name: string;
  description: string;
  provider: string;
  category: string;
  tags: string[];
  thumbnail?: string;
  previewImages: string[];
  config: Record<string, unknown>;
  author: {
    id: string;
    username: string;
    avatar?: string;
  };
  stats: {
    likes: number;
    uses: number;
    views: number;
    favorites: number;
  };
  price?: number; // null for free
  isPremium: boolean;
  isLiked?: boolean;
  isFavorited?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MarketplaceListParams {
  page?: number;
  limit?: number;
  category?: string;
  provider?: string;
  tags?: string[];
  search?: string;
  sortBy?: 'popular' | 'newest' | 'uses' | 'likes';
  priceFilter?: 'free' | 'premium' | 'all';
  authorId?: string;
}

export interface MarketplaceListResponse {
  success: boolean;
  data: {
    templates: MarketplaceTemplate[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    categories: string[];
    popularTags: string[];
  };
}

export const marketplaceApi = {
  /**
   * Get marketplace templates
   */
  list: async (params?: MarketplaceListParams): Promise<MarketplaceListResponse> => {
    const response = await apiClient.get('/marketplace/templates', { params });
    return response.data;
  },

  /**
   * Get single template
   */
  get: async (id: string): Promise<{ success: boolean; data: MarketplaceTemplate }> => {
    const response = await apiClient.get(`/marketplace/templates/${id}`);
    return response.data;
  },

  /**
   * Get trending templates
   */
  getTrending: async (limit: number = 10): Promise<{ success: boolean; data: MarketplaceTemplate[] }> => {
    const response = await apiClient.get('/marketplace/templates/trending', { params: { limit } });
    return response.data;
  },

  /**
   * Get featured templates
   */
  getFeatured: async (): Promise<{ success: boolean; data: MarketplaceTemplate[] }> => {
    const response = await apiClient.get('/marketplace/templates/featured');
    return response.data;
  },

  /**
   * Get new templates
   */
  getNew: async (limit: number = 10): Promise<{ success: boolean; data: MarketplaceTemplate[] }> => {
    const response = await apiClient.get('/marketplace/templates/new', { params: { limit } });
    return response.data;
  },

  /**
   * Like template
   */
  like: async (id: string): Promise<{ success: boolean; likes: number; isLiked: boolean }> => {
    const response = await apiClient.post(`/marketplace/templates/${id}/like`);
    return response.data;
  },

  /**
   * Unlike template
   */
  unlike: async (id: string): Promise<{ success: boolean; likes: number; isLiked: boolean }> => {
    const response = await apiClient.delete(`/marketplace/templates/${id}/like`);
    return response.data;
  },

  /**
   * Add to favorites
   */
  favorite: async (id: string): Promise<{ success: boolean; isFavorited: boolean }> => {
    const response = await apiClient.post(`/marketplace/templates/${id}/favorite`);
    return response.data;
  },

  /**
   * Remove from favorites
   */
  unfavorite: async (id: string): Promise<{ success: boolean; isFavorited: boolean }> => {
    const response = await apiClient.delete(`/marketplace/templates/${id}/favorite`);
    return response.data;
  },

  /**
   * Use template (load into builder)
   */
  use: async (id: string): Promise<{ success: boolean; config: Record<string, unknown>; uses: number }> => {
    const response = await apiClient.post(`/marketplace/templates/${id}/use`);
    return response.data;
  },

  /**
   * Get user's favorites
   */
  getFavorites: async (params?: { page?: number; limit?: number }): Promise<MarketplaceListResponse> => {
    const response = await apiClient.get('/marketplace/favorites', { params });
    return response.data;
  },

  /**
   * Get categories
   */
  getCategories: async (): Promise<{ success: boolean; data: { name: string; count: number }[] }> => {
    const response = await apiClient.get('/marketplace/categories');
    return response.data;
  },

  /**
   * Get popular tags
   */
  getPopularTags: async (limit: number = 20): Promise<{ success: boolean; data: { name: string; count: number }[] }> => {
    const response = await apiClient.get('/marketplace/tags', { params: { limit } });
    return response.data;
  },

  /**
   * Report template
   */
  report: async (id: string, reason: string, description?: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.post(`/marketplace/templates/${id}/report`, { reason, description });
    return response.data;
  },

  /**
   * Publish template to marketplace
   */
  publish: async (templateId: string): Promise<{ success: boolean; data: MarketplaceTemplate }> => {
    const response = await apiClient.post(`/marketplace/templates/${templateId}/publish`);
    return response.data;
  },

  /**
   * Unpublish template from marketplace
   */
  unpublish: async (templateId: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete(`/marketplace/templates/${templateId}/publish`);
    return response.data;
  },
};

export default marketplaceApi;
