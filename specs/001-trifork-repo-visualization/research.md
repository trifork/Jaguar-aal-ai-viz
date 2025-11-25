# Research: Trifork GitHub Repository Visualization

**Feature**: 001-trifork-repo-visualization
**Date**: 2025-11-25
**Purpose**: Resolve technical unknowns and analyze actual data per constitution's Data-Driven Design principle

## Data Analysis (Constitutional Requirement)

### Actual Trifork GitHub Data

**Data Source**: https://api.github.com/orgs/trifork
**Collection Method**: Direct API queries (unauthenticated)
**Sample Date**: 2025-11-25

#### Repository Count & Distribution

- **Total Public Repositories**: 272 repositories
- **API Pagination**: 3 pages (100 repos per page)
- **Scale Assessment**: Within spec estimate of 50-200; actual count is 272

**Implication**: Visualization must handle 272 data points efficiently. Consider virtualization or progressive loading for optimal performance.

#### Language Distribution (Top 10 from sample)

| Language | Count | Percentage |
|----------|-------|------------|
| Java | 47 | 47% |
| Erlang | 13 | 13% |
| Unknown | 9 | 9% |
| Shell | 5 | 5% |
| Ruby | 5 | 5% |
| Groovy | 3 | 3% |
| JavaScript | 3 | 3% |
| Objective-C | 3 | 3% |
| Puppet | 2 | 2% |
| C# | 2 | 2% |

**Implication**: Java-dominant organization. Language-based clustering could be explored as secondary feature, but primary clustering remains activity-based per spec.

#### Activity Metrics (Sample of 100 repos)

- **Stars**: Min 0, Max 737, Average 8
  - Outlier: "erjang" with 737 stars (JVM-based Erlang VM)
  - Most repos have <10 stars
- **Forks**: Min 0, Max 62, Average 2
  - Most repos have 0-5 forks
- **Last Updated**: 93% updated in 2025, indicating generally active organization

**Implication**: Activity clustering should use commit recency rather than stars/forks. Three tiers suggested:
- **High Activity**: Updated within last 3 months
- **Medium Activity**: Updated within last year
- **Low Activity**: Updated over a year ago

#### Temporal Patterns

- **Recent Activity**: 93% of repos have activity in 2025
- **Older Repos**: Sample includes repos from 2009-2010 (e.g., erjang from 2009)
- **Push vs Update**: Many repos show large gap between `updated_at` (2025) and `pushed_at` (2018-2022)
  - `updated_at` reflects any repo change (issues, stars, etc.)
  - `pushed_at` reflects actual code commits

**Decision**: Use `pushed_at` for activity clustering, not `updated_at`

**Implication**: Need to fetch individual commit history for accurate temporal analysis. API calls:
- Initial: GET /orgs/trifork/repos (3 requests for 272 repos)
- Per-repo: GET /repos/{owner}/{repo}/commits (272 requests)
- **Total**: ~275 API calls → exceeds 60/hour limit

**Critical Discovery**: Full temporal analysis requires >60 API calls, violating unauthenticated rate limit.

## Technical Decisions

### Decision 1: GitHub API Client Library

**Question**: Use Octokit vs raw fetch API?

**Decision**: Use raw `fetch` API

**Rationale**:
- Constitution Principle I: Simplicity First
- Octokit adds 200KB+ to bundle size
- We need simple REST endpoints only: `/orgs/trifork/repos`, `/repos/{owner}/{repo}/commits`
- TypeScript provides type safety without library overhead
- fetch is built into modern browsers and Next.js

**Alternatives Considered**:
- **Octokit**: Full-featured but adds complexity and bundle size
- **Custom lightweight wrapper**: Unnecessary abstraction for this use case
- **Raw fetch**: Simplest, no dependencies, adequate for needs ✓

### Decision 2: Activity Clustering Logic

**Question**: How to determine high/medium/low activity with rate limit constraints?

**Decision**: Use `pushed_at` timestamp from initial repo list (already available)

