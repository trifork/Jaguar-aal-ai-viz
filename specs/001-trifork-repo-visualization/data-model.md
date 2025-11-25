# Data Model: Trifork GitHub Repository Visualization

**Feature**: 001-trifork-repo-visualization
**Date**: 2025-11-25
**Source**: GitHub REST API v3

## Overview

This document defines the data structures used in the application, derived from GitHub's API responses and our application's business logic.

## Core Entities

### Repository

Represents a single Trifork GitHub repository with activity and metadata.

**Source**: `GET /orgs/trifork/repos` response

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| id | number | Yes | GitHub's unique repository ID | Positive integer |
| name | string | Yes | Repository name (short) | Non-empty string |
| full_name | string | Yes | Full name including org (e.g., "trifork/erjang") | Format: "trifork/{name}" |
| description | string \| null | No | Repository description | Max 500 chars |
| html_url | string | Yes | GitHub web URL | Valid HTTPS URL |
| language | string \| null | No | Primary programming language | One of known languages or null |
| stargazers_count | number | Yes | Number of stars | Non-negative integer |
| forks_count | number | Yes | Number of forks | Non-negative integer |
| created_at | string | Yes | ISO 8601 creation timestamp | Valid ISO 8601 date |
| updated_at | string | Yes | ISO 8601 last updated timestamp | Valid ISO 8601 date |
| pushed_at | string | Yes | ISO 8601 last push timestamp | Valid ISO 8601 date |
| size | number | Yes | Repository size in KB | Non-negative integer |
| open_issues_count | number | Yes | Number of open issues | Non-negative integer |
| topics | string[] | No | Repository topics/tags | Array of lowercase strings |

**Computed Fields** (not from API):

| Field | Type | Description | Calculation |
|-------|------|-------------|-------------|
| activityLevel | 'high' \| 'medium' \| 'low' | Activity classification | Based on `pushed_at`: high=<90d, medium=<365d, low=>365d |
| daysSinceLastPush | number | Days since last commit | `(Date.now() - Date.parse(pushed_at)) / (1000*60*60*24)` |
| popularityScore | number | Combined engagement metric | `stargazers_count + (forks_count * 2)` |

**State Transitions**: None (read-only data)

**Relationships**:
- Belongs to one Organization (Trifork)
- Has many Commits (lazy-loaded, P2)
- Has many Contributors (lazy-loaded, P3)

**TypeScript Interface**:
```typescript
interface Repository {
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

type ActivityLevel = 'high' | 'medium' | 'low';
```

### ActivityCluster

Logical grouping of repositories by activity level.

**Source**: Computed from Repository data

**Fields**:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| level | 'high' \| 'medium' \| 'low' | Yes | Activity classification |
| repositories | Repository[] | Yes | Repos in this cluster |
| count | number | Yes | Number of repos in cluster |
| color | string | Yes | Hex color for visualization |

**Validation**:
- `level` must be one of three values
- `repositories` array must not be empty
- `count` must equal `repositories.length`

**Color Mapping**:
- high: `#10b981` (green-500)
- medium: `#f59e0b` (amber-500)
- low: `#ef4444` (red-500)

**TypeScript Interface**:
```typescript
interface ActivityCluster {
  level: ActivityLevel;
  repositories: Repository[];
  count: number;
  color: string;
}
```

### CachedData

Wrapper for cached API responses with expiration.

**Source**: Application logic (localStorage)

**Fields**:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| key | string | Yes | Cache key (URL or identifier) |
| data | any | Yes | Cached payload |
| timestamp | number | Yes | Unix timestamp of cache creation |
| expiresAt | number | Yes | Unix timestamp of expiration |

**Validation**:
- `expiresAt` must be greater than `timestamp`
- Default TTL: 24 hours

**TypeScript Interface**:
```typescript
interface CachedData<T = any> {
  key: string;
  data: T;
  timestamp: number;
  expiresAt: number;
}
```

## Deferred Entities (P2/P3)

