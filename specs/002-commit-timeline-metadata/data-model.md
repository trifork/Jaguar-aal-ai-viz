# Data Model: Commit Timeline Metadata Enhancement

**Feature**: 002-commit-timeline-metadata
**Created**: 2025-11-25
**Status**: Design Phase

## Overview

This feature enhances the commit timeline display with comprehensive repository metadata. The data model leverages the existing `Repository` interface from `app/types/github.ts` without requiring any schema changes. New formatting utilities will transform raw data into user-friendly display formats.

## Entities

### Repository (Existing - No Changes)

**Source**: `app/types/github.ts` (already defined)
**Description**: Complete GitHub repository information fetched from GitHub API

**Fields**:

| Field | Type | Description | Validation |
|-------|------|-------------|------------|
| id | number | GitHub repository ID | Required, positive integer |
| name | string | Repository name (short) | Required, non-empty |
| full_name | string | Owner/repo format | Required, contains "/" |
| description | string \| null | Repository description | Optional, can be null |
| html_url | string | GitHub repository URL | Required, valid URL |
| language | string \| null | Primary programming language | Optional, can be null |
| stargazers_count | number | Number of stars | Required, non-negative |
| forks_count | number | Number of forks | Required, non-negative |
| created_at | string | ISO 8601 creation timestamp | Required, valid ISO date |
| updated_at | string | ISO 8601 last update timestamp | Required, valid ISO date |
| pushed_at | string | ISO 8601 last push timestamp | Required, valid ISO date |
| size | number | Repository size in KB | Required, non-negative |
| open_issues_count | number | Number of open issues | Required, non-negative |
| topics | string[] | Repository topic tags | Required, can be empty array |
| activityLevel | ActivityLevel | Computed: 'high' \| 'medium' \| 'low' | Required, derived field |
| daysSinceLastPush | number | Computed: days since last push | Required, derived field |
| popularityScore | number | Computed: weighted popularity metric | Required, derived field |

**Relationships**: None (standalone entity)

**State Transitions**: Immutable in UI (read-only display)

### MonthlyCommitData (Existing - No Changes)

**Source**: `app/types/github.ts` (already defined)
**Description**: Aggregated commit data for timeline visualization

**Fields**:

| Field | Type | Description | Validation |
|-------|------|-------------|------------|
| month | string | Month identifier (YYYY-MM format) | Required, valid month |
| commits | number | Number of commits in that month | Required, non-negative |

**Relationships**: Associated with a Repository (passed alongside in component props)

**State Transitions**: Immutable (read-only display)

## New Formatting Utilities (Phase 1)

### formatCompactNumber(value: number): string

**Purpose**: Format large numbers with k/M suffixes for display

**Input**: Raw count (stars, forks, issues)
**Output**: Human-readable string (e.g., "1.2k", "1.5M")

**Rules**:
- 0-999: Display as-is (e.g., "42")
- 1,000-999,999: Display with "k" suffix, 1 decimal (e.g., "1.2k")
- 1,000,000+: Display with "M" suffix, 1 decimal (e.g., "1.5M")

**Edge Cases**:
- 0 → "0" (valid, not displayed as error)
- null/undefined → "N/A" (graceful handling)

### formatRelativeDate(dateString: string): string

**Purpose**: Display relative time from now (e.g., "2 years ago")

**Input**: ISO 8601 date string from GitHub API
**Output**: Human-readable relative time

**Rules**:
- Uses `Intl.RelativeTimeFormat` with English locale
- Automatic unit selection (seconds, minutes, hours, days, months, years)
- Always relative to current time

**Edge Cases**:
- Very old dates (10+ years): Still displayed as relative (e.g., "12 years ago")
- Future dates (clock skew): Displayed as "in X time"
- Invalid date string → "Invalid date"

### formatAbsoluteDate(dateString: string): string

**Purpose**: Display formatted absolute date (e.g., "Nov 25, 2023")

**Input**: ISO 8601 date string from GitHub API
**Output**: Human-readable absolute date

**Rules**:
- Uses `Intl.DateTimeFormat` with medium date style
- Format: "MMM DD, YYYY" (e.g., "Nov 25, 2023")
- User's locale for month names

**Edge Cases**:
- Very old dates: Displayed normally (e.g., "Jan 1, 2010")
- Invalid date string → "Invalid date"

## Component Data Flow

### TimelineChart Component (Modified)

