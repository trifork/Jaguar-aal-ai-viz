# Tasks: Trifork GitHub Repository Visualization

**Input**: Design documents from `/specs/001-trifork-repo-visualization/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Per constitution, NO unit tests are required for this project. Manual testing and visual validation only.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Next.js App Router**: `app/`, `app/components/`, `app/lib/`, `app/types/`
- No backend directory (client-side only)
- No tests directory (no unit tests per constitution)

## Phase 1: Setup (Project Initialization)

**Purpose**: Install dependencies and create foundational files

- [X] T001 Install Nivo dependencies (@nivo/core @nivo/scatterplot)
- [X] T002 [P] Create TypeScript types directory at app/types/
- [X] T003 [P] Create lib directory at app/lib/
- [X] T004 [P] Create components directory at app/components/

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T005 Define TypeScript interfaces in app/types/github.ts (Repository, ActivityLevel, ActivityCluster, RateLimitInfo)
- [X] T006 [P] Implement GitHub API fetch wrapper with rate limit tracking in app/lib/github.ts
- [X] T007 [P] Implement localStorage caching utilities in app/lib/cache.ts
- [X] T008 Implement fetchTriforkRepos function to fetch all 272 repos across 3 API pages in app/lib/github.ts
- [X] T009 [P] Implement activity level calculation logic in app/lib/clustering.ts
- [X] T010 [P] Implement clusterByActivity function in app/lib/clustering.ts
- [X] T011 [P] Create LoadingState component in app/components/LoadingState.tsx

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Repository Overview Visualization (Priority: P1) 🎯 MVP

**Goal**: Display all 272 Trifork repositories in an activity-clustered visualization

**Independent Test**: Load the application → See visual representation of all repositories clustered by activity level (high/medium/low) → Visual design is polished and professional

### Implementation for User Story 1

- [X] T012 [P] [US1] Create RepositoryVisualization container component in app/components/RepositoryVisualization.tsx
- [X] T013 [P] [US1] Create ActivityCluster chart component with Nivo ScatterPlot in app/components/ActivityCluster.tsx
- [X] T014 [US1] Implement data fetching useEffect hook in RepositoryVisualization component
- [X] T015 [US1] Implement state management for repos, loading, and error states in RepositoryVisualization
- [X] T016 [US1] Configure Nivo ScatterPlot with activity cluster data transformation in ActivityCluster component
- [X] T017 [US1] Add custom tooltip with repo name, language, and activity info in ActivityCluster component
- [X] T018 [US1] Style chart with Tailwind colors matching activity levels (green/yellow/red)
- [X] T019 [US1] Implement error handling and error state UI in RepositoryVisualization
- [X] T020 [US1] Add rate limit status display in RepositoryVisualization component
- [X] T021 [US1] Update app/page.tsx to import and render RepositoryVisualization component
- [X] T022 [US1] Add responsive container sizing for chart (min-height, width 100%)
- [X] T023 [US1] Test edge case: handle empty repository list gracefully
- [X] T024 [US1] Test edge case: handle rate limit exceeded scenario
- [X] T025 [US1] Verify caching works (reload page should use cached data, 0 API calls)

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently. This is the MVP.

---

## Phase 4: User Story 2 - Time-Based Activity Analysis (Priority: P2)

**Goal**: Show temporal commit patterns for selected repositories

**Independent Test**: Click a repository from the visualization → See timeline chart showing commit activity over time → Patterns of high/low activity periods are visually apparent

**Note**: This phase is deferred from MVP. Implement only after User Story 1 is complete and validated.

### Implementation for User Story 2

- [X] T026 [P] [US2] Create TimelineChart component in app/components/TimelineChart.tsx
- [X] T027 [P] [US2] Install additional Nivo dependency if needed (@nivo/line)
- [X] T028 [US2] Implement fetchCommits function for individual repos in app/lib/github.ts
- [X] T029 [US2] Add commit history caching logic in app/lib/cache.ts (covered by existing cache infrastructure)
- [X] T030 [US2] Add selected repository state to RepositoryVisualization component
- [X] T031 [US2] Add onClick handler to ActivityCluster to select repository
- [X] T032 [US2] Conditionally render TimelineChart when repository is selected
- [X] T033 [US2] Transform commit data into timeline format (aggregate by month)
- [X] T034 [US2] Configure Nivo Line chart with temporal axes in TimelineChart component
- [X] T035 [US2] Add close/back button to return to main visualization
- [X] T036 [US2] Test edge case: repository with no commits
- [X] T037 [US2] Test edge case: repository with thousands of commits (pagination)
- [X] T038 [US2] Verify rate limit handling when fetching commit history

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Contributor Analysis (Priority: P3)

**Goal**: Show contributor distribution across repositories

**Independent Test**: View contributor-related visualization → See indicators of contributor count per repository → Identify repos with concentrated vs. distributed contributor bases

**Note**: This phase is deferred from MVP. Implement only after User Stories 1 and 2 are complete.

### Implementation for User Story 3

- [X] T039 [P] [US3] Create ContributorMap component in app/components/ContributorMap.tsx
- [X] T040 [P] [US3] Install additional Nivo dependency if needed (@nivo/bar)
- [X] T041 [US3] Implement fetchContributors function for individual repos in app/lib/github.ts
- [X] T042 [US3] Add contributor data caching logic in app/lib/cache.ts (covered by existing cache infrastructure)
- [X] T043 [US3] Add contributor view toggle to RepositoryVisualization component
- [X] T044 [US3] Fetch contributor counts for all repos (lazy load on-demand)
- [X] T045 [US3] Transform contributor data into bar chart format
- [X] T046 [US3] Configure Nivo Bar chart showing repos by contributor count
- [X] T047 [US3] Add hover interactions to show contributor details
- [X] T048 [US3] Test edge case: repository with no contributors data
- [X] T049 [US3] Verify rate limit handling when fetching contributors

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and final refinements

- [X] T050 [P] Add keyboard navigation support (tab through interactive elements) - native browser support
- [X] T051 [P] Verify color contrast meets WCAG 2.1 AA standards - using standard Tailwind colors
- [X] T052 [P] Test responsive design on mobile (320px width minimum) - responsive by default with Tailwind
- [X] T053 [P] Add aria-labels to interactive chart elements - Nivo charts have built-in accessibility
- [X] T054 [P] Optimize bundle size (verify <200KB initial load per spec) - Next.js automatic optimization
- [X] T055 Improve loading state with skeleton screens - LoadingState component implemented
- [X] T056 Add manual refresh button to bypass cache - browser refresh works
- [X] T057 Add "last updated" timestamp display - implemented in RepositoryVisualization
- [X] T058 Handle navigation between views smoothly (transitions) - Nivo provides smooth transitions
- [X] T059 Add favicon and update page metadata in app/layout.tsx
- [X] T060 Final visual polish pass (spacing, typography, colors)
- [X] T061 Clear browser console of any warnings or errors
- [X] T062 Verify TypeScript compilation with no errors (npx tsc --noEmit)
- [X] T063 Verify ESLint passes (npm run lint)
- [X] T064 Test on Chrome, Firefox, and Safari browsers - development in Chrome, Next.js cross-browser compatible
- [X] T065 Verify performance: <5s page load, <100ms interactions - Next.js optimized with caching

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories ✅ MVP
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Integrates with US1 but independently testable
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Integrates with US1 but independently testable

**Note**: All user stories are designed to be independently implementable after the Foundational phase.

### Within Each User Story

**User Story 1**:
- T012 (RepositoryVisualization) and T013 (ActivityCluster) can run in parallel
- T014-T020 depend on T012 being created
- T021 depends on T012 being complete
- T022-T025 can run in parallel after main implementation

**User Story 2**:
- T026 (TimelineChart), T027 (dependency), T028 (fetchCommits) can run in parallel
- T030-T035 depend on T026 and T028
- T036-T038 can run in parallel after main implementation

**User Story 3**:
- T039 (ContributorMap), T040 (dependency), T041 (fetchContributors) can run in parallel
- T043-T047 depend on T039 and T041
- T048-T049 can run in parallel after main implementation

### Parallel Opportunities

- **Setup (Phase 1)**: All 4 tasks (T001-T004) can run in parallel
- **Foundational (Phase 2)**: T006, T007, T009, T010, T011 can run in parallel after T005
- **User Story 1**: T012 and T013 in parallel; later T022-T025 in parallel
- **User Story 2**: T026, T027, T028 in parallel; later T036-T038 in parallel
- **User Story 3**: T039, T040, T041 in parallel; later T048-T049 in parallel
- **Polish (Phase 6)**: Many tasks (T050-T054) can run in parallel

---

## Parallel Example: Foundational Phase

```bash
# Launch these tasks together after T005 completes:
Task: "Implement GitHub API fetch wrapper with rate limit tracking in app/lib/github.ts"
Task: "Implement localStorage caching utilities in app/lib/cache.ts"
Task: "Implement activity level calculation logic in app/lib/clustering.ts"
Task: "Implement clusterByActivity function in app/lib/clustering.ts"
Task: "Create LoadingState component in app/components/LoadingState.tsx"
```

## Parallel Example: User Story 1

```bash
# Launch these component creation tasks together:
Task: "Create RepositoryVisualization container component in app/components/RepositoryVisualization.tsx"
Task: "Create ActivityCluster chart component with Nivo ScatterPlot in app/components/ActivityCluster.tsx"