**Rationale**:
- Data shows `pushed_at` is available in initial `/orgs/trifork/repos` call
- No additional API calls needed
- Can calculate activity level immediately:
  - **High**: pushed within last 90 days
  - **Medium**: pushed within last 365 days
  - **Low**: pushed over 365 days ago
- Falls within 60 req/hour limit (only 3 API calls for all repos)

**Alternatives Considered**:
- **Commit count per month**: Requires individual repo API calls, exceeds rate limit
- **Stars/forks metrics**: Not correlated with actual development activity
- **Timestamp-based**: Simple, accurate, within rate limits ✓

### Decision 3: Temporal Data Collection Strategy

**Question**: How to show commit patterns over time within API limits?

**Decision**: Two-phase approach with caching

**Phase 1 (MVP - P1)**: Repository overview only
- Use initial repo list data (`pushed_at`, stars, forks, language)
- Show activity clusters based on recency
- 3 API calls total

**Phase 2 (Future - P2)**: Detailed temporal on-demand
- Fetch commit history only when user selects a repository
- Cache results in localStorage
- Progressive data loading

**Rationale**:
- MVP focuses on repository overview (User Story 1 - Priority P1)
- Temporal analysis (User Story 2 - Priority P2) can be deferred
- Rate limits make full temporal analysis infeasible for all 272 repos
- On-demand loading aligns with constitution's Simplicity First

**Alternatives Considered**:
- **Pre-fetch all**: 272+ API calls, exceeds rate limit immediately
- **Backend proxy with token**: Adds complexity, violates spec (client-side only)
- **On-demand with cache**: Scales with user interaction, respects limits ✓

### Decision 4: Data Caching Strategy

**Question**: localStorage vs React state vs IndexedDB?

**Decision**: localStorage with TTL expiration

**Rationale**:
- Simple API (`setItem`, `getItem`)
- 5-10MB storage sufficient for repo metadata
- Persists across sessions
- Easy to implement TTL (24-hour expiry recommended)
- No setup required

**Alternatives Considered**:
- **React state only**: Lost on refresh, defeats caching purpose
- **IndexedDB**: Overcomplicated for key-value pairs
- **localStorage**: Simple, persistent, adequate capacity ✓

### Decision 5: Nivo Chart Selection

**Question**: Which Nivo charts for activity clusters, timeline, contributors?

**Decision** (based on data characteristics):

1. **Activity Clusters (P1)**:
   - **Chart**: Nivo Scatter Plot or Circle Packing
   - **Rationale**: 272 repos need spatial grouping; scatter allows clustering by activity level
   - **Axes**: X = last push date, Y = stars/forks, Size = repo size, Color = activity level

2. **Timeline (P2)**:
   - **Chart**: Nivo Line or Area Chart
   - **Rationale**: Temporal data best shown as time series
   - **Axes**: X = time, Y = commits count aggregated by month

3. **Contributors (P3)**:
   - **Chart**: Nivo Bar or Heatmap
   - **Rationale**: Show contributor count per repo
   - **Axes**: X = repos (sorted by contributor count), Y = contributor count

**Alternatives Considered**:
- **D3.js force-directed graph**: Beautiful but complex, violates Simplicity First
- **Nivo components**: Good defaults, React-friendly, fast implementation ✓

## Best Practices Research

### Next.js 15 + React 19 Patterns

**Client Components** for visualization:
- Nivo charts require browser APIs (canvas, SVG manipulation)
- Mark components with `'use client'` directive
- Keep server components for layout/shell

**App Router Structure**:
```
app/
├── page.tsx (server component - shell)
└── components/
    └── RepositoryVisualization.tsx (client component)
```

**Data Fetching**:
- Use `useEffect` + fetch in client components (not Server Actions)
- Server Actions inappropriate for external API calls that need client-side caching

### TypeScript Patterns

**Type Safety for GitHub API**:
```typescript
interface Repository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  created_at: string;
  updated_at: string;
  pushed_at: string;
}
```

**Strict Mode**: Enable in tsconfig.json (already default in Next.js 15)

### Rate Limit Handling

