# API Contract: GitHub REST API Integration

**Feature**: 001-trifork-repo-visualization
**Date**: 2025-11-25
**API**: GitHub REST API v3
**Base URL**: `https://api.github.com`
**Authentication**: None (unauthenticated access, 60 req/hour)

## Endpoints Used

### 1. List Organization Repositories

**Purpose**: Fetch all public repositories for Trifork organization

**Endpoint**: `GET /orgs/{org}/repos`

**URL**: `https://api.github.com/orgs/trifork/repos`

**Parameters**:

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| per_page | number | No | 30 | Results per page (max 100) |
| page | number | No | 1 | Page number for pagination |
| type | string | No | all | Filter by type: all, public, private, forks, sources, member |
| sort | string | No | created | Sort by: created, updated, pushed, full_name |
| direction | string | No | desc | Sort direction: asc, desc |

**Request Example**:
```http
GET /orgs/trifork/repos?per_page=100&page=1&type=public&sort=pushed&direction=desc HTTP/1.1
Host: api.github.com
Accept: application/vnd.github.v3+json
User-Agent: VizApp/1.0
```

**Response**: 200 OK

**Response Headers** (relevant):
```http
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 59
X-RateLimit-Reset: 1732550400
Link: <https://api.github.com/organizations/321052/repos?per_page=100&page=2>; rel="next"
```

**Response Body** (array of repositories):
```json
[
  {
    "id": 366720,
    "node_id": "MDEwOlJlcG9zaXRvcnkzNjY3MjA=",
    "name": "erjang",
    "full_name": "trifork/erjang",
    "private": false,
    "owner": {
      "login": "trifork",
      "id": 321052,
      "type": "Organization"
    },
    "html_url": "https://github.com/trifork/erjang",
    "description": "A JVM-based Erlang VM",
    "fork": false,
    "url": "https://api.github.com/repos/trifork/erjang",
    "created_at": "2009-11-09T20:36:06Z",
    "updated_at": "2025-10-06T12:03:17Z",
    "pushed_at": "2018-03-29T14:09:37Z",
    "homepage": "http://www.erjang.org",
    "size": 29601,
    "stargazers_count": 737,
    "watchers_count": 737,
    "language": "Java",
    "has_issues": true,
    "has_projects": true,
    "has_downloads": true,
    "has_wiki": true,
    "has_pages": true,
    "has_discussions": false,
    "forks_count": 62,
    "archived": false,
    "disabled": false,
    "open_issues_count": 31,
    "license": {
      "key": "apache-2.0",
      "name": "Apache License 2.0",
      "spdx_id": "Apache-2.0"
    },
    "topics": [],
    "visibility": "public",
    "forks": 62,
    "open_issues": 31,
    "watchers": 737,
    "default_branch": "master"
  }
]
```

**Error Responses**:

| Status | Description | Response Body |
|--------|-------------|---------------|
| 404 | Organization not found | `{"message": "Not Found"}` |
| 403 | Rate limit exceeded | `{"message": "API rate limit exceeded..."}` |
| 500 | GitHub server error | `{"message": "Server Error"}` |

**Pagination**:
- Check `Link` header for `rel="next"` and `rel="last"`
- Trifork has 272 repos → 3 pages @ 100/page
- Total API calls needed: 3

**Rate Limit Impact**: 3 requests (safe within 60/hour limit)

---

### 2. List Repository Commits (Deferred to P2)

**Purpose**: Fetch commit history for temporal analysis

**Endpoint**: `GET /repos/{owner}/{repo}/commits`

**URL**: `https://api.github.com/repos/trifork/{repo}/commits`

**Parameters**:

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| sha | string | No | SHA or branch to start from |
| since | string | No | Only commits after this date (ISO 8601) |
| until | string | No | Only commits before this date (ISO 8601) |
| per_page | number | No | Results per page (max 100) |
| page | number | No | Page number |

**Request Example**:
```http
GET /repos/trifork/erjang/commits?per_page=100&since=2024-01-01T00:00:00Z HTTP/1.1
Host: api.github.com
Accept: application/vnd.github.v3+json
```

**Response**: 200 OK

**Response Body**:
```json
[
  {
    "sha": "7fd1a60b01f91b314f59955a4e4d4e80d8edf11d",
    "commit": {
      "author": {
        "name": "John Doe",
        "email": "john@example.com",
        "date": "2024-03-15T10:30:00Z"
      },
      "message": "Fix bug in parser"
    },
    "html_url": "https://github.com/trifork/erjang/commit/7fd1a60b"
  }
]
```

**Rate Limit Impact**: 1 request per repository (on-demand)
- **Warning**: Fetching all 272 repos would use 272 requests (exceeds 60/hour limit)
- **Mitigation**: Only fetch when user selects a repository

**Implementation Note**: Deferred to User Story 2 (P2)

---

### 3. List Repository Contributors (Deferred to P3)

**Purpose**: Fetch contributor list for contributor analysis

**Endpoint**: `GET /repos/{owner}/{repo}/contributors`

**URL**: `https://api.github.com/repos/trifork/{repo}/contributors`

**Parameters**:

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| per_page | number | No | Results per page (max 100) |
| page | number | No | Page number |

**Request Example**:
```http
GET /repos/trifork/erjang/contributors?per_page=100 HTTP/1.1
Host: api.github.com
Accept: application/vnd.github.v3+json
```

**Response**: 200 OK

**Response Body**:
```json
[
  {
    "login": "johndoe",
    "id": 12345,
    "avatar_url": "https://avatars.githubusercontent.com/u/12345?v=4",
    "html_url": "https://github.com/johndoe",
    "contributions": 150,
    "type": "User"
  }
]
```

