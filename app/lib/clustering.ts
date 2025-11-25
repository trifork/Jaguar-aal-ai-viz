// T009, T010 & T033: Activity level calculation and clustering logic

import type { Repository, ActivityLevel, ActivityCluster, Commit, MonthlyCommitData } from '../types/github';

// Activity level thresholds (in days)
const HIGH_ACTIVITY_THRESHOLD = 90; // < 90 days
const MEDIUM_ACTIVITY_THRESHOLD = 365; // < 365 days

// Color mapping for activity levels
const ACTIVITY_COLORS: Record<ActivityLevel, string> = {
  high: '#10b981', // green-500
  medium: '#f59e0b', // amber-500
  low: '#ef4444', // red-500
};

/**
 * Calculate days since last push
 */
function calculateDaysSinceLastPush(pushedAt: string): number {
  const pushDate = new Date(pushedAt);
  const now = new Date();
  const diffMs = now.getTime() - pushDate.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Calculate activity level based on last push date
 */
export function calculateActivityLevel(pushedAt: string): ActivityLevel {
  const daysSince = calculateDaysSinceLastPush(pushedAt);

  if (daysSince < HIGH_ACTIVITY_THRESHOLD) return 'high';
  if (daysSince < MEDIUM_ACTIVITY_THRESHOLD) return 'medium';
  return 'low';
}

/**
 * Calculate popularity score (stars + forks * 2)
 */
export function calculatePopularityScore(
  stars: number,
  forks: number
): number {
  return stars + forks * 2;
}

/**
 * Transform raw GitHub API repository into our Repository type
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function transformRepository(raw: any): Repository {
  const daysSinceLastPush = calculateDaysSinceLastPush(raw.pushed_at);
  const activityLevel = calculateActivityLevel(raw.pushed_at);
  const popularityScore = calculatePopularityScore(
    raw.stargazers_count,
    raw.forks_count
  );

  return {
    id: raw.id,
    name: raw.name,
    full_name: raw.full_name,
    description: raw.description,
    html_url: raw.html_url,
    language: raw.language,
    stargazers_count: raw.stargazers_count,
    forks_count: raw.forks_count,
    created_at: raw.created_at,
    updated_at: raw.updated_at,
    pushed_at: raw.pushed_at,
    size: raw.size,
    open_issues_count: raw.open_issues_count,
    topics: raw.topics || [],
    activityLevel,
    daysSinceLastPush,
    popularityScore,
  };
}

/**
 * Cluster repositories by activity level
 */
export function clusterByActivity(repos: Repository[]): ActivityCluster[] {
  const clusters: Record<ActivityLevel, Repository[]> = {
    high: [],
    medium: [],
    low: [],
  };

  // Group repositories by activity level
  repos.forEach((repo) => {
    clusters[repo.activityLevel].push(repo);
  });

  // Create cluster objects
  return [
    {
      level: 'high',
      repositories: clusters.high,
      count: clusters.high.length,
      color: ACTIVITY_COLORS.high,
    },
    {
      level: 'medium',
      repositories: clusters.medium,
      count: clusters.medium.length,
      color: ACTIVITY_COLORS.medium,
    },
    {
      level: 'low',
      repositories: clusters.low,
      count: clusters.low.length,
      color: ACTIVITY_COLORS.low,
    },
  ];
}

/**
 * Transform commits into monthly aggregated timeline data
 * @param commits - Array of commit objects
 * @returns Array of monthly commit counts, sorted chronologically
 */
export function aggregateCommitsByMonth(commits: Commit[]): MonthlyCommitData[] {
  // Group commits by month
  const monthlyMap = new Map<string, number>();

  commits.forEach((commit) => {
    const date = new Date(commit.commit.author.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

    monthlyMap.set(monthKey, (monthlyMap.get(monthKey) || 0) + 1);
  });

  // Convert to array and sort chronologically
  const monthlyData: MonthlyCommitData[] = Array.from(monthlyMap.entries())
    .map(([month, commits]) => ({ month, commits }))
    .sort((a, b) => a.month.localeCompare(b.month));

  return monthlyData;
}
