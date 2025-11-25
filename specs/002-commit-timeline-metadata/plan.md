# Implementation Plan: Commit Timeline Metadata Enhancement

**Branch**: `002-commit-timeline-metadata` | **Date**: 2025-11-25 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-commit-timeline-metadata/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Enhance the commit timeline page to display comprehensive repository metadata including GitHub link, description, statistics (stars, forks, issues), language, topics, and dates. This provides users with complete repository context without requiring navigation back to the overview page. The implementation will modify the existing TimelineChart component to accept and display a full Repository object rather than just the repository name.

## Technical Context

**Language/Version**: TypeScript 5.x with Next.js 15.1.0 and React 19.0.0
**Primary Dependencies**: @nivo/line (0.99.0), Tailwind CSS (3.4.1), Next.js React Server Components
**Storage**: N/A (client-side state management, data from GitHub API via existing lib/github.ts)
**Testing**: ESLint (no unit tests per constitution), npm run lint for code quality
**Target Platform**: Web browsers (Chrome, Firefox, Safari, Edge) - responsive 375px to 1920px
**Project Type**: Web application (Next.js App Router)
**Performance Goals**: <2 seconds to render metadata on timeline page, <100ms interaction feedback
**Constraints**: NEEDS CLARIFICATION - Best approach for date formatting (library vs built-in Intl), number formatting helper location
**Scale/Scope**: Single component enhancement, approximately 1-2 new utility functions, modify 1 existing component

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### I. Simplicity First ✅ PASS

- **Simple Approach**: Modifying existing TimelineChart component to accept Repository prop instead of just string name
- **No Complex Patterns**: Using direct props passing, no factories/repositories/DI
- **Small Files**: TimelineChart.tsx is currently 160 lines, adding metadata display will keep it under 300 lines
- **Minimal Dependencies**: Using existing dependencies (Tailwind CSS for styling), no new libraries needed
- **Self-Explanatory**: Metadata display is straightforward JSX rendering of Repository fields

**Justification**: This enhancement follows the simplest possible approach - pass more data to existing component and render it.

### II. Data-Driven Design ✅ PASS

- **Data Analysis**: Repository type in app/types/github.ts already contains all required metadata fields
- **Real Data**: Implementation will use actual GitHub API data already being fetched
- **No Placeholders**: All metadata comes from existing GitHub API responses

**Justification**: The data model is already defined and populated. Design decisions are based on the Repository interface which reflects actual GitHub API schema.

### III. Visual Polish ✅ PASS (Post-Design)

- **Design Quality**: Metadata section designed with professional card layout, clear visual hierarchy
- **Responsive Design**: Grid system adapts across breakpoints (2-col mobile, 3-col tablet, 5-col desktop)
- **Visual Hierarchy**: Metadata in separate card above chart, doesn't compete with timeline
- **Consistent Styling**: Uses existing Tailwind patterns from application (rounded-lg, shadow-md, text-gray-*)
- **Professional Details**: External link icon, topic pills, formatted stats with emojis

**Justification**: Design specifications in quickstart.md demonstrate attention to visual polish. Tailwind utilities ensure consistency with existing components.

### IV. Spec-Driven Development ✅ PASS

- **Spec Complete**: spec.md defines all user scenarios and requirements
- **Plan Document**: This plan.md captures technical approach
- **Traceable**: Implementation will reference spec requirements

**Justification**: Following the spec → plan → implement workflow.

### V. Demo-Ready ✅ PASS

- **Non-Breaking**: Enhancement to existing feature, main branch remains functional
- **Error Handling**: Will handle missing metadata gracefully per FR-012
- **Professional**: GitHub link, formatted numbers, and clear layout maintain polish

