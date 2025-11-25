# Quickstart: Trifork GitHub Repository Visualization

**Feature**: 001-trifork-repo-visualization
**Date**: 2025-11-25
**Prerequisites**: Node.js 18.17+, npm

## Overview

This guide helps developers implement the Trifork repository visualization feature. Follow these steps in order to build a working demo.

## Setup

### 1. Install Dependencies

```bash
npm install @nivo/core @nivo/scatterplot
```

**Why these packages?**
- `@nivo/core`: Core Nivo functionality and theming
- `@nivo/scatterplot`: Scatter plot for activity clustering visualization

**Bundle impact**: ~150KB gzipped (acceptable per spec)

### 2. Create Type Definitions

**File**: `app/types/github.ts`

```typescript
export type ActivityLevel = 'high' | 'medium' | 'low';

export interface Repository {
  // API fields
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
  reset: number;
}
```

## Implementation Steps

### Step 1: GitHub API Client

**File**: `app/lib/github.ts`

**Purpose**: Fetch and cache Trifork repositories

**Key functions**:
- `fetchTriforkRepos()`: Fetches all 272 repos across 3 pages
- `getRateLimitInfo()`: Returns current rate limit status
- Cache management with 24-hour TTL

**Implementation tips**:
1. Use native `fetch` API (no external library needed)
2. Store responses in localStorage with key `github:${url}`
3. Check cache before making requests
4. Update rate limit info from response headers

**Example**:
```typescript
export async function fetchTriforkRepos(): Promise<Repository[]> {
  const allRepos: any[] = [];

  // Fetch 3 pages (272 repos total)
  for (let page = 1; page <= 3; page++) {
    const url = `https://api.github.com/orgs/trifork/repos?per_page=100&page=${page}&type=public`;
    const repos = await fetchWithCache(url);
    allRepos.push(...repos);
  }

  // Transform and add computed fields
  return allRepos.map(transformRepository);
}
```

**Testing**:
- Open browser DevTools → Network tab
- First load: Should see 3 requests to `api.github.com`
- Reload page: Should see 0 requests (cache hit)

### Step 2: Activity Clustering Logic

**File**: `app/lib/clustering.ts`

**Purpose**: Calculate activity levels and group repositories

**Algorithm**:
```typescript
function calculateActivityLevel(pushedAt: string): ActivityLevel {
  const daysSince = (Date.now() - Date.parse(pushedAt)) / (1000 * 60 * 60 * 24);

  if (daysSince < 90) return 'high';
  if (daysSince < 365) return 'medium';
  return 'low';
}

export function clusterByActivity(repos: Repository[]): ActivityCluster[] {
  const clusters: Record<ActivityLevel, Repository[]> = {
    high: [],
    medium: [],
    low: []
  };

  repos.forEach(repo => {
    clusters[repo.activityLevel].push(repo);
  });

  return [
    { level: 'high', repositories: clusters.high, count: clusters.high.length, color: '#10b981' },
    { level: 'medium', repositories: clusters.medium, count: clusters.medium.length, color: '#f59e0b' },
    { level: 'low', repositories: clusters.low, count: clusters.low.length, color: '#ef4444' }
  ];
}
```

**Testing**:
- Check that all 272 repos are distributed across 3 clusters
- Verify counts: high + medium + low = 272

### Step 3: Main Visualization Component

**File**: `app/components/RepositoryVisualization.tsx`

**Purpose**: Container component that fetches data and orchestrates views

**Structure**:
```tsx
'use client';

import { useEffect, useState } from 'react';
import { fetchTriforkRepos } from '../lib/github';
import { clusterByActivity } from '../lib/clustering';
import ActivityCluster from './ActivityCluster';
import LoadingState from './LoadingState';

export default function RepositoryVisualization() {
  const [repos, setRepos] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await fetchTriforkRepos();
        setRepos(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  const clusters = clusterByActivity(repos);

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">Trifork Repository Visualization</h1>
      <ActivityCluster clusters={clusters} />
    </div>
  );
}
```

**Testing**:
- Load page → Should see loading state
- After ~2s → Should see visualization
- Check console for errors

### Step 4: Activity Cluster Visualization

**File**: `app/components/ActivityCluster.tsx`

**Purpose**: Nivo scatter plot showing repositories clustered by activity

**Nivo Configuration**:
```tsx
'use client';

import { ResponsiveScatterPlot } from '@nivo/scatterplot';
import type { ActivityCluster, Repository } from '../types/github';

interface Props {
  clusters: ActivityCluster[];
}

