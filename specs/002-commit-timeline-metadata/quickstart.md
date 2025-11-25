# Quickstart Guide: Commit Timeline Metadata Enhancement

**Feature**: 002-commit-timeline-metadata
**Branch**: `002-commit-timeline-metadata`
**Est. Time**: 30-45 minutes

## What You're Building

Add comprehensive repository metadata (GitHub link, description, stats, language, topics, dates) to the commit timeline page so users can access full repository context without navigating back to the overview.

## Prerequisites

- Branch `002-commit-timeline-metadata` checked out
- Node.js and npm installed
- Development server NOT running (you'll start it in step 4)

## Implementation Steps

### Step 1: Create Formatting Utilities (5 minutes)

**File**: `app/lib/formatting.ts` (new file)

Copy the complete implementation from `research.md` (section: "Best Practices - Complete Implementation Code").

The file should export three functions:
- `formatCompactNumber(value: number): string`
- `formatRelativeDate(dateString: string): string`
- `formatAbsoluteDate(dateString: string): string`

**Quick Test**: No syntax errors when you save the file (TypeScript should validate)

---

### Step 2: Modify TimelineChart Props (2 minutes)

**File**: `app/components/TimelineChart.tsx`

**Line ~8-12** (Props interface):

```typescript
// BEFORE
interface Props {
  data: MonthlyCommitData[];
  repositoryName: string;
  onClose: () => void;
}

// AFTER
interface Props {
  data: MonthlyCommitData[];
  repository: Repository;  // Changed from repositoryName: string
  onClose: () => void;
}
```

**Add import**:
```typescript
import type { MonthlyCommitData, Repository } from '../types/github';
```

---

### Step 3: Update TimelineChart Header to Use Repository Object (2 minutes)

**File**: `app/components/TimelineChart.tsx`

**Line ~14** (destructure props):

```typescript
// BEFORE
export default function TimelineChart({ data, repositoryName, onClose }: Props) {

// AFTER
export default function TimelineChart({ data, repository, onClose }: Props) {
```

**Line ~33** (update title to use full_name):

```typescript
// BEFORE
<h1 className="text-3xl font-bold text-gray-900 mb-2">
  Commit Timeline: {repositoryName}
</h1>

// AFTER
<h1 className="text-3xl font-bold text-gray-900 mb-2">
  Commit Timeline: {repository.full_name}
</h1>
```

---

### Step 4: Add Metadata Section to TimelineChart (15 minutes)

**File**: `app/components/TimelineChart.tsx`

**Add imports** at top:
```typescript
import { formatCompactNumber, formatRelativeDate, formatAbsoluteDate } from '../lib/formatting';
```

**Insert metadata section** after the header (line ~46, before the Chart div):

```typescript
{/* Repository Metadata Section */}
<div className="bg-white rounded-lg shadow-md p-6 mb-6">
  {/* GitHub Link and Description */}
  <div className="mb-4">
    <a
      href={repository.html_url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-semibold text-lg mb-2"
    >
      {repository.full_name}
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
        <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
      </svg>
    </a>
    <p className="text-gray-600">
      {repository.description || 'No description provided'}
    </p>
  </div>

  {/* Stats Grid */}
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-4">
    <div>
      <div className="text-sm text-gray-500">Language</div>
      <div className="font-semibold text-gray-900">
        {repository.language || 'Not specified'}
      </div>
    </div>
    <div>
      <div className="text-sm text-gray-500">Stars</div>
      <div className="font-semibold text-gray-900">
        ⭐ {formatCompactNumber(repository.stargazers_count)}
      </div>
    </div>
    <div>
      <div className="text-sm text-gray-500">Forks</div>
      <div className="font-semibold text-gray-900">
        🍴 {formatCompactNumber(repository.forks_count)}
      </div>
    </div>
    <div>
      <div className="text-sm text-gray-500">Open Issues</div>
      <div className="font-semibold text-gray-900">
        {formatCompactNumber(repository.open_issues_count)}
      </div>
    </div>
    <div>
      <div className="text-sm text-gray-500">Created</div>
      <div className="font-semibold text-gray-900 text-sm">
        {formatRelativeDate(repository.created_at)}
      </div>
      <div className="text-xs text-gray-500">
        {formatAbsoluteDate(repository.created_at)}
      </div>
    </div>
  </div>

  {/* Topics */}
  {repository.topics.length > 0 && (
    <div>
      <div className="text-sm text-gray-500 mb-2">Topics</div>
      <div className="flex flex-wrap gap-2">
        {repository.topics.slice(0, 10).map((topic) => (
          <span
            key={topic}
            className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
          >
            {topic}
          </span>
        ))}
        {repository.topics.length > 10 && (
          <span className="px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded-full">
            +{repository.topics.length - 10} more
          </span>
        )}
      </div>
    </div>
  )}
</div>
```

---

### Step 5: Update RepositoryVisualization to Pass Full Object (1 minute)

**File**: `app/components/RepositoryVisualization.tsx`

**Line ~167** (TimelineChart call):

```typescript
// BEFORE
<TimelineChart
  data={monthlyData}
  repositoryName={selectedRepo.name}
  onClose={handleCloseTimeline}
/>

// AFTER
<TimelineChart
  data={monthlyData}
  repository={selectedRepo}
  onClose={handleCloseTimeline}
/>
```

---

### Step 6: Run and Test (10 minutes)

#### Start Development Server

```bash
npm run dev
```

Open http://localhost:3000

#### Manual Testing Checklist

1. **Basic Display** (2 min):
   - [ ] Click any repository to view timeline
   - [ ] Metadata section appears above chart
   - [ ] Repository name with external link icon visible
   - [ ] Description displayed (or "No description provided")

2. **Stats Display** (2 min):
   - [ ] Stars formatted correctly (e.g., "1.2k" not "1234")
   - [ ] Forks formatted correctly
   - [ ] Language shown (or "Not specified")
   - [ ] Created date shows relative ("2 years ago") AND absolute ("Nov 25, 2023")

3. **GitHub Link** (1 min):
   - [ ] Click GitHub link (external link icon)
   - [ ] Opens correct repository in new tab
   - [ ] Original tab remains on timeline page

4. **Topics Display** (1 min):
   - [ ] If repo has topics, they appear as blue pills
   - [ ] If repo has 0 topics, topics section is hidden
   - [ ] If repo has >10 topics, shows "+N more" indicator

5. **Responsive Design** (4 min):
   - [ ] Desktop (1024px+): Metadata displays in horizontal layout
   - [ ] Tablet (768px): Stats grid adapts to 3 columns
   - [ ] Mobile (375px): Stats stack vertically or 2 columns
   - [ ] Long repository names don't break layout

6. **Edge Cases**:
   - [ ] Repository with no description: Shows "No description provided"
   - [ ] Repository with 0 stars: Shows "0" (not error)
   - [ ] Very old repository (>5 years): Dates display correctly

#### Expected Results

✅ **Success Criteria**:
- Metadata section renders above timeline chart
- All stats formatted with k/M suffixes where appropriate
- GitHub link works and opens in new tab
- No console errors
- Responsive on mobile, tablet, desktop

❌ **Common Issues**:

| Issue | Fix |
|-------|-----|
| "Cannot read property 'name' of undefined" | Check line 167 in RepositoryVisualization - should pass `repository` not `repository.name` |
| "formatCompactNumber is not defined" | Add import: `import { formatCompactNumber, ... } from '../lib/formatting'` |
| Topics not showing | Check: `{repository.topics.length > 0 && (` condition |
| Link doesn't open new tab | Check: `target="_blank" rel="noopener noreferrer"` attributes |

---

### Step 7: Validate Code Quality (2 minutes)

```bash
npm run lint
```

**Expected**: Zero TypeScript errors

**Acceptable**: ESLint warnings (if justified)

---

### Step 8: Test Multiple Repositories (5 minutes)

Test with different repository types:

1. **High-activity repo** (many stars, recent commits): e.g., "openapi-ts"
2. **Low-activity repo** (few stars, old commits): Find one in overview
3. **Repo with many topics** (>10): Verify "+N more" indicator
4. **Repo with no description**: Verify fallback text

---

## Success Checklist

Before considering this feature complete:

- [x] Created `app/lib/formatting.ts` with 3 functions
- [x] Modified TimelineChart props to accept Repository object
- [x] Added metadata section to TimelineChart component
- [x] Updated RepositoryVisualization to pass full object
- [x] GitHub link opens correct repository in new tab
- [x] Numbers formatted with k/M suffixes
- [x] Dates show both relative and absolute formats
- [x] Topics display as blue pills (or hidden if empty)
- [x] Responsive on mobile (375px), tablet (768px), desktop (1024px+)
- [x] No console errors or warnings
- [x] `npm run lint` passes with zero TypeScript errors

## Troubleshooting

### TypeScript Errors

**Error**: `Property 'repository' does not exist on type 'Props'`

**Fix**: Ensure TimelineChart Props interface has `repository: Repository` (not `repositoryName: string`)

---

**Error**: `Cannot find module '../lib/formatting'`

**Fix**: Verify file exists at `app/lib/formatting.ts` and exports are correct

---

### Visual Issues

**Issue**: Metadata section overlaps chart

**Fix**: Ensure metadata `<div>` is added BEFORE the chart container (line ~49 in TimelineChart.tsx)

---

**Issue**: Metadata looks cramped on mobile

**Fix**: Check Tailwind responsive classes (sm:, lg:) are applied to stats grid

---

### Data Issues

**Issue**: "No description provided" showing for repos with descriptions

**Fix**: Check `{repository.description || 'No description provided'}` logic

---

**Issue**: Stars showing "NaN k"

**Fix**: Verify `formatCompactNumber` function handles numbers correctly (not strings)

---

## Next Steps

After completing this feature:

1. **Demo Testing**: Walk through user scenarios from spec.md
2. **Visual Polish**: Fine-tune spacing, colors, typography
3. **Accessibility**: Test keyboard navigation, screen reader compatibility
4. **Documentation**: Update CLAUDE.md if new patterns introduced

## Time Breakdown

| Step | Est. Time | Task |
|------|-----------|------|
| 1 | 5 min | Create formatting utilities |
| 2-3 | 4 min | Modify TimelineChart props and header |
| 4 | 15 min | Add metadata section JSX |
| 5 | 1 min | Update RepositoryVisualization |
| 6 | 10 min | Manual testing |
| 7 | 2 min | ESLint validation |
| 8 | 5 min | Test multiple repositories |
| **Total** | **42 min** | Full implementation + testing |

## Reference Files

- **Spec**: `specs/002-commit-timeline-metadata/spec.md`
- **Research**: `specs/002-commit-timeline-metadata/research.md`
- **Data Model**: `specs/002-commit-timeline-metadata/data-model.md`
- **Contracts**: `specs/002-commit-timeline-metadata/contracts/component-contracts.md`
- **Plan**: `specs/002-commit-timeline-metadata/plan.md`

## Constitution Alignment

This implementation follows all constitution principles:

- ✅ **Simplicity First**: No complex patterns, direct props passing, simple utilities
- ✅ **Data-Driven Design**: Uses existing Repository data from GitHub API
- ✅ **Visual Polish**: Tailwind CSS for professional appearance, responsive design
- ✅ **Spec-Driven Development**: Implementation follows spec.md requirements exactly
- ✅ **Demo-Ready**: Graceful error handling, works for all repository types

## Support

If you encounter issues not covered in this guide:

1. Check `research.md` for detailed implementation code
2. Review `component-contracts.md` for interface specifications
3. Verify against `data-model.md` for data structure requirements
4. Consult constitution.md for architectural guidance