The following entities are designed but not implemented in MVP:

### Commit (P2)

Represents a single commit in a repository.

**Source**: `GET /repos/{owner}/{repo}/commits` (deferred to P2)

**Fields**:
- sha: string (commit hash)
- commit.author.name: string
- commit.author.date: string (ISO 8601)
- commit.message: string

**Note**: Only fetched on-demand when user selects a repository

### Contributor (P3)

Represents a person who contributed to one or more repositories.

**Source**: `GET /repos/{owner}/{repo}/contributors` (deferred to P3)

**Fields**:
- login: string (GitHub username)
- id: number
- avatar_url: string
- contributions: number

**Note**: Only fetched on-demand when user selects contributor view

## Data Flow

```
┌─────────────────┐
│  GitHub API     │
│  /orgs/trifork  │
│  /repos         │
└────────┬────────┘
         │ HTTP GET
         ▼
┌─────────────────┐
│  API Response   │
│  (JSON)         │
└────────┬────────┘
         │ Transform
         ▼
┌─────────────────┐
│  Repository[]   │
│  + computed     │
│  fields         │
└────────┬────────┘
         │ Group by activityLevel
         ▼
┌─────────────────┐
│ ActivityCluster │
│ { high: [...],  │
│   medium: [...],│
│   low: [...] }  │
└────────┬────────┘
         │ Render
         ▼
┌─────────────────┐
│  Nivo Charts    │
│  (Visualization)│
└─────────────────┘
```

## Data Validation Rules

### On API Fetch

1. **Required Fields**: All marked "Required" must be present
2. **Type Checking**: TypeScript enforces types at compile time
3. **Date Format**: All dates must parse as valid ISO 8601
4. **URLs**: All URLs must be valid HTTPS
5. **Counts**: All numeric counts must be >= 0

### On Computed Fields

1. **activityLevel**: Calculated based on current date vs `pushed_at`
   - High: `daysSinceLastPush < 90`
   - Medium: `90 <= daysSinceLastPush < 365`
   - Low: `daysSinceLastPush >= 365`

2. **daysSinceLastPush**: Must be >= 0

3. **popularityScore**: Must be >= 0

### On Caching

1. **Expiration**: Data older than 24 hours must be refetched
2. **Key Format**: Must be valid localStorage key (no special chars)
3. **Size Limit**: Cached data should not exceed 5MB total

## Error States

### Missing Data
- **Null descriptions**: Show "No description" placeholder
- **Null language**: Show "Unknown" badge
- **Empty topics**: Hide topics section

### Invalid Data
- **Malformed dates**: Skip computed fields, log error
- **Missing required fields**: Skip repository, log error
- **Negative counts**: Treat as 0

### API Errors
- **Rate limit exceeded**: Show cached data with warning
- **Network error**: Retry with exponential backoff
- **404 Not Found**: Organization may be private or deleted

## Data Size Estimates

**Repository Metadata** (per repo):
- Raw JSON: ~1.5 KB
- With computed fields: ~2 KB

**Total for 272 repos**:
- Initial fetch: ~544 KB
- Cached: ~544 KB
- Well within localStorage 5MB limit ✓

**Commit History** (P2, deferred):
- Per repo: ~10-50 KB (depends on commit count)
- Progressive caching strategy needed

## Privacy & Security

**Data Classification**: Public
- All data fetched from public GitHub API
- No authentication required
- No user-generated content
- No PII (Personally Identifiable Information)

**Rate Limit Headers**: Not persisted, checked per-request

**No Sensitive Data**: This application handles only public repository metadata

## Summary

This data model supports:
- ✓ Fetching 272 Trifork repositories
- ✓ Activity-based clustering
- ✓ Visualization with Nivo charts
- ✓ Client-side caching within rate limits
- ✓ Type safety with TypeScript
- ✓ Graceful error handling
- ⏸ Deferred: Commit history (P2) and contributors (P3)

**Next Steps**: Define API contracts for GitHub REST API integration
