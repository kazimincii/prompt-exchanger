/**
 * AmbientCG API Client
 * 
 * PBR Texture ve Material asset'leri için AmbientCG API entegrasyonu.
 * https://ambientcg.com/api/v2/
 */

import { logger } from '../utils/logger';

// ============================================
// TYPES
// ============================================

export interface AmbientCGAsset {
  id: string;
  name: string;
  category: string;
  tags: string[];
  creationDate: string;
  dimensionX: number;
  dimensionY: number;
  description: string;
  previewImage: string;
  thumbnailImage: string;
  downloads: AmbientCGDownload[];
  downloadCount: number;
}

export interface AmbientCGDownload {
  attribute: string; // e.g., "1K-JPG", "2K-PNG", "4K-EXR"
  resolution: string;
  format: string;
  url: string;
  size: number;
}

export interface AmbientCGSearchParams {
  q?: string; // Search query
  category?: string; // Filter by category
  method?: 'PBRPhotogrammetry' | 'PBRProcedural' | 'PBRApproximated';
  sort?: 'Latest' | 'Popular' | 'Alphabet';
  limit?: number;
  offset?: number;
}

export interface AmbientCGCategory {
  name: string;
  assetCount: number;
}

export interface AmbientCGStats {
  totalAssets: number;
  totalDownloads: number;
  categories: AmbientCGCategory[];
}

// ============================================
// CACHE
// ============================================

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry<unknown>>();
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (entry && entry.expiresAt > Date.now()) {
    return entry.data as T;
  }
  cache.delete(key);
  return null;
}

function setCache<T>(key: string, data: T, ttl: number = CACHE_TTL): void {
  cache.set(key, {
    data,
    expiresAt: Date.now() + ttl,
  });
}

// ============================================
// AMBIENT CG CLIENT
// ============================================

const BASE_URL = 'https://ambientcg.com/api/v2';

