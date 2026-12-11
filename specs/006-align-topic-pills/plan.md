# Implementation Plan: Align Topic Pills

**Branch**: `develop` (no branch-creation hook configured) | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/006-align-topic-pills/spec.md`

## Summary

Keep the existing Carbon topic pills and correct the surrounding profile list rules that indent the group, offset later pills, and change their line height. Scope ordinary-list styling away from `.topic-list` so event and organization profiles match result cards. Verify alignment, wrapping, semantics, and unaffected ordinary lists in a browser.

## Technical Context

**Language/Version**: TypeScript 6.0.3, React 19.3.1, Next.js 16.5.1 (Pages Router), CSS

**Primary Dependencies**: Existing `@carbon/react` 1.119.0 `Tag`; existing portal design tokens and styles

**Storage**: N/A; presentation only

**Testing**: Existing Playwright suite for rendered geometry, responsive layout, and semantics; portal typecheck and production build checks

**Target Platform**: Public portal pages in desktop and narrow browser viewports, including 320 CSS pixels

**Project Type**: Web application

**Performance Goals**: No new runtime JavaScript, network requests, or dependencies for this correction

**Constraints**: Preserve Carbon pill appearance, descriptive list semantics, all topic labels, and ordinary profile-list spacing; no route, catalog, or data-model changes

**Scale/Scope**: Four existing public surfaces: event and organization profiles and their result cards; one shared style boundary and focused browser verification

## Constitution Check

### Before Phase 0

- **I. Accessible Civic Utility — PASS WITH VERIFICATION**: Keep `<ul>/<li>` semantics and readable Hungarian labels. Browser checks will cover visual grouping, narrow widths, and accessibility structure.
- **IV. Narrow, Sustainable Architecture — PASS**: Correct the current CSS boundary in the existing application. No service, dependency, or extra component is needed.
- **V. Reproducible, Evidence-Led Delivery — PASS WITH VERIFICATION**: Add a focused rendered-layout regression check and run available project checks. Report any build or browser-run blocker accurately.
- **VI. Carbon-First UI — PASS**: All four affected surfaces already use Carbon `Tag` with the same variant and size. Preserve this usage; no custom pill or exception is needed.
- **VII. Brief ADRs — PASS**: No new architectural decision or pivot is adopted, so no ADR is required.
- **II/III. Trust and Publication — NOT AFFECTED**: No server access, private data, or publishing path changes.

No constitution violation or unresolved clarification blocks design.

## Design Decisions

1. Keep the existing Carbon `Tag` instances and `.topic-list` grouping. Do not introduce a parallel pill implementation.
2. Narrow profile section rules for indentation, item margin, and line height to ordinary lists, leaving `.topic-list` in control of pill layout. Avoid per-page or per-item overrides.
3. Keep the existing label text and catalog relationships. Verify layout on the affected profile and card routes; use rendered geometry checks for the reported visual defect.
4. Check ordinary contact, co-host, and contributor lists to confirm their spacing remains intact.

## Project Structure

### Documentation (this feature)

```text
specs/006-align-topic-pills/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   └── public-ui.md
├── quickstart.md
└── tasks.md             # Created later by $speckit-tasks
```

### Source Code (repository root)

```text
apps/portal/
├── pages/e/[slug].tsx                 # Event profile, existing Carbon topic pills
├── pages/o/[slug].tsx                 # Organization profile, existing Carbon activity pills
├── src/components/EventResultCard.tsx # Event result-card pills
├── src/components/OrganizationResultCard.tsx # Organization result-card pills
├── src/styles/app.css                 # Shared list and pill-group style boundary
└── tests/                             # Focused Playwright layout regression checks
```

**Structure Decision**: Keep the correction in the existing portal. The shared Carbon component is already present on every affected surface; the implementation should address the CSS usage conflict and add focused browser evidence.

## Post-Design Constitution Check

- The design retains Carbon `Tag` and list semantics on all four public surfaces.
- Ordinary profile-list rules are separated from pill-group rules without changing data, routes, or interaction behavior.
- Browser validation will check desktop and 320 CSS pixel layouts, plus unaffected ordinary lists.
- No new dependency, custom component, trust boundary, or architecture exception is introduced.
