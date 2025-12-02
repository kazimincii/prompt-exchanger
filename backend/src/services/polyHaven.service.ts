/**
 * Poly Haven API Client
 * 
 * HDRI ve Texture asset'leri için Poly Haven API entegrasyonu.
 * https://polyhaven.com/api
 */

import { logger } from '../utils/logger';

// ============================================
// TYPES
// ============================================

export interface PolyHavenAsset {
  id: string;
  name: string;
  type: 'hdris' | 'textures' | 'models';
  categories: string[];
  tags: string[];
  authors: string[];
  datePublished: string;
  downloadCount: number;
  thumbnailUrl: string;
  previewUrl: string;
  downloads: Record<string, PolyHavenDownload>;
}

export interface PolyHavenDownload {
  url: string;
  size: number;
  md5?: string;
}

export interface PolyHavenSearchParams {
  type?: 'hdris' | 'textures' | 'models';
  categories?: string[];
  search?: string;
  limit?: number;
  offset?: number;
}

export interface PolyHavenCategory {
  name: string;
  count: number;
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
// POLY HAVEN CLIENT
// ============================================

const BASE_URL = 'https://api.polyhaven.com';

class PolyHavenClient {
  private async fetch<T>(endpoint: string): Promise<T> {
    const cacheKey = `polyhaven:${endpoint}`;
    const cached = getCached<T>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        headers: {
          'User-Agent': 'PromptBuilder/1.0',
        },
      });

      if (!response.ok) {
        throw new Error(`Poly Haven API error: ${response.status}`);
      }

      const data = await response.json() as T;
      setCache(cacheKey, data);
      return data;
    } catch (error) {
      logger.error('Poly Haven API request failed', { endpoint, error });
      throw error;
    }
  }

  /**
   * Get all assets of a specific type
   */
  async getAssets(type: 'hdris' | 'textures' | 'models'): Promise<Record<string, PolyHavenAsset>> {
    const data = await this.fetch<Record<string, any>>(`/assets?t=${type}`);
    
    // Transform to our format
    const assets: Record<string, PolyHavenAsset> = {};
    for (const [id, asset] of Object.entries(data)) {
      assets[id] = {
        id,
        name: asset.name || id,
        type,
        categories: asset.categories || [],
        tags: asset.tags || [],
        authors: Object.keys(asset.authors || {}),
        datePublished: asset.date_published || '',
        downloadCount: asset.download_count || 0,
        thumbnailUrl: `https://cdn.polyhaven.com/asset_img/thumbs/${id}.png?width=256`,
        previewUrl: `https://cdn.polyhaven.com/asset_img/primary/${id}.png?width=512`,
        downloads: {},
      };
    }
    
    return assets;
  }

  /**
   * Get asset details including download links
   */
  async getAssetDetails(id: string): Promise<PolyHavenAsset | null> {
    try {
      const [info, files] = await Promise.all([
        this.fetch<any>(`/info/${id}`),
        this.fetch<any>(`/files/${id}`),
      ]);

      // Determine type from info
      const type = info.type === 0 ? 'hdris' : info.type === 1 ? 'textures' : 'models';

      // Parse downloads
      const downloads: Record<string, PolyHavenDownload> = {};
      
      if (type === 'hdris' && files.hdri) {
        for (const [res, formats] of Object.entries(files.hdri as Record<string, any>)) {
          for (const [format, data] of Object.entries(formats as Record<string, any>)) {
            downloads[`${res}_${format}`] = {
              url: data.url,
              size: data.size,
              md5: data.md5,
            };
          }
        }
      } else if (type === 'textures') {
        // Handle texture maps
        for (const [mapType, resolutions] of Object.entries(files as Record<string, any>)) {
          if (typeof resolutions === 'object') {
            for (const [res, formats] of Object.entries(resolutions as Record<string, any>)) {
              if (typeof formats === 'object') {
                for (const [format, data] of Object.entries(formats as Record<string, any>)) {
                  if (data?.url) {
                    downloads[`${mapType}_${res}_${format}`] = {
                      url: data.url,
                      size: data.size || 0,
                    };
                  }
                }
              }
            }
          }
        }
      }

      return {
        id,
        name: info.name || id,
        type,
        categories: info.categories || [],
        tags: info.tags || [],
        authors: Object.keys(info.authors || {}),
        datePublished: info.date_published || '',
        downloadCount: info.download_count || 0,
        thumbnailUrl: `https://cdn.polyhaven.com/asset_img/thumbs/${id}.png?width=256`,
        previewUrl: `https://cdn.polyhaven.com/asset_img/primary/${id}.png?width=512`,
        downloads,
      };
    } catch (error) {
      logger.error('Failed to get asset details', { id, error });
      return null;
    }
  }

  /**
   * Search assets
   */
  async searchAssets(params: PolyHavenSearchParams): Promise<PolyHavenAsset[]> {
    const type = params.type || 'hdris';
    const allAssets = await this.getAssets(type);
    
    let results = Object.values(allAssets);

    // Filter by categories
    if (params.categories && params.categories.length > 0) {
      results = results.filter(asset => 
        params.categories!.some(cat => asset.categories.includes(cat))
      );
    }

    // Filter by search term
    if (params.search) {
      const searchLower = params.search.toLowerCase();
      results = results.filter(asset =>
        asset.name.toLowerCase().includes(searchLower) ||
        asset.tags.some(tag => tag.toLowerCase().includes(searchLower)) ||
        asset.categories.some(cat => cat.toLowerCase().includes(searchLower))
      );
    }

    // Sort by download count (popularity)
    results.sort((a, b) => b.downloadCount - a.downloadCount);

    // Pagination
    const offset = params.offset || 0;
    const limit = params.limit || 20;
    
    return results.slice(offset, offset + limit);
  }

  /**
   * Get categories for a type
   */
  async getCategories(type: 'hdris' | 'textures' | 'models'): Promise<PolyHavenCategory[]> {
    const data = await this.fetch<Record<string, number>>(`/categories/${type}`);
    
    return Object.entries(data)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }

  /**
   * Get HDRI categories with common presets
   */
  async getHDRICategories(): Promise<PolyHavenCategory[]> {
    return this.getCategories('hdris');
  }

  /**
   * Get texture categories
   */
  async getTextureCategories(): Promise<PolyHavenCategory[]> {
    return this.getCategories('textures');
  }

  /**
   * Search HDRIs by time of day / lighting condition
   */
  async searchHDRIsByCondition(condition: 'day' | 'night' | 'sunset' | 'overcast' | 'indoor'): Promise<PolyHavenAsset[]> {
    const categoryMap: Record<string, string[]> = {
      day: ['clear sky', 'partly cloudy', 'outdoor'],
      night: ['night', 'evening'],
      sunset: ['sunset', 'sunrise', 'golden hour'],
      overcast: ['overcast', 'cloudy'],
      indoor: ['indoor', 'studio', 'interior'],
    };

    const categories = categoryMap[condition] || [];
    
    return this.searchAssets({
      type: 'hdris',
      categories,
      limit: 20,
    });
  }

  /**
   * Get popular HDRIs
   */
  async getPopularHDRIs(limit: number = 10): Promise<PolyHavenAsset[]> {
    return this.searchAssets({
      type: 'hdris',
      limit,
    });
  }

  /**
   * Get popular textures by category
   */
  async getPopularTextures(category?: string, limit: number = 10): Promise<PolyHavenAsset[]> {
    return this.searchAssets({
      type: 'textures',
      categories: category ? [category] : undefined,
      limit,
    });
  }
}

export const polyHavenClient = new PolyHavenClient();
export default polyHavenClient;