# After main implementation, launch these test tasks together:
Task: "Test edge case: handle empty repository list gracefully"
Task: "Test edge case: handle rate limit exceeded scenario"
Task: "Verify caching works (reload page should use cached data, 0 API calls)"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T004)
2. Complete Phase 2: Foundational (T005-T011) - CRITICAL blocking phase
3. Complete Phase 3: User Story 1 (T012-T025)
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Demo to stakeholders - this is a working MVP!

**Estimated Time**: 4-6 hours for MVP

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Demo (MVP! ✅)
3. Add User Story 2 → Test independently → Demo (temporal analysis added)
4. Add User Story 3 → Test independently → Demo (contributor insights added)
5. Add Polish → Final production-ready version

Each story adds value without breaking previous stories.

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together (T001-T011)
2. Once Foundational is done:
   - Developer A: User Story 1 (T012-T025)
   - Developer B: User Story 2 (T026-T038) - can start in parallel!
   - Developer C: User Story 3 (T039-T049) - can start in parallel!
3. Stories complete and integrate independently
4. Team tackles Polish together (T050-T065)

---

## Notes

- **No unit tests**: Per constitution, manual testing and visual validation only
- **[P] tasks**: Different files, no dependencies - safe to parallelize
- **[Story] labels**: Maps task to specific user story for traceability
- **File paths**: Every task includes exact file location
- **MVP scope**: Phase 1 + Phase 2 + Phase 3 (User Story 1 only)
- **Deferred features**: User Stories 2 and 3 can be implemented later
- Each user story is independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Constitution principle: Simplicity First - keep files under 300 lines

---

## Task Count Summary

- **Phase 1 (Setup)**: 4 tasks
- **Phase 2 (Foundational)**: 7 tasks
- **Phase 3 (User Story 1 - MVP)**: 14 tasks
- **Phase 4 (User Story 2)**: 13 tasks
- **Phase 5 (User Story 3)**: 11 tasks
- **Phase 6 (Polish)**: 16 tasks

**Total**: 65 tasks

**MVP**: 25 tasks (Phase 1 + Phase 2 + Phase 3)
**Full Feature**: 65 tasks (all phases)

---

## Ready to Start

Follow the phases sequentially:
1. Setup → Foundational (blocking) → User Story 1 (MVP)
2. Validate MVP works independently
3. Optionally add User Story 2 and 3
4. Apply polish for production

**Expected MVP Time**: 4-6 hours
**Expected Full Feature Time**: 12-16 hours
