/**
 * API Keys API Service
 * Handles API key management
 */

import { apiClient } from './client';

export interface ApiKey {
  id: string;
  name: string;
  key?: string; // Only returned once when created
  permissions: ApiKeyPermissions;
  lastUsedAt?: string;
  expiresAt?: string;
  createdAt: string;
  isExpired?: boolean;
  daysUntilExpiry?: number | null;
}

export interface ApiKeyPermissions {
  imageGeneration?: boolean;
  videoGeneration?: boolean;
  marketplace?: boolean;
  templates?: boolean;
  analytics?: boolean;
}

export interface CreateApiKeyData {
  name: string;
  permissions?: ApiKeyPermissions;
  expiresInDays?: number;
}

export interface UpdateApiKeyData {
  name?: string;
  permissions?: ApiKeyPermissions;
  expiresInDays?: number;
}

export interface ApiKeyWithWarning extends ApiKey {
  warning?: string;
}

export interface ApiKeyStats {
  totalRequests: number;
  lastUsedAt?: string;
  createdAt: string;
  daysActive: number;
}

export interface SuccessResponse {
  success: boolean;
  message?: string;
}

export interface ApiKeysListResponse {
  data: ApiKey[];
  total: number;
}

class ApiKeysService {
  /**
   * Create a new API key
   */
  async createApiKey(data: CreateApiKeyData): Promise<ApiKeyWithWarning> {
    return apiClient.post<ApiKeyWithWarning>('/api/keys', data);
  }

  /**
   * List user's API keys
   */
  async listApiKeys(): Promise<ApiKeysListResponse> {
    return apiClient.get<ApiKeysListResponse>('/api/keys');
  }

  /**
   * Get API key details by ID
   */
  async getApiKeyById(keyId: string): Promise<ApiKey> {
    return apiClient.get<ApiKey>(`/api/keys/${keyId}`);
  }

  /**
   * Update API key
   */
  async updateApiKey(
    keyId: string,
    data: UpdateApiKeyData
  ): Promise<ApiKey> {
    return apiClient.patch<ApiKey>(`/api/keys/${keyId}`, data);
  }

  /**
   * Revoke (delete) API key
   */
  async revokeApiKey(keyId: string): Promise<SuccessResponse> {
    return apiClient.delete<SuccessResponse>(`/api/keys/${keyId}`);
  }

  /**
   * Rotate API key (revoke old, create new)
   */
  async rotateApiKey(keyId: string): Promise<ApiKeyWithWarning> {
    return apiClient.post<ApiKeyWithWarning>(`/api/keys/${keyId}/rotate`);
  }

  /**
   * Get API key usage stats
   */
  async getApiKeyStats(keyId: string): Promise<ApiKeyStats> {
    return apiClient.get<ApiKeyStats>(`/api/keys/${keyId}/stats`);
  }

  /**
   * Copy API key to clipboard
   */
  async copyToClipboard(key: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(key);
      return true;
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      return false;
    }
  }

  /**
   * Mask API key for display (show only first/last chars)
   */
  maskApiKey(key: string): string {
    if (key.length <= 12) return '****';

    const prefix = key.substring(0, 8);
    const suffix = key.substring(key.length - 4);
    return `${prefix}...${suffix}`;
  }

  /**
   * Check if API key is expired
   */
  isExpired(apiKey: ApiKey): boolean {
    if (!apiKey.expiresAt) return false;
    return new Date(apiKey.expiresAt) < new Date();
  }

  /**
   * Check if API key is expiring soon (within 7 days)
   */
  isExpiringSoon(apiKey: ApiKey): boolean {
    if (!apiKey.expiresAt) return false;

    const expiryDate = new Date(apiKey.expiresAt);
    const now = new Date();
    const daysUntilExpiry = Math.ceil(
      (expiryDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)
    );

    return daysUntilExpiry > 0 && daysUntilExpiry <= 7;
  }

  /**
   * Get expiry status badge color
   */
  getExpiryStatusColor(apiKey: ApiKey): string {
    if (this.isExpired(apiKey)) return 'red';
    if (this.isExpiringSoon(apiKey)) return 'orange';
    return 'green';
  }

  /**
   * Get expiry status text
   */
  getExpiryStatusText(apiKey: ApiKey): string {
    if (!apiKey.expiresAt) return 'Never expires';
    if (this.isExpired(apiKey)) return 'Expired';
    if (apiKey.daysUntilExpiry !== null && apiKey.daysUntilExpiry !== undefined) {
      if (apiKey.daysUntilExpiry === 0) return 'Expires today';
      if (apiKey.daysUntilExpiry === 1) return 'Expires tomorrow';
      if (apiKey.daysUntilExpiry <= 7) return `Expires in ${apiKey.daysUntilExpiry} days`;
      if (apiKey.daysUntilExpiry <= 30) return `Expires in ${Math.ceil(apiKey.daysUntilExpiry / 7)} weeks`;
      return `Expires in ${Math.ceil(apiKey.daysUntilExpiry / 30)} months`;
    }
    return 'Active';
  }

  /**
   * Format last used date
   */
  formatLastUsed(apiKey: ApiKey): string {
    if (!apiKey.lastUsedAt) return 'Never used';

    const date = new Date(apiKey.lastUsedAt);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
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
   * Validate API key name
   */
  validateKeyName(name: string): { valid: boolean; error?: string } {
    if (!name || name.trim().length === 0) {
      return { valid: false, error: 'API key name is required' };
    }

    if (name.length > 100) {
      return { valid: false, error: 'API key name must be 100 characters or less' };
    }

    return { valid: true };
  }

  /**
   * Validate expiry days
   */
  validateExpiryDays(days?: number): { valid: boolean; error?: string } {
    if (days === undefined) {
      return { valid: true };
    }

    if (days < 1 || days > 365) {
      return { valid: false, error: 'Expiry must be between 1 and 365 days' };
    }

    return { valid: true };
  }

  /**
   * Get permission label
   */
  getPermissionLabel(permission: keyof ApiKeyPermissions): string {
    const labels: Record<keyof ApiKeyPermissions, string> = {
      imageGeneration: 'Image Generation',
      videoGeneration: 'Video Generation',
      marketplace: 'Marketplace Access',
      templates: 'Template Access',
      analytics: 'Analytics Access',
    };

    return labels[permission] || permission;
  }

  /**
   * Get permission description
   */
  getPermissionDescription(permission: keyof ApiKeyPermissions): string {
    const descriptions: Record<keyof ApiKeyPermissions, string> = {
      imageGeneration: 'Generate images using AI models',
      videoGeneration: 'Generate videos using AI models',
      marketplace: 'Access marketplace features and purchase templates',
      templates: 'Access and use prompt templates',
      analytics: 'View analytics and usage statistics',
    };

    return descriptions[permission] || '';
  }

  /**
   * Get enabled permissions count
   */
  getEnabledPermissionsCount(permissions: ApiKeyPermissions): number {
    return Object.values(permissions).filter(Boolean).length;
  }

  /**
   * Get enabled permissions list
   */
  getEnabledPermissions(permissions: ApiKeyPermissions): string[] {
    return Object.entries(permissions)
      .filter(([_, enabled]) => enabled)
      .map(([key]) => this.getPermissionLabel(key as keyof ApiKeyPermissions));
  }
}

export const apiKeysService = new ApiKeysService();
