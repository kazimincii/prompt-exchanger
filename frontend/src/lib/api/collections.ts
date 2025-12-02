/**
 * Collections API Service
 * Handles collection and collection item management
 */

import { apiClient, PaginatedResponse } from './client';

export interface Collection {
  id: string;
  userId: string;
  name: string;
  description?: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    username: string;
    avatarUrl?: string;
  };
  items?: CollectionItem[];
  _count?: {
    items: number;
  };
}

export interface CollectionItem {
  id: string;
  collectionId: string;
  userId: string;
  imageId: string;
  order: number;
  addedAt: string;
  image?: {
    id: string;
    url: string;
    thumbnailUrl?: string;
    prompt?: string;
    model?: string;
    width?: number;
    height?: number;
    createdAt: string;
  };
}

export interface CreateCollectionData {
  name: string;
  description?: string;
  isPublic?: boolean;
}

export interface UpdateCollectionData {
  name?: string;
  description?: string;
  isPublic?: boolean;
}

export interface AddItemData {
  imageId: string;
  order?: number;
}

export interface ReorderItemsData {
  items: Array<{
    id: string;
    order: number;
  }>;
}

export interface ListParams {
  limit?: number;
  offset?: number;
}

export interface SuccessResponse {
  success: boolean;
  message?: string;
}

class CollectionsService {
  /**
   * Create a new collection
   */
  async createCollection(data: CreateCollectionData): Promise<Collection> {
    return apiClient.post<Collection>('/api/collections', data);
  }

  /**
   * Get user's collections
   */
  async getCollections(
    params: ListParams = {}
  ): Promise<PaginatedResponse<Collection>> {
    return apiClient.get<PaginatedResponse<Collection>>(
      '/api/collections',
      params
    );
  }

  /**
   * Get collection by ID
   */
  async getCollectionById(collectionId: string): Promise<Collection> {
    return apiClient.get<Collection>(`/api/collections/${collectionId}`);
  }

  /**
   * Update collection
   */
  async updateCollection(
    collectionId: string,
    data: UpdateCollectionData
  ): Promise<Collection> {
    return apiClient.patch<Collection>(
      `/api/collections/${collectionId}`,
      data
    );
  }

  /**
   * Delete collection
   */
  async deleteCollection(collectionId: string): Promise<SuccessResponse> {
    return apiClient.delete<SuccessResponse>(
      `/api/collections/${collectionId}`
    );
  }

  /**
   * Add item to collection
   */
  async addItem(
    collectionId: string,
    data: AddItemData
  ): Promise<CollectionItem> {
    return apiClient.post<CollectionItem>(
      `/api/collections/${collectionId}/items`,
      data
    );
  }

  /**
   * Remove item from collection
   */
  async removeItem(
    collectionId: string,
    itemId: string
  ): Promise<SuccessResponse> {
    return apiClient.delete<SuccessResponse>(
      `/api/collections/${collectionId}/items/${itemId}`
    );
  }

  /**
   * Reorder items in collection
   */
  async reorderItems(
    collectionId: string,
    data: ReorderItemsData
  ): Promise<SuccessResponse> {
    return apiClient.put<SuccessResponse>(
      `/api/collections/${collectionId}/reorder`,
      data
    );
  }

  /**
   * Get public collections (discover)
   */
  async getPublicCollections(
    params: ListParams = {}
  ): Promise<PaginatedResponse<Collection>> {
    return apiClient.get<PaginatedResponse<Collection>>(
      '/api/collections/public',
      params
    );
  }

  /**
   * Check if image is in collection
   */
  isImageInCollection(
    collection: Collection,
    imageId: string
  ): boolean {
    if (!collection.items) return false;
    return collection.items.some((item) => item.imageId === imageId);
  }

  /**
   * Get collection item count
   */
  getItemCount(collection: Collection): number {
    return collection._count?.items || collection.items?.length || 0;
  }

  /**
   * Get collection preview images (first 4 items)
   */
  getPreviewImages(collection: Collection): string[] {
    if (!collection.items) return [];

    return collection.items
      .slice(0, 4)
      .map((item) => item.image?.thumbnailUrl || item.image?.url || '')
      .filter(Boolean);
  }

  /**
   * Format collection date for display
   */
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  /**
   * Validate collection name
   */
  validateCollectionName(name: string): {
    valid: boolean;
    error?: string;
  } {
    if (!name || name.trim().length === 0) {
      return { valid: false, error: 'Collection name is required' };
    }

    if (name.length > 100) {
      return { valid: false, error: 'Collection name must be 100 characters or less' };
    }

    return { valid: true };
  }

  /**
   * Validate collection description
   */
  validateCollectionDescription(description?: string): {
    valid: boolean;
    error?: string;
  } {
    if (!description) {
      return { valid: true };
    }

    if (description.length > 500) {
      return { valid: false, error: 'Description must be 500 characters or less' };
    }

    return { valid: true };
  }

  /**
   * Generate unique order value for new item
   */
  getNextOrder(collection: Collection): number {
    if (!collection.items || collection.items.length === 0) {
      return 0;
    }

    const maxOrder = Math.max(...collection.items.map((item) => item.order));
    return maxOrder + 1;
  }

  /**
   * Sort collection items by order
   */
  sortItemsByOrder(items: CollectionItem[]): CollectionItem[] {
    return [...items].sort((a, b) => a.order - b.order);
  }
}

export const collectionsService = new CollectionsService();
