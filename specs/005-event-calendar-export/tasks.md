# Tasks: Event Calendar Export

**Input**: Design documents from `/specs/005-event-calendar-export/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/calendar-export.md`, and `quickstart.md`

**Tests**: Acceptance tests are required by the specification's independent test criteria and measurable success criteria. Add focused Vitest and Playwright coverage before implementing each story's behavior.

**Organization**: Tasks are grouped by user story. Shared event-model and dependency prerequisites are in the Foundational phase.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel with another marked task because the files do not overlap and prerequisites are complete.
- **[Story]**: User-story label for story-specific tasks.
- Every task names the source or documentation file it changes or validates.

## Phase 1: Setup

**Purpose**: Resolve the package adoption gate and record the required architecture decision before changing dependencies.

- [X] T001 Record the user's acceptance of `add-to-calendar-button` 3.7.0's Elastic License 2.0 for this use and document the package choice and Carbon-specific interaction exception in `docs/adr/0007-event-calendar-export.md`.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Define the additive event model and make the user-approved calendar library available to all story work.

- [X] T002 Add the date-mode validation cases to `apps/portal/src/catalog/loadCatalog.test.ts`, then extend `Event` in `apps/portal/src/domain/event.ts` and validate it in `apps/portal/src/catalog/loadCatalog.ts`: preserve `allDay` missing/false as timed; timed `start`/`end` are explicit-offset ISO timestamps with `end > start`; all-day `start`/`end` are valid `YYYY-MM-DD` dates with `end >= start`; missing all-day `end` means one day; missing timed `end` uses the one-hour fallback.
- [X] T003 [P] After T001 records the decision, add the pinned `add-to-calendar-button` 3.7.0 dependency in `apps/portal/package.json` and update `pnpm-lock.yaml`.

**Checkpoint**: Do not start user-story implementation until T001 records the package decision and both foundational tasks are complete.

---

## Phase 3: User Story 1 - Save a future timed event (Priority: P1) 🎯 MVP

**Goal**: A visitor can export a future timed event with correct Budapest-local timing, event details, provider choices, and an iCalendar download.

**Independent Test**: Freeze the browser clock at the fixture reference date, open a future timed event, choose a provider or download, and verify title, Budapest local start/end, one-hour fallback when end is absent, physical location or online status, description, and organizer name.

### Tests for User Story 1

- [X] T004 [P] [US1] Add unit tests in `apps/portal/src/domain/calendar.test.ts` for timed entry mapping, `Europe/Budapest` conversion, one-hour missing-end fallback, invalid dates, and omission of unavailable optional details.
- [X] T005 [P] [US1] Add Playwright coverage in `apps/portal/tests/events.spec.ts` for the timed event action, provider choices, and downloaded iCalendar content; freeze the clock at `2026-12-10` so the existing fixture remains future-dated.

### Implementation for User Story 1

- [X] T006 [US1] Implement the validated timed-event-to-calendar mapping in `apps/portal/src/domain/calendar.ts`, including explicit Budapest local date/time fields, the one-hour end fallback, known physical location, and factual description metadata for online status and organizer name.
- [X] T007 [US1] Create `apps/portal/src/components/CalendarExport.tsx` as a browser-only integration with `add-to-calendar-button`; offer Apple, Google, Outlook.com, Microsoft 365, Yahoo, and iCalendar options and omit the control when event data is invalid or not yet eligible.
- [X] T008 [US1] Integrate the calendar control into `apps/portal/pages/e/[slug].tsx` through a client-only load, passing the event, resolved location, and organizer name without changing the route, server-rendered event details, or metadata.

**Checkpoint**: Future timed events export correctly; existing event pages and timed event data continue to work unchanged.

---

## Phase 4: User Story 2 - Save a future all-day event (Priority: P1)

**Goal**: A visitor can export a single- or multi-day event as all-day dates, with no clock times.

**Independent Test**: Export single-day and multi-day all-day events; inspect downloaded iCalendar data and verify the imported calendar covers exactly the configured dates without timed fields.

### Tests and fixture for User Story 2

- [X] T009 [P] [US2] Add all-day mapping tests in `apps/portal/src/domain/calendar-all-day.test.ts` for a single date, an inclusive multi-day range, omitted end date, and rejection of malformed/reversed ranges.
- [X] T010 [P] [US2] Add browser acceptance coverage in `apps/portal/tests/calendar-all-day.spec.ts` for date-only output with no clock fields and the expected iCalendar-exclusive `DTEND` boundary.
- [X] T011 [P] [US2] Add a future multi-day all-day fixture with slug `kozossegi-kert-fesztival`, `start: '2026-12-20'`, `end: '2026-12-21'`, and `allDay: true` in `apps/portal/src/catalog/events.ts`.

### Implementation for User Story 2

- [X] T012 [US2] Extend `apps/portal/src/domain/calendar.ts` and `apps/portal/pages/e/[slug].tsx` to map date-only all-day events without clock or time-zone values and display their date or date range without formatting midnight as a timed event.

**Checkpoint**: Single-day and multi-day all-day exports retain their exact date spans and contain no clock times; timed exports remain unchanged.

---

## Phase 5: User Story 3 - Hide calendar export for past events (Priority: P1)

**Goal**: Keep export available through the event's Hungarian local date, then remove it promptly after Budapest midnight without reloading.

**Independent Test**: Verify past dates are hidden, today and future dates are eligible regardless of time-of-day, and an open page removes the action within 60 seconds after the local date changes.

### Tests for User Story 3