**Justification**: Adding metadata to existing working component without breaking changes.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
app/
├── components/
│   ├── TimelineChart.tsx        # MODIFY: Accept Repository prop, add metadata section
│   ├── ActivityCluster.tsx      # No changes
│   ├── ContributorMap.tsx       # No changes
│   ├── LoadingState.tsx         # No changes
│   └── RepositoryVisualization.tsx  # MODIFY: Pass full Repository object to TimelineChart
├── lib/
│   ├── github.ts                # No changes
│   ├── clustering.ts            # No changes
│   ├── cache.ts                 # No changes
│   └── formatting.ts            # CREATE: Number and date formatting utilities
├── types/
│   └── github.ts                # No changes (Repository type already complete)
├── layout.tsx                   # No changes
└── page.tsx                     # No changes
```

**Structure Decision**: Using existing Next.js App Router structure. This feature requires:
1. Modifying TimelineChart component to receive and display Repository object
2. Modifying RepositoryVisualization to pass full Repository instead of just name
3. Creating new formatting utilities module for numbers and dates

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No constitution violations detected. This feature follows simplicity-first principles.

---

## Phase 0: Research Summary

**Status**: ✅ Complete

**Output**: `research.md` (21KB, comprehensive analysis)

**Key Decisions**:
1. **Number Formatting**: Custom utility function (not Intl.NumberFormat)
   - Rationale: Simple, lowercase suffixes matching GitHub conventions, zero dependencies
2. **Date Formatting**: Built-in Intl.RelativeTimeFormat + Intl.DateTimeFormat
   - Rationale: Zero dependencies, native browser support, aligns with constitution

**Alternatives Rejected**:
- Intl.NumberFormat compact notation (uppercase "K", less control)
- date-fns library (50-70KB bundle size for functionality built-in APIs provide)

**Performance**: <5ms total for all formatting operations per repository (negligible)

---

## Phase 1: Design Summary

**Status**: ✅ Complete

**Outputs**:
- `data-model.md` - Entity definitions, validation rules, edge cases
- `contracts/component-contracts.md` - TypeScript interfaces, function signatures, testing contracts
- `quickstart.md` - Step-by-step implementation guide with code examples

**Design Decisions**:

### Data Model
- **No schema changes**: Leverages existing Repository interface from app/types/github.ts
- **Three pure functions**: formatCompactNumber, formatRelativeDate, formatAbsoluteDate
- **Zero state**: All utilities are stateless, side-effect-free

### Component Architecture
- **Single prop change**: TimelineChart receives Repository object instead of string
- **One call site**: RepositoryVisualization line 167 (minimal impact)
- **Metadata section**: Separate card above timeline chart, doesn't compete visually

### Visual Design
- **Responsive grid**: 2-col (mobile), 3-col (tablet), 5-col (desktop) for stats
- **Professional elements**: External link icon, topic pills, formatted numbers with emojis
- **Graceful degradation**: Handles null descriptions, zero stats, missing topics

### File Changes
| File | Type | Lines Changed |
|------|------|---------------|
| app/lib/formatting.ts | CREATE | ~60 lines (3 functions + docs) |
| app/components/TimelineChart.tsx | MODIFY | ~80 lines added (metadata section) |
| app/components/RepositoryVisualization.tsx | MODIFY | 1 line changed (prop passing) |

**Total Implementation**: ~140 lines of code, 3 files touched

---

## Constitution Re-Check (Post-Design)

**Status**: ✅ All principles PASS

### Updated Evaluation

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Simplicity First | ✅ PASS | Simple prop change, pure functions, no patterns |
| II. Data-Driven Design | ✅ PASS | Uses real GitHub API data, no placeholders |
| III. Visual Polish | ✅ PASS | Professional design with responsive grid, topic pills |
| IV. Spec-Driven Development | ✅ PASS | All artifacts trace back to spec.md |
| V. Demo-Ready | ✅ PASS | Graceful error handling, works for all repo types |

**No violations**. Design aligns perfectly with constitution.

---

## Implementation Readiness

### Prerequisites Met
- [x] Research complete (formatting approach decided)
- [x] Data model documented (no schema changes needed)
- [x] Component contracts defined (TypeScript interfaces)
- [x] Quickstart guide written (step-by-step instructions)
- [x] Constitution compliance verified (all principles pass)

### Next Step: `/speckit.tasks`

Run `/speckit.tasks` to generate actionable task breakdown in `tasks.md`.

The tasks command will create:
- Individual tasks for each code change
- Test validation checklist
- Dependency ordering
- Time estimates

**Estimated Implementation Time**: 42 minutes (per quickstart.md)

---

## Artifacts Generated

| File | Size | Purpose |
|------|------|---------|
| plan.md | This file | Overall implementation plan |
| research.md | 21KB | Formatting approach research |
| data-model.md | 8KB | Entity definitions, validation |
| contracts/component-contracts.md | 13KB | TypeScript contracts, testing |
| quickstart.md | 11KB | Implementation guide |

**Total Documentation**: ~53KB across 5 files

---

## Risk Assessment

### Technical Risks
- **Risk**: Prop type change breaks TimelineChart
  - **Mitigation**: TypeScript compiler will catch errors immediately
  - **Likelihood**: Low
  - **Impact**: Low (1-line fix)

- **Risk**: Formatting functions produce incorrect output
  - **Mitigation**: Comprehensive examples in research.md, manual testing
  - **Likelihood**: Low
  - **Impact**: Low (cosmetic issue)

### User Experience Risks
- **Risk**: Metadata section clutters timeline view
  - **Mitigation**: Separate card design, clear visual hierarchy
  - **Likelihood**: Very Low
  - **Impact**: Medium

- **Risk**: Mobile display cramped
  - **Mitigation**: Responsive grid system, tested at 375px breakpoint
  - **Likelihood**: Low
  - **Impact**: Medium

### Overall Risk Level: **LOW** ✅

---

## Success Metrics

From spec.md Success Criteria:

| Metric | Target | How to Validate |
|--------|--------|-----------------|
| SC-001: GitHub link access time | <2 seconds | Manual testing - time from page load to link visible |
| SC-002: Context understanding | No scrolling needed | Verify metadata visible above fold on desktop |
| SC-003: Responsive display | 375px-1920px | Test on mobile, tablet, desktop viewports |
| SC-004: Link navigation success | 100% | Click test - opens correct repo in new tab |
| SC-005: Graceful null handling | No broken sections | Test repos with null description, language |

---

## Implementation Notes

### Development Workflow
1. Create formatting utilities (`app/lib/formatting.ts`)
2. Modify TimelineChart props and add metadata section
3. Update RepositoryVisualization prop passing
4. Manual testing across multiple repositories
5. ESLint validation (`npm run lint`)
6. Visual testing on mobile, tablet, desktop

### Testing Strategy (per constitution)
- **No unit tests required**
- Manual testing with real GitHub data
- Visual inspection across breakpoints
- ESLint for TypeScript correctness

### Deployment Considerations
- No database migrations needed
- No API changes needed
- No environment variables needed
- Can be deployed independently to feature branch

---

## Related Documentation

- **Feature Spec**: [spec.md](./spec.md) - User scenarios and requirements
- **Research**: [research.md](./research.md) - Formatting decisions and code examples
- **Data Model**: [data-model.md](./data-model.md) - Entity definitions
- **Contracts**: [contracts/component-contracts.md](./contracts/component-contracts.md) - TypeScript interfaces
- **Quickstart**: [quickstart.md](./quickstart.md) - Implementation guide

---

## Plan Complete ✅

This implementation plan is complete and ready for task generation via `/speckit.tasks`.

**Branch**: `002-commit-timeline-metadata`
**Status**: Design Phase Complete
**Next Command**: `/speckit.tasks`