export default function ActivityCluster({ clusters }: Props) {
  // Transform clusters into Nivo data format
  const data = clusters.map(cluster => ({
    id: cluster.level,
    data: cluster.repositories.map(repo => ({
      x: repo.daysSinceLastPush,
      y: repo.popularityScore,
      name: repo.name,
      language: repo.language,
      url: repo.html_url
    }))
  }));

  return (
    <div style={{ height: '600px' }}>
      <ResponsiveScatterPlot
        data={data}
        margin={{ top: 60, right: 140, bottom: 70, left: 90 }}
        xScale={{ type: 'linear', min: 0, max: 'auto' }}
        yScale={{ type: 'linear', min: 0, max: 'auto' }}
        colors={['#10b981', '#f59e0b', '#ef4444']}
        axisBottom={{
          legend: 'Days Since Last Push',
          legendPosition: 'middle',
          legendOffset: 46
        }}
        axisLeft={{
          legend: 'Popularity (Stars + Forks × 2)',
          legendPosition: 'middle',
          legendOffset: -60
        }}
        tooltip={({ node }) => (
          <div className="bg-white p-2 shadow-lg rounded border">
            <strong>{node.data.name}</strong>
            <div>{node.data.language || 'Unknown'}</div>
            <div>{Math.round(node.data.x)} days ago</div>
          </div>
        )}
      />
    </div>
  );
}
```

**Visual Design Notes**:
- Use Tailwind colors matching activity levels
- Add hover tooltips for repository details
- Responsive sizing with ResponsiveScatterPlot

**Testing**:
- Hover over points → Should see tooltip with repo info
- Verify three distinct color groups (green, yellow, red)
- Check that chart is responsive (resize browser)

### Step 5: Loading State Component

**File**: `app/components/LoadingState.tsx`

**Purpose**: Professional loading indicator

```tsx
export default function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
      <p className="mt-4 text-gray-600">Loading Trifork repositories...</p>
    </div>
  );
}
```

### Step 6: Update Main Page

**File**: `app/page.tsx`

Replace the default Next.js content with:

```tsx
import RepositoryVisualization from './components/RepositoryVisualization';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50">
      <RepositoryVisualization />
    </main>
  );
}
```

## Development Workflow

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Watch for Changes
- Next.js has hot reload enabled by default
- Component changes reflect immediately
- No build step needed during development

### Check TypeScript Errors

```bash
npx tsc --noEmit
```

### Check ESLint

```bash
npm run lint
```

## Common Issues & Solutions

### Issue: "Module not found: @nivo/scatterplot"

**Solution**: Install Nivo dependencies
```bash
npm install @nivo/core @nivo/scatterplot
```

### Issue: Rate Limit Exceeded

**Symptoms**: Error message after 60+ requests

**Solution**:
- Clear localStorage: DevTools → Application → Local Storage → Clear
- Wait for rate limit reset (check error message for time)
- Caching should prevent this in normal usage

### Issue: Blank Screen

**Check**:
1. Browser console for errors
2. Network tab for failed API requests
3. React DevTools for component state

**Common causes**:
- Missing `'use client'` directive in client components
- Network error fetching GitHub API
- TypeScript type errors

### Issue: Chart Not Responsive

**Solution**: Ensure chart container has explicit height
```tsx
<div style={{ height: '600px' }}> {/* Required */}
  <ResponsiveScatterPlot ... />
</div>
```

## Performance Checklist

- [ ] First page load under 5 seconds
- [ ] Cache working (0 API calls on reload)
- [ ] Scatter plot renders smoothly (272 points)
- [ ] No console errors or warnings
- [ ] TypeScript compilation succeeds
- [ ] ESLint passes

## Demo Checklist

Before showing to stakeholders:

- [ ] Clear localStorage (fresh demo)
- [ ] Check internet connection
- [ ] Verify rate limit not exceeded (< 55 requests remaining)
- [ ] Test on Chrome/Firefox/Safari
- [ ] Prepare explanation of activity clustering logic
- [ ] Note: This is User Story 1 (P1) only - temporal/contributor views are P2/P3

## Next Steps (After MVP)

### User Story 2 (P2): Temporal Analysis
- Add timeline chart showing commit patterns
- Fetch commits on-demand when user clicks a repository
- Cache commit history separately

### User Story 3 (P3): Contributor Analysis
- Add contributor distribution view
- Fetch contributors on-demand
- Show shared contributors across repos

### Optional Enhancements
- Filter by programming language
- Search repositories by name
- Dark mode support
- Export data to CSV

## Architecture Diagram

```
┌─────────────────────┐
│   app/page.tsx      │  Server Component (shell)
└──────────┬──────────┘
           │ imports
           ▼
┌─────────────────────────────────────┐
│ app/components/                     │
│ RepositoryVisualization.tsx         │  'use client'
└──────────┬──────────────────────────┘
           │ uses
           ▼
┌──────────────────┐    ┌────────────────┐
│ app/lib/         │    │ app/components/│
│ - github.ts      │◄───┤ ActivityCluster│  Nivo Chart
│ - clustering.ts  │    │ LoadingState   │
│ - cache.ts       │    └────────────────┘
└────────┬─────────┘
         │ fetches
         ▼
┌─────────────────────┐
│  GitHub REST API    │
│  (unauthenticated)  │
└─────────────────────┘
```

## Code Organization Summary

| File | Purpose | Lines (est) |
|------|---------|-------------|
| `app/page.tsx` | Main entry point | 10 |
| `app/types/github.ts` | TypeScript interfaces | 40 |
| `app/lib/github.ts` | API client | 100 |
| `app/lib/clustering.ts` | Activity logic | 50 |
| `app/lib/cache.ts` | Cache utilities | 60 |
| `app/components/RepositoryVisualization.tsx` | Container | 80 |
| `app/components/ActivityCluster.tsx` | Nivo chart | 100 |
| `app/components/LoadingState.tsx` | Loading UI | 20 |

**Total**: ~460 lines (all under 300 line limit per constitution ✓)

## Resources

- [GitHub REST API Docs](https://docs.github.com/en/rest)
- [Nivo Scatter Plot](https://nivo.rocks/scatterplot/)
- [Next.js 15 Docs](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)

## Support

For issues or questions:
1. Check this quickstart first
2. Review research.md for data analysis insights
3. Check data-model.md for entity definitions
4. Review contracts/github-api.md for API details

---

**Ready to Start**: Follow steps 1-6 sequentially. Expected implementation time: 4-6 hours for P1 MVP.