**Rate Limit Impact**: 1 request per repository (on-demand)

**Implementation Note**: Deferred to User Story 3 (P3)

---

## Client-Side Implementation

### Fetch Wrapper with Rate Limit Tracking

```typescript
interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number; // Unix timestamp
}

class GitHubAPI {
  private baseURL = 'https://api.github.com';
  private rateLimit: RateLimitInfo | null = null;

  async fetch<T>(endpoint: string): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;

    // Check cache first
    const cached = this.getCache<T>(url);
    if (cached) return cached;

    // Check rate limit before request
    if (this.rateLimit && this.rateLimit.remaining <= 0) {
      const resetDate = new Date(this.rateLimit.reset * 1000);
      throw new Error(`Rate limit exceeded. Resets at ${resetDate.toLocaleTimeString()}`);
    }

    const response = await fetch(url, {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'VizApp/1.0'
      }
    });

    // Update rate limit info
    this.rateLimit = {
      limit: parseInt(response.headers.get('X-RateLimit-Limit') || '60'),
      remaining: parseInt(response.headers.get('X-RateLimit-Remaining') || '0'),
      reset: parseInt(response.headers.get('X-RateLimit-Reset') || '0')
    };

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    this.setCache(url, data);
    return data;
  }

  getRateLimitInfo(): RateLimitInfo | null {
    return this.rateLimit;
  }

  private getCache<T>(key: string): T | null {
    const item = localStorage.getItem(`github:${key}`);
    if (!item) return null;

    const cached = JSON.parse(item);
    if (Date.now() > cached.expiresAt) {
      localStorage.removeItem(`github:${key}`);
      return null;
    }

    return cached.data;
  }

  private setCache<T>(key: string, data: T): void {
    const cached = {
      data,
      timestamp: Date.now(),
      expiresAt: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
    };
    localStorage.setItem(`github:${key}`, JSON.stringify(cached));
  }
}
```

### Usage Example

```typescript
const api = new GitHubAPI();

// Fetch Trifork repositories
async function fetchTriforkRepos() {
  const allRepos: Repository[] = [];

  for (let page = 1; page <= 3; page++) {
    const repos = await api.fetch<Repository[]>(
      `/orgs/trifork/repos?per_page=100&page=${page}&type=public`
    );
    allRepos.push(...repos);
  }

  return allRepos;
}

// Check rate limit
const rateLimitInfo = api.getRateLimitInfo();
if (rateLimitInfo) {
  console.log(`Rate limit: ${rateLimitInfo.remaining}/${rateLimitInfo.limit}`);
}
```

## Error Handling Strategy

### Rate Limit Exceeded (403)
- **Action**: Show cached data with warning banner
- **Message**: "GitHub API rate limit exceeded. Showing cached data. Resets at {time}."
- **UI**: Display rate limit reset countdown

### Network Error
- **Action**: Retry with exponential backoff (1s, 2s, 4s)
- **Max Retries**: 3
- **Fallback**: Show error message with retry button

### Not Found (404)
- **Action**: Log error, show user-friendly message
- **Message**: "Organization not found or no longer public"

### Malformed Response
- **Action**: Skip invalid records, log errors to console
- **Continue**: Process valid repositories
- **Alert**: Show count of skipped repos if any

## Security Considerations

### No Authentication
- Public data only
- No tokens or credentials needed
- No user data collected

### CORS
- GitHub API allows CORS from any origin
- No proxy needed

### XSS Prevention
- Sanitize repository descriptions before rendering
- Use React's built-in XSS protection (escape by default)
- Validate URLs before creating links

### Rate Limit Abuse Prevention
- Cache aggressively (24-hour TTL)
- Don't auto-refresh in background
- Warn user when approaching limit (< 10 remaining)

## API Versioning

**Current**: GitHub REST API v3
**Accept Header**: `application/vnd.github.v3+json`

**Future Considerations**:
- GitHub is developing v4 (GraphQL)
- For this demo app, v3 REST is simpler (aligns with Simplicity First principle)
- GraphQL migration possible in future if batching needed

## Performance Optimizations

### Pagination Strategy
- Fetch all 3 pages sequentially (not parallel) to respect rate limits
- Show loading progress: "Loading page 1/3..."

### Caching Strategy
- Cache per-URL, not per-org (enables future multi-org support)
- 24-hour TTL balances freshness and API usage
- Manual refresh button bypasses cache

### Payload Optimization
- GitHub returns 70+ fields per repo
- We use ~15 fields
- **Future**: Consider GraphQL to fetch only needed fields (reduces bandwidth)

## Testing Approach

### Manual Testing (per constitution)
1. Load app → Verify 3 API calls made
2. Reload app → Verify cache used (0 API calls)
3. Wait 24 hours → Verify cache expired (3 API calls)
4. Exceed rate limit → Verify error handling
5. Disconnect network → Verify offline fallback

### Rate Limit Testing
- Use separate browser/incognito to avoid cache
- Make 60+ requests to trigger limit
- Verify countdown timer and error message

## Summary

**Endpoints**:
- ✓ GET /orgs/trifork/repos (MVP, 3 requests)
- ⏸ GET /repos/{owner}/{repo}/commits (P2, on-demand)
- ⏸ GET /repos/{owner}/{repo}/contributors (P3, on-demand)

**Rate Limits**:
- MVP uses 3/60 requests (safe)
- Caching reduces repeated requests to 0
- P2/P3 require careful on-demand loading

**Error Handling**:
- Rate limit: Show cached data + warning
- Network: Retry with backoff
- Invalid data: Skip and log

**Next Steps**: Generate quickstart.md for developer onboarding
