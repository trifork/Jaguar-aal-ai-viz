# Feature Specification: Commit Timeline Metadata Enhancement

**Feature Branch**: `002-commit-timeline-metadata`
**Created**: 2025-11-25
**Status**: Draft
**Input**: User description: "The page with the commit timeline for a specific repo should include all known metadata, such as Github link"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Repository Metadata on Timeline Page (Priority: P1)

A user viewing a repository's commit timeline wants to see key repository information and access the repository on GitHub without leaving the page or returning to the overview.

**Why this priority**: This is the core requirement - users need quick access to repository context and the ability to navigate to GitHub directly from the timeline view. Without this, users must memorize details or return to the overview page.

**Independent Test**: Can be fully tested by navigating to any repository timeline and verifying that repository metadata (name, description, GitHub link, language, stars, etc.) is displayed prominently, delivering immediate context about the repository.

**Acceptance Scenarios**:

1. **Given** a user is viewing a commit timeline, **When** they look at the page header, **Then** they see the repository name, description, and primary language
2. **Given** repository metadata is displayed, **When** a user looks for a GitHub link, **Then** they see a clearly labeled link/button to open the repository on GitHub
3. **Given** the metadata section is rendered, **When** a user views the information, **Then** they see stars count, forks count, and last update date
4. **Given** a user clicks the GitHub link, **When** the link opens, **Then** they navigate to the correct GitHub repository page in a new tab

---

### User Story 2 - Repository Statistics Overview (Priority: P2)

A user wants to understand repository characteristics at a glance, including activity metrics and repository health indicators, without navigating away from the timeline.

**Why this priority**: Contextual statistics help users quickly assess repository importance, activity level, and community engagement. This adds valuable context to the commit timeline but is secondary to basic metadata display.

**Independent Test**: Can be tested by viewing the timeline page and verifying that repository statistics (stars, forks, open issues, size) are displayed in an organized, scannable format.

**Acceptance Scenarios**:

1. **Given** a user is viewing the timeline, **When** they look at repository statistics, **Then** they see stars, forks, and open issues counts
2. **Given** statistics are displayed, **When** a user interprets the data, **Then** the information is formatted in a user-friendly way (e.g., "1.2k stars" instead of "1234")
3. **Given** the repository has topics/tags, **When** topics are displayed, **Then** they appear as visual tags that communicate the repository's domain

---

### User Story 3 - Repository Dates and Timeline Context (Priority: P3)

A user wants to see when the repository was created and last updated to understand the repository's age and maintenance status in context with the commit timeline.

**Why this priority**: Temporal context (creation date, last update) helps users understand whether a repository is actively maintained, legacy, or new. While useful, this is less critical than direct metadata and statistics.

**Independent Test**: Can be tested by viewing the timeline and verifying that creation date and last update date are displayed in human-readable format.

**Acceptance Scenarios**:

1. **Given** a user views the timeline page, **When** they look at date information, **Then** they see the repository creation date
2. **Given** date information is shown, **When** a user reads the last update date, **Then** they understand how recently the repository was modified
3. **Given** dates are displayed, **When** a user interprets them, **Then** dates are shown in relative format (e.g., "Created 2 years ago") as well as absolute format

---

### Edge Cases

- What happens when a repository has no description?
- What happens when a repository has 0 stars or 0 forks?
- How does the system handle very long repository names or descriptions?
- What happens when a repository has no topics/tags?
- How does the display adapt on mobile devices with limited screen width?
- What happens when a repository has 100+ topics?
- How does the system handle repositories with very old creation dates (10+ years)?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display the repository full name (owner/repo) prominently on the timeline page
- **FR-002**: System MUST display the repository description if available
- **FR-003**: System MUST provide a clickable link to open the repository on GitHub in a new tab
- **FR-004**: System MUST display the repository's primary programming language
- **FR-005**: System MUST display stargazers count (stars)
- **FR-006**: System MUST display forks count
- **FR-007**: System MUST display open issues count
- **FR-008**: System MUST display repository creation date in both relative and absolute formats
- **FR-009**: System MUST display last update date in both relative and absolute formats
- **FR-010**: System MUST display repository topics/tags if available
- **FR-011**: System MUST format large numbers in human-readable format (e.g., 1.2k, 1.5M)
- **FR-012**: System MUST handle missing or null metadata gracefully (e.g., no description, no language)
- **FR-013**: System MUST organize metadata in a visually clear, scannable layout
- **FR-014**: System MUST ensure the GitHub link is prominently visible and clearly labeled

### Key Entities

- **Repository Metadata**: Comprehensive information about a GitHub repository including name (full_name), description, html_url (GitHub link), language, stargazers_count, forks_count, open_issues_count, created_at, updated_at, topics
- **Timeline Page Context**: The commit timeline view that displays monthly commit data and now includes repository metadata

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can identify the repository name and access its GitHub page within 2 seconds of viewing the timeline
- **SC-002**: Users can understand repository characteristics (language, stars, activity) without scrolling or navigating away
- **SC-003**: The metadata display remains legible and well-organized on screens from 375px (mobile) to 1920px (desktop) width
- **SC-004**: Users clicking the GitHub link successfully navigate to the correct repository page 100% of the time
- **SC-005**: Users viewing repositories with missing metadata (no description, no language) still see a complete, professional interface without broken or empty sections

## Assumptions

1. **Data Availability**: All repository metadata is already fetched from GitHub API and available in the Repository type (as defined in app/types/github.ts)
2. **Timeline Page Context**: The TimelineChart component receives repository name but can be enhanced to receive full Repository object
3. **Read-Only Display**: No write operations or mutations to repository data needed
4. **Navigation Pattern**: External links to GitHub open in new tabs to preserve user context in the visualization app
5. **Responsive Design**: Metadata display adapts to existing responsive patterns in the application
6. **Number Formatting**: Standard conventions apply (1k = 1,000, 1M = 1,000,000)
7. **Date Formatting**: Relative dates use standard conventions (e.g., "2 years ago", "3 months ago")
8. **Topics Display**: If a repository has many topics, display first 8-10 with an indicator for remaining count
9. **Visual Hierarchy**: Metadata section appears above or alongside the commit timeline chart without obscuring timeline data
10. **Icon Support**: GitHub icon or external link icon may be used to indicate the GitHub link visually
