# Tasks: Align Topic Pills

**Input**: Design documents from `/specs/006-align-topic-pills/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/public-ui.md`, and `quickstart.md`

**Tests**: The specification's independent test scenarios and success criteria require rendered-layout regression coverage. Use the existing Playwright setup; no new dependency or unit test of CSS selectors is needed.

**Organization**: Tasks are grouped by user story. This is a presentation correction in the existing portal, so the Setup and Foundational phases introduce no infrastructure.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel with another marked task after shared prerequisites are met; files do not overlap.
- **[Story]**: User-story label for work within a story phase.
- Each task names the file it changes or validates.

## Phase 1: Setup

**Purpose**: Confirm the existing shared pill pattern before editing.

- [X] T001 Inspect `apps/portal/pages/e/[slug].tsx`, `apps/portal/pages/o/[slug].tsx`, `apps/portal/src/components/EventResultCard.tsx`, `apps/portal/src/components/OrganizationResultCard.tsx`, and `apps/portal/src/styles/app.css`; confirm all four surfaces still use the same Carbon `Tag` configuration inside `.topic-list` and identify any changed selector collision before proceeding.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Reuse the installed Carbon and Playwright setup. No new foundational code, package, data model, or project structure is required after T001 confirms the baseline.

**Checkpoint**: Start story work only after the current Carbon pill usage and CSS collision are confirmed.

---

## Phase 3: User Story 1 - Read aligned labels on profiles (Priority: P1) 🎯 MVP

**Goal**: Event and organization profile pills share a vertical alignment, start at the section content edge, and wrap cleanly at 320 CSS pixels.

**Independent Test**: Open `/e/online-tanulokor` and `/o/nyitott-tanulas-muhely` at desktop and 320 CSS pixels. Compare pill bounds and the heading's left edge; check a single-pill profile, readable wrapping, and no horizontal overflow.

### Tests for User Story 1

- [X] T002 [P] [US1] Add failing rendered-layout assertions in `apps/portal/tests/topic-pills-profiles.spec.ts` for adjacent pill top alignment and height, first-pill alignment with the section heading, one-pill layout, wrapping, and 320 CSS pixel overflow on event and organization profiles.

### Implementation for User Story 1

- [X] T003 [US1] In `apps/portal/src/styles/app.css`, scope ordinary profile-list indentation, later-item top margin, and list-item line height away from `.topic-list`; keep its existing Carbon `Tag` styling and preserve the label sources documented as `Event.topicIds` and `Organization.activityAreaIds` in `specs/006-align-topic-pills/data-model.md` without catalog or route edits.

**Checkpoint**: The US1 browser assertions pass and ordinary profile lists still retain their intended spacing.

---

## Phase 4: User Story 2 - Recognize one label pattern across public pages (Priority: P2)

**Goal**: Event and organization result cards display the same descriptive pill presentation as their profile pages, without changes to ordinary lists or semantics.

**Independent Test**: Compare corresponding card and profile pills at desktop and 320 CSS pixels; verify Carbon variant, dimensions, and list semantics. Inspect a contact or participant list to ensure its original indentation and spacing remain.

### Tests and verification for User Story 2

- [X] T004 [P] [US2] Add browser assertions in `apps/portal/tests/topic-pills-consistency.spec.ts` comparing event and organization result-card pills with profile pills, checking `<ul>/<li>` semantics and non-interactive labels, and confirming ordinary contact or participant list spacing remains intact.

**Checkpoint**: The existing Carbon `Tag` usage is consistent on all four surfaces. If T004 exposes a markup difference, correct only the affected existing page or card file named in T001 before marking this story complete.

---

## Phase 5: Polish & Cross-Cutting Validation

**Purpose**: Confirm the small CSS correction against the public UI contract and record actual validation results.

- [X] T005 Run `pnpm --filter @civilportal/portal test`, `pnpm --filter @civilportal/portal test:e2e`, `pnpm --filter @civilportal/portal typecheck`, and `pnpm --filter @civilportal/portal build`; review desktop and 320 CSS pixel renderings and the changed-file diff, then record results or precise blockers in `specs/006-align-topic-pills/quickstart.md`.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: T001 confirms the current component and CSS baseline.
- **Foundational (Phase 2)**: No code tasks; existing dependencies and test infrastructure are sufficient.
- **US1 (Phase 3)**: T002 precedes T003. Run the new assertions before the CSS change so they reproduce the reported defect.
- **US2 (Phase 4)**: T004 can be authored after T001 in parallel with T002 because it uses a separate test file. Its passing result depends on T003, which resolves the profile/card inconsistency.
- **Polish (Phase 5)**: T005 follows both story checkpoints.

### User Story Dependencies

- **US1 (P1)**: Starts after T001; independently delivers the corrected profile view.
- **US2 (P2)**: Can prepare its test independently after T001, but final verification follows US1's shared style correction.

### Parallel Opportunities

- T002 and T004 are marked [P]: separate Playwright files can be written after T001. Run their acceptance checks after T003 changes the shared style.
- T003 and T005 are sequential because the validation needs the completed CSS correction and tests.

### Parallel Example: User Story 1 and User Story 2

```text
T002: profile geometry tests in apps/portal/tests/topic-pills-profiles.spec.ts
T004: card/profile consistency tests in apps/portal/tests/topic-pills-consistency.spec.ts
```

No additional within-story parallel work is useful for this small CSS change.

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Confirm the shared Carbon usage with T001.
2. Add the failing profile regression check with T002.
3. Narrow the conflicting list rules with T003 and verify the profile check passes.

### Incremental Delivery

1. Deliver aligned event and organization profile pills (US1).
2. Verify card consistency, descriptive semantics, and ordinary-list preservation (US2).
3. Run the portal checks and record truthful results (Polish).

## Notes

- Keep existing Carbon `Tag` instances and `.topic-list` markup unless T001 finds actual drift; the research shows the CSS cascade is the cause.
- Do not introduce a custom pill, new dependency, catalog change, or unrelated style refactor.
- Every task stays unchecked until its work and relevant verification are complete.
