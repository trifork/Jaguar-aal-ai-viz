// T006, T008, T028 & T041: GitHub API fetch wrapper and Trifork repos fetcher

import type { Repository, RateLimitInfo, Commit, Contributor } from '../types/github';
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
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const allRepos: any[] = [];

  // Fetch 3 pages (100 repos per page)
  for (let page = 1; page <= 3; page++) {
    console.log(`Fetching Trifork repos page ${page}/3...`);

    const endpoint = `/orgs/${TRIFORK_ORG}/repos?per_page=100&page=${page}&type=public&sort=pushed&direction=desc`;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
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

/**
 * Fetch commits for a specific repository
 * @param owner - Repository owner (e.g., 'trifork')
 * @param repo - Repository name
 * @param perPage - Number of commits per page (max 100)
 * @param maxPages - Maximum number of pages to fetch
 */
export async function fetchCommits(
  owner: string,
  repo: string,
  perPage: number = 100,
  maxPages: number = 3
): Promise<Commit[]> {
  const allCommits: Commit[] = [];

  for (let page = 1; page <= maxPages; page++) {
    const endpoint = `/repos/${owner}/${repo}/commits?per_page=${perPage}&page=${page}`;

    try {
      const commits = await fetchWithCache<Commit[]>(endpoint);
      allCommits.push(...commits);

      // Stop if we got fewer than requested (last page)
      if (commits.length < perPage) {
        break;
      }
    } catch (error) {
      console.error(`Error fetching commits for ${owner}/${repo} page ${page}:`, error);
      break;
    }
  }

  console.log(`Fetched ${allCommits.length} commits for ${owner}/${repo}`);
  return allCommits;
}

/**
 * Fetch contributors for a specific repository
 * @param owner - Repository owner (e.g., 'trifork')
 * @param repo - Repository name
 * @param perPage - Number of contributors per page (max 100)
 */
export async function fetchContributors(
  owner: string,
  repo: string,
  perPage: number = 100
): Promise<Contributor[]> {
  const endpoint = `/repos/${owner}/${repo}/contributors?per_page=${perPage}&anon=false`;

  try {
    const contributors = await fetchWithCache<Contributor[]>(endpoint);
    console.log(`Fetched ${contributors.length} contributors for ${owner}/${repo}`);
    return contributors;
  } catch (error) {
    console.error(`Error fetching contributors for ${owner}/${repo}:`, error);
    return [];
  }
}
