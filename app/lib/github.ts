// T006 & T008: GitHub API fetch wrapper and Trifork repos fetcher

import type { Repository, RateLimitInfo } from '../types/github';
import { getCache, setCache } from './cache';
import { transformRepository } from './clustering';

const GITHUB_API_BASE = 'https://api.github.com';
const TRIFORK_ORG = 'trifork';

let rateLimitInfo: RateLimitInfo | null = null;

/**
 * Fetch wrapper with rate limit tracking and caching
 */
async function fetchWithCache<T>(
  endpoint: string,
  useCache: boolean = true
): Promise<T> {
  const cacheKey = endpoint;

  // Check cache first
  if (useCache) {
    const cached = getCache<T>(cacheKey);
    if (cached) {
      console.log(`Cache hit for: ${endpoint}`);
      return cached;
    }
  }

  // Check rate limit before making request
  if (rateLimitInfo && rateLimitInfo.remaining <= 0) {
    const resetDate = new Date(rateLimitInfo.reset * 1000);
    throw new Error(
      `GitHub API rate limit exceeded. Resets at ${resetDate.toLocaleTimeString()}`
    );
  }

  // Make request
  const url = `${GITHUB_API_BASE}${endpoint}`;
  const response = await fetch(url, {
    headers: {
      Accept: 'application/vnd.github.v3+json',
      'User-Agent': 'Viz-Demo-App/1.0',
    },
  });

  // Update rate limit info from headers
  const limit = response.headers.get('X-RateLimit-Limit');
  const remaining = response.headers.get('X-RateLimit-Remaining');
  const reset = response.headers.get('X-RateLimit-Reset');

  if (limit && remaining && reset) {
    rateLimitInfo = {
      limit: parseInt(limit, 10),
      remaining: parseInt(remaining, 10),
      reset: parseInt(reset, 10),
    };
  }

  // Handle errors
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      `GitHub API error: ${response.status} ${
        errorData.message || response.statusText
      }`
    );
  }

  const data = await response.json();

  // Cache the response
  if (useCache) {
    setCache(cacheKey, data);
  }

  return data;
}

/**
 * Fetch all Trifork public repositories (272 repos across 3 pages)
 */
export async function fetchTriforkRepos(): Promise<Repository[]> {
  const allRepos: any[] = [];

  // Fetch 3 pages (100 repos per page)
  for (let page = 1; page <= 3; page++) {
    console.log(`Fetching Trifork repos page ${page}/3...`);

    const endpoint = `/orgs/${TRIFORK_ORG}/repos?per_page=100&page=${page}&type=public&sort=pushed&direction=desc`;
    const repos = await fetchWithCache<any[]>(endpoint);

    allRepos.push(...repos);

    // Stop early if we got fewer than 100 (last page)
    if (repos.length < 100) {
      break;
    }
  }

  console.log(`Fetched ${allRepos.length} Trifork repositories`);

  // Transform to our Repository type with computed fields
  return allRepos.map(transformRepository);
}

/**
 * Get current rate limit information
 */
export function getRateLimitInfo(): RateLimitInfo | null {
  return rateLimitInfo;
}

/**
 * Clear rate limit info (for testing)
 */
export function clearRateLimitInfo(): void {
  rateLimitInfo = null;
}