**Current Props**:
```typescript
interface Props {
  data: MonthlyCommitData[];
  repositoryName: string;
  onClose: () => void;
}
```

**New Props**:
```typescript
interface Props {
  data: MonthlyCommitData[];
  repository: Repository;  // Changed from repositoryName: string
  onClose: () => void;
}
```

**Data Transformation**:
1. Receive full `Repository` object from parent
2. Apply formatting utilities to display metadata:
   - `repository.full_name` → display directly
   - `repository.description` → display or "No description" if null
   - `repository.stargazers_count` → `formatCompactNumber()`
   - `repository.forks_count` → `formatCompactNumber()`
   - `repository.open_issues_count` → `formatCompactNumber()`
   - `repository.created_at` → `formatRelativeDate()` + `formatAbsoluteDate()`
   - `repository.updated_at` → `formatRelativeDate()` + `formatAbsoluteDate()`
   - `repository.topics` → display as tags (first 10, "+N more" if >10)
3. Render metadata section above existing timeline chart

### RepositoryVisualization Component (Modified)

**Current Behavior**: Passes `selectedRepo.name` to TimelineChart

**New Behavior**: Pass full `selectedRepo` object to TimelineChart

**Change**:
```typescript
// Before
<TimelineChart
  data={monthlyData}
  repositoryName={selectedRepo.name}
  onClose={handleCloseTimeline}
/>

// After
<TimelineChart
  data={monthlyData}
  repository={selectedRepo}
  onClose={handleCloseTimeline}
/>
```

## Validation Rules

### Display Validation

1. **Missing Description**: Display "No description provided" with muted styling
2. **Missing Language**: Display "Language not specified" with muted styling
3. **Zero Stats**: Display "0" normally (not an error state)
4. **Empty Topics**: Hide topics section entirely (don't show "No topics")
5. **Long Repository Names**: Truncate with ellipsis on mobile (<768px)
6. **Long Descriptions**: Truncate after 2 lines with "..." and optional "Show more" interaction
7. **Many Topics**: Display first 8-10 tags, show "+N more" badge if >10

### Data Integrity

- All Repository fields are populated by GitHub API (trusted source)
- Formatting functions handle null/undefined gracefully
- No client-side mutations to Repository data
- Dates are validated as parseable by `Date` constructor

## Edge Cases & Error Handling

### Missing Metadata

| Scenario | Handling |
|----------|----------|
| No description | Display "No description provided" |
| No language | Display "Language not specified" |
| No topics | Hide topics section entirely |
| Zero stars/forks/issues | Display "0" normally |

### Display Issues

| Scenario | Handling |
|----------|----------|
| Very long names (>50 chars) | Truncate with ellipsis on mobile |
| Very long descriptions | Show first 2 lines, truncate rest |
| 100+ topics | Show first 10, "+N more" indicator |
| Very old dates (>10 years) | Display normally (e.g., "12 years ago") |

### Responsive Adaptation

| Breakpoint | Metadata Layout |
|------------|-----------------|
| <375px | Stack all metadata vertically, truncate long text |
| 375-768px (mobile) | 2-column grid for stats, vertical for text |
| 768-1024px (tablet) | 3-column grid for stats |
| >1024px (desktop) | Full horizontal layout with sidebar or header |

## Performance Considerations

- **Formatting Cost**: <5ms for all formatting operations per repository (negligible)
- **Re-render Optimization**: Not needed - component only renders when repository changes
- **Memoization**: Unnecessary - overhead exceeds benefits for single-repository display
- **Bundle Size**: Zero dependencies for formatting (built-in Intl APIs)

## Testing Strategy

Per constitution (no unit tests required), validation will be performed through:

1. **Manual Visual Testing**: View timeline for multiple repositories with varying metadata
2. **Edge Case Testing**: Test repos with null descriptions, zero stars, many topics
3. **Responsive Testing**: Test on 375px, 768px, 1024px, and 1920px viewports
4. **ESLint Validation**: Run `npm run lint` to ensure TypeScript correctness

## Summary

This data model leverages existing, well-defined entities without requiring schema changes. The feature adds three simple formatting utilities that transform raw GitHub API data into user-friendly display formats. The component prop change (string → object) is a straightforward refactor that provides access to comprehensive repository metadata for display.

**Key Design Decisions**:
- No new data entities required (use existing Repository type)
- Three pure functions for formatting (no state, no side effects)
- Component prop change is non-breaking (only affects one call site)
- Graceful handling of missing/null metadata per spec requirements
