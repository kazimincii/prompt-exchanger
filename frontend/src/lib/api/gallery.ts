/**
 * ===================================
 * GALLERY API SERVICE
 * ===================================
 * Image gallery management
 */

import { apiClient, uploadFile } from '../api-client';

export interface GalleryImage {
  id: string;
  userId: string;
  url: string;
  thumbnailUrl?: string;
  prompt: string;
  provider: string;
  model?: string;
  width: number;
  height: number;
  aspectRatio: string;
  isPublic: boolean;
  isFavorite: boolean;
  likes: number;
  downloads: number;
  tags: string[];
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryListParams {
  page?: number;
  limit?: number;
  isPublic?: boolean;
  isFavorite?: boolean;
  provider?: string;
  tags?: string[];
  search?: string;
  sortBy?: 'createdAt' | 'likes' | 'downloads';
  sortOrder?: 'asc' | 'desc';
}

export interface GalleryListResponse {
  success: boolean;
  data: {
    images: GalleryImage[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export const galleryApi = {
  /**
   * Get paginated image gallery
   */
  list: async (params?: GalleryListParams): Promise<GalleryListResponse> => {
    const response = await apiClient.get('/images', { params });
    return response.data;
  },

  /**
   * Get single image
   */
  get: async (id: string): Promise<{ success: boolean; data: GalleryImage }> => {
    const response = await apiClient.get(`/images/${id}`);
    return response.data;
  },

  /**
   * Upload image
   */
  upload: async (
    file: File,
    metadata?: { tags?: string[]; isPublic?: boolean },
    onProgress?: (progress: number) => void
  ): Promise<{ success: boolean; data: GalleryImage }> => {
    const formData = new FormData();
    formData.append('image', file);
    if (metadata?.tags) {
      formData.append('tags', JSON.stringify(metadata.tags));
    }
    if (metadata?.isPublic !== undefined) {
      formData.append('isPublic', String(metadata.isPublic));
    }

    const response = await uploadFile('/images/upload', file, onProgress);
    return response.data;
  },

  /**
   * Update image metadata
   */
  update: async (
    id: string,
    data: Partial<Pick<GalleryImage, 'isPublic' | 'tags'>>
  ): Promise<{ success: boolean; data: GalleryImage }> => {
    const response = await apiClient.patch(`/images/${id}`, data);
    return response.data;
  },

  /**
   * Delete image
   */
  delete: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete(`/images/${id}`);
    return response.data;
  },

  /**
   * Delete multiple images
   */
  deleteMany: async (ids: string[]): Promise<{ success: boolean; deletedCount: number }> => {
    const response = await apiClient.post('/images/delete-many', { ids });
    return response.data;
  },

  /**
   * Toggle favorite status
   */
  toggleFavorite: async (id: string): Promise<{ success: boolean; isFavorite: boolean }> => {
    const response = await apiClient.post(`/images/${id}/favorite`);
    return response.data;
  },

  /**
   * Toggle public status
   */
  togglePublic: async (id: string): Promise<{ success: boolean; isPublic: boolean }> => {
    const response = await apiClient.post(`/images/${id}/visibility`);
    return response.data;
  },

  /**
   * Download image
   */
  download: async (id: string): Promise<Blob> => {
    const response = await apiClient.get(`/images/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },

  /**
   * Get signed download URL
   */
  getDownloadUrl: async (id: string): Promise<{ success: boolean; url: string; expiresAt: string }> => {
    const response = await apiClient.get(`/images/${id}/signed-url`);
    return response.data;
  },

  /**
   * Upscale image
   */
  upscale: async (
    id: string,
    scale: 2 | 4 = 2
  ): Promise<{ success: boolean; data: GalleryImage }> => {
    const response = await apiClient.post(`/images/${id}/upscale`, { scale });
    return response.data;
  },

  /**
   * Remove background
   */
  removeBackground: async (id: string): Promise<{ success: boolean; data: GalleryImage }> => {
    const response = await apiClient.post(`/images/${id}/remove-background`);
    return response.data;
  },

  /**
   * Get image variations
   */
  getVariations: async (
    id: string,
    count: number = 4
  ): Promise<{ success: boolean; data: GalleryImage[] }> => {
    const response = await apiClient.post(`/images/${id}/variations`, { count });
    return response.data;
  },

  /**
   * Batch download as ZIP
   */
  downloadZip: async (
    ids: string[],
    includeMetadata: boolean = true
  ): Promise<Blob> => {
    const response = await apiClient.post(
      '/images/download-zip',
      { ids, includeMetadata },
      { responseType: 'blob' }
    );
    return response.data;
  },
};

export default galleryApi;
