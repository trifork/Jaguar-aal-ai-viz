# Implementation Plan: Trifork GitHub Repository Visualization

**Branch**: `001-trifork-repo-visualization` | **Date**: 2025-11-25 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-trifork-repo-visualization/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Build a Next.js web application that visualizes all public repositories from the Trifork GitHub organization. The visualization will cluster repositories by activity level (high/medium/low based on recent commits), display temporal commit patterns, and show contributor distribution. Using Nivo for React-friendly, visually polished charts, the application will fetch data from GitHub's unauthenticated API and present it in an intuitive, demo-ready interface.

## Technical Context

**Language/Version**: TypeScript with Next.js 15.1.0, React 19.0.0
**Primary Dependencies**: Nivo (visualization), GitHub REST API client (NEEDS CLARIFICATION: octokit vs fetch)
**Storage**: Client-side caching (localStorage or React state) to respect 60 req/hour GitHub API limit
**Testing**: No unit tests per constitution; manual testing and visual validation
**Target Platform**: Modern web browsers (Chrome, Firefox, Safari, Edge), responsive design
**Project Type**: Web (single-page application with Next.js App Router)
**Performance Goals**: <5s initial page load, <100ms interaction feedback, 60fps animations
**Constraints**: GitHub API 60 req/hour unauthenticated limit, client-side only (no backend required)
**Scale/Scope**: ~50-200 Trifork public repositories, single visualization page, 3 user stories

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### I. Simplicity First ✅ PASS
- Using Next.js built-in features (App Router, React Server Components)
- Direct GitHub API calls without complex abstraction layers
- No unnecessary dependencies beyond Nivo for visualization
- Single-page application structure, no microservices
- Files organized by feature, not by pattern

### II. Data-Driven Design ⚠️ PENDING
- **Action Required**: Must analyze actual Trifork GitHub data before Phase 1 design
- Need to fetch sample data to determine:
  - Actual repository count and distribution
  - Commit patterns and volume
  - Contributor distribution
  - Language breakdown
- This analysis will inform visualization choices and clustering logic

### III. Visual Polish ✅ PASS
- Nivo provides professionally designed charts out-of-the-box
- Tailwind CSS for consistent spacing and typography
- Responsive design planned from the start
- Loading and error states will be designed

### IV. Spec-Driven Development ✅ PASS
- Following spec → plan → implement workflow
- Spec.md completed with user stories and acceptance criteria
- This plan.md documents technical approach
- Clarifications captured and resolved

### V. Demo-Ready ✅ PASS
- Simple architecture enables rapid development
- No complex deployment requirements (static export possible)
- Client-side only means easy hosting (Vercel, Netlify)
- Error handling and loading states planned

**Overall Status**: PASS with Data Analysis Required (constitutional mandate)

**Next Step**: Phase 0 research must include actual data analysis from Trifork GitHub API

## Project Structure

### Documentation (this feature)

```text
specs/001-trifork-repo-visualization/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   └── github-api.md    # GitHub API integration contract
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
app/
├── page.tsx                    # Main visualization page (replaces default)
├── layout.tsx                  # Root layout (existing)
├── globals.css                 # Global styles (existing, will extend)
├── components/
│   ├── RepositoryVisualization.tsx   # Main viz container component
│   ├── ActivityCluster.tsx           # Activity-based clustering view
│   ├── TimelineChart.tsx             # Temporal commit patterns
│   ├── ContributorMap.tsx            # Contributor distribution view
│   └── LoadingState.tsx              # Loading indicator component
├── lib/
│   ├── github.ts               # GitHub API client functions
│   ├── clustering.ts           # Activity level clustering logic
│   └── cache.ts                # localStorage caching utilities
└── types/
    └── github.ts               # TypeScript types for GitHub data

public/
└── [static assets if needed]

Note: No backend/ directory needed - client-side only per spec
Note: No tests/ directory per constitution (no unit tests)
```

**Structure Decision**: Using Next.js App Router structure with components co-located in `app/components/`. This keeps the codebase simple and follows Next.js 15 conventions. All GitHub data fetching happens client-side to demonstrate the visualization without requiring a backend service.

## Complexity Tracking

No constitution violations. All complexity justified or avoided:
- ✓ Using native fetch (no Octokit library)
- ✓ Direct localStorage caching (no complex cache layer)
- ✓ Simple activity calculation (timestamp-based)
- ✓ No repository patterns, DI, or factories
- ✓ All files under 300 lines

## Phase 0: Research (Completed)

**Artifacts Generated**:
- [research.md](research.md) - Data analysis and technical decisions

**Key Findings**:
- Trifork has 272 public repositories
- Java-dominant (47%), Erlang (13%)
- Rate limit forces MVP scope to overview only (P1)
- Activity clustering based on `pushed_at` timestamp

**Decisions Made**:
1. Use native fetch API (no Octokit)
2. localStorage caching with 24-hour TTL
3. Activity levels: <90d high, <365d medium, >365d low
4. MVP focuses on P1 only; P2/P3 deferred to on-demand loading
5. Nivo Scatter Plot for activity visualization

## Phase 1: Design (Completed)

**Artifacts Generated**:
- [data-model.md](data-model.md) - Entity definitions and validation rules
- [contracts/github-api.md](contracts/github-api.md) - GitHub REST API integration contract
- [quickstart.md](quickstart.md) - Developer implementation guide
- [CLAUDE.md](../../CLAUDE.md) - Agent context updated

**Data Model**:
- Repository entity with computed activity fields
- ActivityCluster for visualization grouping
- CachedData for localStorage management

**API Contracts**:
- GET /orgs/trifork/repos (3 API calls for 272 repos)
- Rate limit tracking and caching strategy
- Error handling patterns

**Implementation Guide**:
- 8 files, ~460 total lines
- All files under 300 line limit
- 4-6 hour estimated implementation time

## Final Constitution Check

*Re-evaluated after Phase 1 design completion*

### I. Simplicity First ✅ PASS
- Native fetch API confirmed (no external HTTP library)
- localStorage for caching (no Redis/database)
- 8 simple files, all under 300 lines
- No complex patterns introduced

### II. Data-Driven Design ✅ PASS
- **Completed**: Analyzed 272 Trifork repositories
- Activity distribution: 93% active in 2025
- Clustering logic informed by actual `pushed_at` data
- Visualization choices based on 272-point dataset characteristics

### III. Visual Polish ✅ PASS
- Nivo provides professional charts with minimal config
- Tailwind for consistent spacing and typography
- Three-color scheme for activity levels (green/yellow/red)
- Loading and error states designed

### IV. Spec-Driven Development ✅ PASS
- Spec → Plan → (Ready for Implementation)
- All clarifications resolved
- Data analysis completed before design
- Quickstart provides clear implementation path

### V. Demo-Ready ✅ PASS
- MVP scope focused on working P1 feature
- Client-side only enables easy deployment
- Caching ensures demo works within rate limits
- Error handling prevents demo failures

**Overall Status**: ✅ PASS - Ready for Implementation

**Phase 2 (Tasks)**: Run `/speckit.tasks` to generate detailed implementation tasks