- [X] T013 [P] [US3] Add unit coverage in `apps/portal/src/domain/calendar-eligibility.test.ts` for Hungarian date keys, today's eligibility after the start time, future dates, past dates, and timed/all-day inputs.
- [X] T014 [P] [US3] Add Playwright coverage in `apps/portal/tests/calendar-eligibility.spec.ts` for past/today/future visibility and removal across the Hungarian midnight boundary within 60 seconds.

### Implementation for User Story 3

- [X] T015 [US3] Implement a timer-driven eligibility hook in `apps/portal/src/hooks/useCalendarEligibility.ts` using `millisecondsUntilNextHungarianDay` from `apps/portal/src/domain/event.ts`, then connect it to `apps/portal/src/components/CalendarExport.tsx` without continuous polling.

**Checkpoint**: Eligibility is date-based in `Europe/Budapest`, and a page left open across midnight updates without a reload.

---

## Phase 6: User Story 4 - Use calendar export accessibly (Priority: P2)

**Goal**: Keyboard and assistive-technology users can discover, open, and complete calendar export at desktop and narrow viewport widths.

**Independent Test**: Complete the calendar journey by keyboard, verify visible focus and comprehensible Hungarian names/results, confirm no keyboard trap or unexpected focus movement, and validate layout at 320 CSS pixels.

### Tests for User Story 4

- [X] T016 [US4] Add Playwright accessibility coverage in `apps/portal/tests/calendar-accessibility.spec.ts` for the Hungarian action name, keyboard-only provider selection, visible focus, focus return, axe checks, and 320 CSS pixel layout.

### Implementation and validation for User Story 4

- [X] T017 [US4] Refine localization, component semantics, focus behavior, and responsive presentation in `apps/portal/src/components/CalendarExport.tsx` and `apps/portal/src/styles/app.css`, using existing Carbon/design-token conventions and retaining an iCalendar alternative to provider links.
- [ ] T018 [US4] Run a representative usability check with at least 10 visitors and verify at least 9 complete export in under one minute; test with a representative screen reader at desktop and 320 CSS pixels, and record method and outcomes in `specs/005-event-calendar-export/quickstart.md`.

**Checkpoint**: Automated browser checks pass, and the required manual accessibility/usability results are recorded rather than inferred from vendor claims.

---

## Phase 7: Polish & Cross-Cutting Validation

**Purpose**: Verify real calendar compatibility, preserve truthful delivery evidence, and run production checks.

- [ ] T019 Import the downloaded event file into Google Calendar and verify title, date/time or all-day span, location/online status, and description; record the actual result in `specs/005-event-calendar-export/quickstart.md`.
- [X] T020 Run `pnpm --filter @civilportal/portal test`, `pnpm --filter @civilportal/portal test:e2e`, `pnpm --filter @civilportal/portal typecheck`, `pnpm --filter @civilportal/portal build`, and `pnpm --filter @civilportal/portal exec vinext check`; attempt the Worker validation steps in `specs/004-nextjs-vinext-migration/quickstart.md` without deploying, and record all results or blockers in `specs/005-event-calendar-export/quickstart.md`.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: T001 records the user's package-license decision and the adoption/Carbon decision in the ADR.
- **Foundational (Phase 2)**: T002 and T003 depend on T001; they can proceed in parallel after approval. Both block all story implementation.
- **User Stories (Phases 3–6)**: Execute in priority order because US2 extends the calendar mapper and route introduced by US1; US3 adds live eligibility to the shared control; US4 verifies and refines that shared interaction.
- **Polish (Phase 7)**: T019 and T020 depend on the user-story implementation and manual validation being complete.

### User Story Dependencies

- **US1 (P1)**: Starts after Phase 2; no dependency on another user story.
- **US2 (P1)**: Depends on US1's calendar mapping, browser component, and event-page integration.
- **US3 (P1)**: Depends on the shared control from US1 and all-day event support from US2 so both event kinds use the same eligibility rule.
- **US4 (P2)**: Depends on US1–US3 so its keyboard, responsive, and screen-reader checks cover the complete interaction.

### Parallel Opportunities

- After T001, T002 and T003 are independent.
- In US1, T004 and T005 are separate unit/browser test files and can be authored in parallel before T006–T008.
- In US2, T009, T010, and T011 use separate test/fixture files and can be prepared in parallel before T012.
- In US3, T013 and T014 are separate unit/browser test files and can be authored in parallel before T015.
- Do not parallelize story implementation tasks that touch the shared calendar mapping, component, or event detail page.

## Parallel Examples

### User Story 1

```text
T004: timed conversion and fallback unit tests
T005: timed page/provider/download browser tests
```

### User Story 2

```text
T009: all-day mapping unit tests
T010: all-day download browser tests
T011: all-day catalog fixture
```

### User Story 3

```text
T013: date eligibility unit tests
T014: date visibility and midnight browser tests
```

US4 is intentionally sequential after its shared-control tests are authored: its implementation refines the same component and styles those tests exercise.

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete T001–T003; record the user's accepted package-license decision before adding the dependency.
2. Complete T004–T008 and validate timed export independently.
3. Demonstrate provider choice and download behavior before proceeding to all-day support.

### Incremental Delivery

1. Deliver future timed export (US1).
2. Add all-day date-range semantics without changing timed behavior (US2).
3. Add time-boundary eligibility for both timed and all-day events (US3).
4. Complete accessibility, usability, service-import, and production validation (US4 and Polish).

## Notes

- `[P]` tasks operate on separate files and have no dependency on another incomplete task.
- User-story labels map directly to `specs/005-event-calendar-export/spec.md`.
- Test tasks precede their corresponding implementation tasks.
- The user has accepted the package's Elastic License 2.0 for this use; preserve that decision in the ADR rather than treating it as an unresolved approval gate.
- Worker preview/deploy validation must be reported honestly if the previously documented vinext action-owner manifest failure remains.