class AmbientCGClient {
  private async fetch<T>(endpoint: string, params: Record<string, any> = {}): Promise<T> {
    const queryParams = new URLSearchParams();
    
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        queryParams.set(key, String(value));
      }
    }

    const url = `${BASE_URL}${endpoint}?${queryParams.toString()}`;
    const cacheKey = `ambientcg:${url}`;
    
    const cached = getCached<T>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'PromptBuilder/1.0',
        },
      });

      if (!response.ok) {
        throw new Error(`AmbientCG API error: ${response.status}`);
      }

      const data = await response.json() as T;
      setCache(cacheKey, data);
      return data;
    } catch (error) {
      logger.error('AmbientCG API request failed', { endpoint, error });
      throw error;
    }
  }

  /**
   * Transform API response to our format
   */
  private transformAsset(raw: any): AmbientCGAsset {
    const downloads: AmbientCGDownload[] = [];
    
    if (raw.downloadFolders?.default?.downloadFiletypeCategories?.zip?.downloads) {
      for (const dl of raw.downloadFolders.default.downloadFiletypeCategories.zip.downloads) {
        downloads.push({
          attribute: dl.attribute || '',
          resolution: dl.attribute?.split('-')[0] || '',
          format: dl.attribute?.split('-')[1] || '',
          url: dl.downloadLink || dl.rawLink || '',
          size: dl.size || 0,
        });
      }
    }

    return {
      id: raw.assetId || '',
      name: raw.displayName || raw.assetId || '',
      category: raw.dataType || '',
      tags: raw.tags || [],
      creationDate: raw.creationDate || '',
      dimensionX: raw.dimensionX || 0,
      dimensionY: raw.dimensionY || 0,
      description: raw.description || '',
      previewImage: raw.previewImage?.['1024-PNG'] || raw.previewImage?.['512-PNG'] || '',
      thumbnailImage: raw.previewImage?.['256-PNG'] || raw.previewImage?.['128-PNG'] || '',
      downloads,
      downloadCount: raw.downloadCount || 0,
    };
  }

  /**
   * Search for materials/textures
   */
  async searchAssets(params: AmbientCGSearchParams = {}): Promise<{
    assets: AmbientCGAsset[];
    totalCount: number;
  }> {
    const response = await this.fetch<any>('/full_json', {
      q: params.q,
      type: params.category,
      method: params.method,
      sort: params.sort || 'Popular',
      limit: params.limit || 20,
      offset: params.offset || 0,
      include: 'downloadData,displayData,tagData,previewData,dimensionsData',
    });

    const assets = (response.foundAssets || []).map((a: any) => this.transformAsset(a));
    
    return {
      assets,
      totalCount: response.numberOfResults || assets.length,
    };
  }

  /**
   * Get asset by ID
   */
  async getAsset(assetId: string): Promise<AmbientCGAsset | null> {
    try {
      const response = await this.fetch<any>('/full_json', {
        id: assetId,
        include: 'downloadData,displayData,tagData,previewData,dimensionsData',
      });

      if (response.foundAssets && response.foundAssets.length > 0) {
        return this.transformAsset(response.foundAssets[0]);
      }

      return null;
    } catch (error) {
      logger.error('Failed to get AmbientCG asset', { assetId, error });
      return null;
    }
  }

  /**
   * Get all available categories
   */
  async getCategories(): Promise<AmbientCGCategory[]> {
    const cacheKey = 'ambientcg:categories';
    const cached = getCached<AmbientCGCategory[]>(cacheKey);
    if (cached) {
      return cached;
    }

    // AmbientCG doesn't have a direct categories endpoint,
    // so we define common categories manually
    const categories: AmbientCGCategory[] = [
      { name: 'Bricks', assetCount: 100 },
      { name: 'Concrete', assetCount: 80 },
      { name: 'Fabric', assetCount: 60 },
      { name: 'Ground', assetCount: 120 },
      { name: 'Metal', assetCount: 90 },
      { name: 'Marble', assetCount: 40 },
      { name: 'Plaster', assetCount: 50 },
      { name: 'Rock', assetCount: 70 },
      { name: 'Tiles', assetCount: 85 },
      { name: 'Wood', assetCount: 110 },
      { name: 'Leather', assetCount: 30 },
      { name: 'Paint', assetCount: 25 },
      { name: 'Roofing', assetCount: 35 },
      { name: 'Sand', assetCount: 20 },
      { name: 'Snow', assetCount: 15 },
    ];

    setCache(cacheKey, categories, 24 * 60 * 60 * 1000); // 24 hour cache
    return categories;
  }

  /**
   * Get popular materials
   */
  async getPopularMaterials(limit: number = 20): Promise<AmbientCGAsset[]> {
    const result = await this.searchAssets({
      sort: 'Popular',
      limit,
    });
    return result.assets;
  }

  /**
   * Get latest materials
   */
  async getLatestMaterials(limit: number = 20): Promise<AmbientCGAsset[]> {
    const result = await this.searchAssets({
      sort: 'Latest',
      limit,
    });
    return result.assets;
  }

  /**
   * Search materials by category
   */
  async getMaterialsByCategory(category: string, limit: number = 20): Promise<AmbientCGAsset[]> {
    const result = await this.searchAssets({
      category,
      limit,
    });
    return result.assets;
  }

  /**
   * Get PBR texture suggestions for prompt
   */
  async getTexturesForPrompt(keywords: string[]): Promise<AmbientCGAsset[]> {
    const searchQuery = keywords.join(' ');
    const result = await this.searchAssets({
      q: searchQuery,
      limit: 10,
    });
    return result.assets;
  }

  /**
   * Get download URL for specific resolution
   */
  getDownloadUrl(asset: AmbientCGAsset, resolution: '1K' | '2K' | '4K' = '2K'): string | null {
    const download = asset.downloads.find(d => d.resolution === resolution);
    return download?.url || asset.downloads[0]?.url || null;
  }
}

export const ambientCGClient = new AmbientCGClient();
export default ambientCGClient;
