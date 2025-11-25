<!--
================================================================================
SYNC IMPACT REPORT - Constitution Update
================================================================================
Version Change: [Initial] → 1.0.0
Change Type: Initial ratification (MAJOR version)

Modified Principles:
- N/A (Initial version)

Added Sections:
- Core Principles (5 principles: Simplicity First, Data-Driven Design, Visual Polish, Spec-Driven Development, Demo-Ready)
- Quality Standards (visual quality, data analysis requirements, code simplicity gates)
- Development Workflow (review process, demo validation, iteration cycle)
- Governance (amendment procedures, compliance verification, version management)

Removed Sections:
- N/A (Initial version)

Key Characteristics:
- NO unit testing requirements (demo-focused)
- Emphasis on working simple code over enterprise architecture
- Data analysis mandatory before feature design
- Visual appeal and insights are primary goals

Templates Requiring Updates:
✅ plan-template.md - Constitution Check section references constitution file
✅ spec-template.md - User scenarios align with demo-driven development
✅ tasks-template.md - Test sections marked OPTIONAL, aligns with no-unit-test principle
⚠ PENDING: Command files (.claude/commands/*.md) - Should be reviewed for consistency

Follow-up TODOs:
- None
================================================================================
-->

# Viz Constitution

## Core Principles

### I. Simplicity First (NON-NEGOTIABLE)

Working simple code is ALWAYS preferred over enterprise-grade architecture:

- Solutions MUST use the simplest approach that meets requirements
- Abstractions MUST NOT be added until actually needed (YAGNI strictly enforced)
- Files MUST be kept small and focused (<300 lines ideal)
- Dependencies MUST be justified - prefer built-in solutions over libraries
- Complex patterns (factories, repositories, DI containers) are FORBIDDEN without explicit justification
- Code MUST be self-explanatory - cleverness is discouraged

**Rationale**: This is a demo application showcasing spec-driven development. The goal is to demonstrate rapid development and clear thinking, not scalable enterprise architecture. Simple code is easier to understand, modify, and showcase in demos.

### II. Data-Driven Design (NON-NEGOTIABLE)

Every feature MUST be designed based on actual data analysis:

- Data MUST be analyzed BEFORE designing any feature
- Feature specs MUST include data insights that inform the design
- Visualizations MUST be chosen based on data characteristics (distribution, cardinality, relationships)
- Design decisions MUST reference specific data patterns discovered during analysis
- Placeholder or dummy data is FORBIDDEN - use real or realistic sample data
- Data sources and schemas MUST be documented in feature specs

**Rationale**: The application's purpose is to gather insights from data. Making design decisions without first understanding the data leads to ineffective visualizations and poor user experience. Data analysis informs everything from chart types to interaction patterns.

### III. Visual Polish

UI MUST be visually appealing and professional:

- Visual design is a FIRST-CLASS requirement, not an afterthought
- Color schemes MUST be harmonious and purposeful
- Typography MUST be clear and hierarchically organized
- Spacing and alignment MUST be consistent
- Animations MUST enhance understanding (not just decoration)
- Responsive design MUST work gracefully across screen sizes
- Dark mode support is RECOMMENDED when feasible

**Rationale**: As a demo application, visual appeal directly impacts perception and engagement. A polished UI demonstrates attention to detail and professionalism, making the spec-driven development process more credible.

### IV. Spec-Driven Development

All features MUST follow the spec → plan → implement workflow:

- User requirements MUST be captured in spec.md with clear scenarios
- Technical plans MUST be documented in plan.md before implementation
- Implementation MUST reference the spec and plan documents
- Changes discovered during implementation MUST be reflected back in specs
- Specs MUST be living documents that evolve with understanding
- Each feature MUST demonstrate the value of spec-driven development

**Rationale**: The application exists to showcase spec-driven development methodology. Every feature serves as an example of how specs guide implementation and reduce ambiguity. The workflow itself is the product being demonstrated.

### V. Demo-Ready

Code MUST always be in a presentable state:

- Main branch MUST always be deployable and demo-ready
- Features MUST be complete and polished before merging (no half-finished work)
- Error states MUST be handled gracefully with user-friendly messages
- Loading states MUST be smooth and professional
- Console MUST be clean (no errors or warnings in production mode)
- Performance MUST be acceptable for demo environments (local or simple hosting)

**Rationale**: As a demonstration application, the code may be shown or deployed at any time. Maintaining demo-readiness reduces stress and enables opportunistic demonstrations. Every commit should represent presentable work.

## Quality Standards

### Visual Quality

- Design MUST feel cohesive (consistent spacing, colors, typography)
- Interactions MUST feel responsive (<100ms feedback for user actions)
- Visual hierarchy MUST be clear (what's important should be obvious)
- Accessibility basics MUST be met (keyboard navigation, sufficient contrast)
- Mobile experience MUST be usable (not necessarily feature-complete)

### Data Analysis Requirements

- Data schemas MUST be documented before feature design
- Data distribution and patterns MUST be analyzed and summarized
- Visualization choices MUST be justified based on data characteristics
- Edge cases in data (nulls, outliers, empty states) MUST be identified
- Sample datasets MUST be realistic and representative

### Code Simplicity Gates

- TypeScript compilation MUST succeed with no errors
- ESLint MUST pass (warnings acceptable if justified)
- NO unit tests required (integration/E2E tests optional but not mandatory)
- Bundle size SHOULD be reasonable (<500KB initial load ideal)
- Dependencies SHOULD be minimal (review quarterly)

### Forbidden Complexity

The following patterns are FORBIDDEN unless explicitly justified in plan.md:

- Dependency injection containers
- Repository patterns (use direct data access)
- Complex state management (prefer React state/context over Redux-like solutions)
- Code generators or build-time metaprogramming
- Microservices or backend-for-frontend patterns
- Abstract factories or builder patterns

## Development Workflow

### Spec-First Process

1. Write spec.md capturing user requirements and scenarios
2. Analyze relevant data and document findings in spec.md
3. Create plan.md with technical approach informed by data analysis
4. Implement following the plan, updating specs if assumptions change
5. Validate against original user scenarios
6. Demo to stakeholders or reviewers

### Code Review Process

- All code changes MUST be reviewed by at least one person
- Reviews MUST verify:
  - Constitution compliance (simplicity, data-driven decisions, visual polish)
  - Alignment with spec and plan documents
  - Demo-readiness (no broken states, clean console)
  - Visual quality meets standards
- PRs MUST link to spec document
- Reviewers MAY request simplification of overly complex solutions

### Demo Validation

Before merging features:

- Feature MUST work end-to-end without errors
- Visual design MUST meet quality standards
- Data-driven design decisions MUST be evident
- Spec documents MUST be updated to reflect final implementation
- Demo narrative MUST be clear (what problem does this solve?)

### Iteration Cycle

- Prefer small, complete features over large incomplete ones
- Each feature should tell a story about spec-driven development
- Gather feedback frequently and update specs accordingly
- Refactor for simplicity when patterns become clear
- Remove unused code aggressively

## Governance

### Amendment Procedure

1. Proposed changes MUST be documented with rationale
2. Changes MUST be reviewed by project owner or lead
3. Impact on existing features MUST be assessed
4. Constitution version MUST be incremented per semantic versioning
5. Dependent templates MUST be updated for consistency

### Version Semantics

- **MAJOR**: Principle removed, redefined, or governance structure changed
- **MINOR**: New principle added or existing principle materially expanded
- **PATCH**: Clarifications, wording improvements, non-semantic updates

### Compliance Verification

- Constitution compliance MUST be checked during planning phase
- PRs SHOULD reference constitution principles they exemplify
- Periodic reviews SHOULD assess if principles serve the demo goals
- Principle violations MUST be justified in plan.md complexity tracking
- Simplicity violations require strongest justification

### Living Document

This constitution evolves as we learn what makes effective demo applications. Feedback on principles and workflow should be incorporated through the amendment procedure. The goal is to maintain a codebase that effectively demonstrates spec-driven development while remaining simple, visual, and data-informed.

**Version**: 1.0.0 | **Ratified**: 2025-11-25 | **Last Amended**: 2025-11-25
