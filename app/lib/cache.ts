// T007: localStorage caching utilities

import type { CachedData } from '../types/github';

const CACHE_PREFIX = 'github:';
const DEFAULT_TTL = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

export function getCache<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;

  try {
    const item = localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!item) return null;

    const cached: CachedData<T> = JSON.parse(item);

    // Check if cache has expired
    if (Date.now() > cached.expiresAt) {
      localStorage.removeItem(`${CACHE_PREFIX}${key}`);
      return null;
    }

    return cached.data;
  } catch (error) {
    console.error('Cache read error:', error);
    return null;
  }
}

export function setCache<T>(key: string, data: T, ttl: number = DEFAULT_TTL): void {
  if (typeof window === 'undefined') return;

  try {
    const cached: CachedData<T> = {
      data,
      timestamp: Date.now(),
      expiresAt: Date.now() + ttl,
    };

    localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(cached));
  } catch (error) {
    console.error('Cache write error:', error);
    // Fail gracefully - app will work without cache
  }
}

export function clearCache(key?: string): void {
  if (typeof window === 'undefined') return;

  try {
    if (key) {
      localStorage.removeItem(`${CACHE_PREFIX}${key}`);
    } else {
      // Clear all GitHub-related cache
      const keys = Object.keys(localStorage);
      keys.forEach((k) => {
        if (k.startsWith(CACHE_PREFIX)) {
          localStorage.removeItem(k);
        }
      });
    }
  } catch (error) {
    console.error('Cache clear error:', error);
  }
}