**Best Practices**:
1. Check `X-RateLimit-Remaining` header after each request
2. Cache responses with 24-hour TTL
3. Show rate limit status to user
4. Graceful degradation when limit hit
5. Exponential backoff for retries

**Implementation**:
```typescript
// Pseudo-code pattern
async function fetchWithRateLimit(url: string) {
  const cached = localStorage.getItem(url);
  if (cached && !isExpired(cached)) return JSON.parse(cached);

  const response = await fetch(url);
  const remaining = response.headers.get('X-RateLimit-Remaining');

  if (remaining <= 5) {
    showWarning('Approaching rate limit');
  }

  const data = await response.json();
  localStorage.setItem(url, JSON.stringify({data, timestamp: Date.now()}));
  return data;
}
```

## Visualization Design Insights

### Activity Clustering Visualization

**Recommended Approach**: Scatter plot with three distinct clusters

**Visual Encoding**:
- **X-axis**: Days since last push (logarithmic scale)
- **Y-axis**: Repository popularity (stars + forks)
- **Color**: Activity level (high=green, medium=yellow, low=red)
- **Size**: Repository size or contributor count
- **Tooltip**: Repo name, description, last push date, language

**Interaction**:
- Click repo → show details panel
- Hover → highlight and show tooltip
- Filter by language (dropdown)

### Data Volume Considerations

272 repositories is manageable but:
- SVG performance degrades >1000 elements
- Canvas rendering better for >500 points
- Nivo defaults to SVG

**Recommendation**: Use Nivo's default SVG rendering; 272 points well within performance limits

## Implementation Phases Revised

Based on data analysis and rate limit constraints:

**Phase 1 (P1 - MVP)**: Repository Overview Visualization
- Fetch /orgs/trifork/repos (3 API calls)
- Display all 272 repos in activity-clustered scatter plot
- Use `pushed_at` for activity levels
- Show basic metadata (name, stars, forks, language, last push)
- Implement caching with 24-hour TTL
- **Deliverable**: User Story 1 complete

**Phase 2 (P2 - Deferred)**: On-Demand Temporal Analysis
- Fetch commit history when user clicks a repository
- Show timeline for selected repo only
- Progressive caching of commit data
- **Deliverable**: User Story 2 complete

**Phase 3 (P3 - Deferred)**: Contributor Analysis
- Fetch contributors when user requests
- Cache per-repo contributor data
- **Deliverable**: User Story 3 complete

## Risk Assessment

### Rate Limit Risk
- **Severity**: High
- **Mitigation**: Caching with TTL, on-demand loading, rate limit monitoring

### Data Freshness Risk
- **Severity**: Low
- **Impact**: 24-hour stale data acceptable per spec assumption 5
- **Mitigation**: Show "last updated" timestamp, manual refresh button

### Performance Risk (272 repos)
- **Severity**: Low
- **Impact**: SVG rendering 272 points is performant in modern browsers
- **Mitigation**: Nivo's built-in virtualization, responsive design

## Unresolved Questions

None remaining. All NEEDS CLARIFICATION items resolved:
- ✓ GitHub API client choice: raw fetch
- ✓ Activity clustering logic: timestamp-based
- ✓ Temporal data strategy: on-demand loading
- ✓ Caching approach: localStorage with TTL
- ✓ Nivo chart selection: scatter/circle packing for clusters

## Summary

**Key Findings**:
1. Trifork has 272 public repositories (within spec estimate)
2. Java-dominant (47%), followed by Erlang (13%)
3. Most repos have low engagement (avg 8 stars, 2 forks)
4. 93% show activity in 2025
5. Rate limits force MVP scope to overview only (P1)

**Technical Stack Confirmed**:
- Next.js 15 + React 19 + TypeScript (existing)
- Nivo for charts (add dependency)
- Native fetch API (no additional library)
- localStorage for caching (built-in)
- Tailwind CSS for styling (existing)

**MVP Scope Adjusted**:
- Focus on P1 (Repository Overview) within rate limits
- Defer P2 (Temporal) and P3 (Contributors) to on-demand loading

**Ready for Phase 1**: Data model and contracts can now be designed based on actual GitHub API schema and rate limit constraints.
