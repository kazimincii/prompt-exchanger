/**
 * LRU Cache for Image Analysis
 * 
 * Provides caching with TTL and LRU eviction for analysis results.
 * 
 * @module image-analysis/cache
 */

import { generateCacheKey, DEFAULT_HASH_SEED } from './hash';

// Cache configuration
const DEFAULT_MAX_SIZE = 256;
const DEFAULT_TTL_MS = 10 * 60 * 1000; // 10 minutes

/**
 * Cache entry interface
 */
export interface CacheEntry<T> {
  value: T;
  timestamp: number;
  accessCount: number;
}

/**
 * LRU Cache with TTL support.
 * Evicts oldest entries when max size is reached.
 */
export class LRUCache<T> {
  private cache: Map<string, CacheEntry<T>>;
  private readonly maxSize: number;
  private readonly ttlMs: number;
  
  constructor(maxSize: number = DEFAULT_MAX_SIZE, ttlMs: number = DEFAULT_TTL_MS) {
    this.cache = new Map();
    this.maxSize = maxSize;
    this.ttlMs = ttlMs;
  }
  
  /**
   * Gets a value from the cache.
   * Returns null if not found or expired.
   * Updates access order on hit.
   */
  get(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return null;
    }
    
    // Check TTL
    if (this.isExpired(entry)) {
      this.cache.delete(key);
      return null;
    }
    
    // Update access (move to end for LRU)
    entry.accessCount++;
    this.cache.delete(key);
    this.cache.set(key, entry);
    
    return entry.value;
  }

  /**
   * Sets a value in the cache.
   * Evicts oldest entry if max size is reached.
   */
  set(key: string, value: T): void {
    // Remove existing entry if present
    if (this.cache.has(key)) {
      this.cache.delete(key);
    }
    
    // Evict oldest if at capacity
    while (this.cache.size >= this.maxSize) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) {
        this.cache.delete(oldestKey);
      }
    }
    
    // Add new entry
    this.cache.set(key, {
      value,
      timestamp: Date.now(),
      accessCount: 1
    });
  }
  
  /**
   * Checks if a key exists and is not expired.
   */
  has(key: string): boolean {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return false;
    }
    
    if (this.isExpired(entry)) {
      this.cache.delete(key);
      return false;
    }
    
    return true;
  }
  
  /**
   * Deletes a key from the cache.
   */
  delete(key: string): boolean {
    return this.cache.delete(key);
  }
  
  /**
   * Clears all entries from the cache.
   */
  clear(): void {
    this.cache.clear();
  }
  
  /**
   * Returns the current size of the cache.
   */
  get size(): number {
    return this.cache.size;
  }
  
  /**
   * Checks if an entry is expired.
   */
  private isExpired(entry: CacheEntry<T>): boolean {
    return Date.now() - entry.timestamp > this.ttlMs;
  }
  
  /**
   * Removes all expired entries.
   */
  prune(): number {
    let pruned = 0;
    
    for (const [key, entry] of this.cache.entries()) {
      if (this.isExpired(entry)) {
        this.cache.delete(key);
        pruned++;
      }
    }
    
    return pruned;
  }
  
  /**
   * Gets cache statistics.
   */
  getStats(): { size: number; maxSize: number; ttlMs: number } {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      ttlMs: this.ttlMs
    };
  }
}

// Singleton cache instance for image analysis
let analysisCache: LRUCache<unknown> | null = null;

/**
 * Gets the shared analysis cache instance.
 */
export function getAnalysisCache<T>(): LRUCache<T> {
  if (!analysisCache) {
    analysisCache = new LRUCache<T>(DEFAULT_MAX_SIZE, DEFAULT_TTL_MS);
  }
  return analysisCache as LRUCache<T>;
}

/**
 * Creates a cache key for image analysis.
 */
export function createAnalysisCacheKey(url: string, seed: number = DEFAULT_HASH_SEED): string {
  return generateCacheKey(url, seed);
}
