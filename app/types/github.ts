// T005: TypeScript interfaces for GitHub data and application state

export type ActivityLevel = 'high' | 'medium' | 'low';

export interface Repository {
  // API fields from GitHub
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  size: number;
  open_issues_count: number;
  topics: string[];

  // Computed fields
  activityLevel: ActivityLevel;
  daysSinceLastPush: number;
  popularityScore: number;
}

export interface ActivityCluster {
  level: ActivityLevel;
  repositories: Repository[];
  count: number;
  color: string;
}

export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number; // Unix timestamp
}

export interface CachedData<T = any> {
  data: T;
  timestamp: number;
  expiresAt: number;
}
