---
description: "Dependency-ordered implementation tasks for Civic Directory Discovery"
---

# Tasks: Civic Directory Discovery

**Input**: Design documents in specs/001-civic-directory-discovery/

**Prerequisites**: spec.md, plan.md, research.md, data-model.md,
contracts/public-ui.md, quickstart.md

**Tests**: The spec requires independent journey, keyboard, assistive-technology,
direct-route, and measurable-outcome validation. Add focused tests before each story's
implementation; record a failing result before making the behavior pass.

**Organization**: Story phases follow the spec's priority order. Phase 3 is an
independent browse/profile slice. The first runnable homepage discovery prototype
requires both US1 and US2; US3 and US4 complete the current feature.

## Format: Task Checklist

- Every task uses an unchecked box, sequential ID, an optional [P] for safe parallel
  work, a [USn] label inside a story phase, and explicit file paths.
- [P] means different files with no dependency on another unfinished task. Do not
  parallelize edits to the same component or skip the tests-first ordering.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create one local TypeScript workspace app and day-one Changesets setup
without touching the existing root landing page or deployment configuration.

- [X] T001 Add a minimal pnpm workspace in package.json and pnpm-workspace.yaml that includes apps/* and preserves existing deploy scripts; install @changesets/cli as a root development dependency with pnpm and update pnpm-lock.yaml.
- [X] T002 Create apps/portal/package.json with name @civilportal/portal, private true, and initial version 0.0.0 plus React, TypeScript, Carbon React, React Router, Sass, and local dev/build/typecheck scripts; add apps/portal/index.html, apps/portal/tsconfig.json, and apps/portal/vite.config.ts, update pnpm-lock.yaml with pnpm, then run pnpm exec changeset init and set .changeset/config.json to baseBranch master, default changelog generation, commit false, privatePackages version true/tag false; retain generated .changeset/README.md and verify the local CLI works without credentials or release automation.
- [X] T003 Configure Vitest in apps/portal/vite.config.ts and Playwright with automated accessibility checks in apps/portal/playwright.config.ts; add test and test:e2e scripts to apps/portal/package.json as specified in specs/001-civic-directory-discovery/quickstart.md.

**Checkpoint**: pnpm install and the app's empty local dev server can run.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish only the public app shell, visual tokens, and shared public
catalog vocabulary needed by the story slices.

- [X] T004 Create the accessible Hungarian public app shell and declarative homepage route in apps/portal/src/main.tsx and apps/portal/src/App.tsx; use no authentication or API client.
- [X] T005 [P] Map the current public/index.html cream, pale, sage, dark-green, orange-focus, spacing, and rounded-card roles to supported Carbon theming and app tokens in apps/portal/src/styles/theme.scss and apps/portal/src/styles/tokens.css.
- [X] T006 [P] Define Topic as a stable ID with a Hungarian community-oriented label and Location as a stable `locationId` with an unambiguous Hungarian display label and representative center point in apps/portal/src/domain/topic.ts, apps/portal/src/domain/location.ts, apps/portal/src/catalog/topics.ts, and apps/portal/src/catalog/locations.ts; use one flat predefined list with smaller-city and Budapest-district examples and keep IDs out of visible labels.

**Checkpoint**: The app shell renders locally with the retained visual foundation.
No API, admin, auth, database, or shared package is scaffolded.

---

## Phase 3: User Story 1 - Browse organizations and open a profile (Priority: P1)

**Goal**: An anonymous visitor can browse fictional organizations and open a stable,
directly shareable organization profile.

**Independent Test**: Open the homepage without signing in, open a result, refresh its
/o/:slug address in a new session, and try an unknown slug and an organization with
missing optional mission text.

### Tests for User Story 1

- [X] T007 [P] [US1] Write a failing browser journey in apps/portal/tests/browse.spec.ts for anonymous default browsing, organization card context, direct /o/:slug refresh, missing optional mission, and unknown-slug feedback.

### Implementation for User Story 1

- [X] T008 [P] [US1] Define Organization in apps/portal/src/domain/organization.ts with id “Unique and unchanged across edits”, slug “Unique, readable, stable, and URL-safe”, name “Required and non-empty”, summary “Required and non-empty”, and mission “Optional; do not show an empty section”.
- [X] T009 [US1] Add fictional organizations in apps/portal/src/catalog/organizations.ts with activityAreaIds “At least one valid topic ID”, locationId “Required and references a known predefined location”, and contact “At least one valid channel for a published profile”; use public example contacts and no unproven verification claims.
- [X] T010 [US1] Implement one typed, asynchronous public catalog loader and fixture validation in apps/portal/src/catalog/loadCatalog.ts; reject duplicate organization IDs/slugs, invalid topic/location references, and broken contact values rather than displaying them.
- [X] T011 [US1] Render anonymous default organization browsing and cards with name, summary, activity labels, and locality in apps/portal/src/pages/HomePage.tsx and apps/portal/src/components/OrganizationResultCard.tsx.
- [X] T012 [US1] Add the /o/:slug profile route and unknown-route state in apps/portal/src/App.tsx, apps/portal/src/pages/OrganizationPage.tsx, and apps/portal/src/pages/NotFoundPage.tsx; show mission and available contact channels consistently without empty optional headings.
- [X] T013 [US1] Verify the US1 browser journey and direct-profile refresh with apps/portal/tests/browse.spec.ts, then record the result and any unverified behavior in specs/001-civic-directory-discovery/validation.md.

**Checkpoint**: US1 is independently usable. Its default browse-to-profile journey
works locally, even before topic search is added.

---

## Phase 4: User Story 2 - Express an organization search in one sentence (Priority: P1)

**Goal**: The homepage sentence supports organization name/keyword search,
visitor-friendly activity suggestions, and listed-location filtering while keeping criteria visible.

**Independent Test**: Search a known name, choose an activity area and listed location, change only
one criterion, inspect ranking, and compare a no-match result with a retrieval failure.

### Tests for User Story 2

- [X] T014 [P] [US2] Write failing unit cases for case/accent normalization, name/summary/mission/activity matching, exact `locationId`, exact-name-first then Hungarian alphabetical order with stable-ID tie break, and empty/no-match outcomes in apps/portal/src/search/filterCatalog.test.ts.
- [X] T015 [P] [US2] Write a failing browser journey for the sentence controls, topic suggestions, keyboard location-autocomplete selection of a smaller city and a Budapest district, unsupported location text, Near me being unavailable in Milestone A, criteria preservation, result order explanation, empty organization catalog, no matches, and retryable retrieval failure as three distinct result states in apps/portal/tests/search.spec.ts.

### Implementation for User Story 2

- [X] T016 [US2] Implement pure organization filtering and deterministic ordering in apps/portal/src/search/normalize.ts and apps/portal/src/search/filterCatalog.ts; treat blank or All topic as unrestricted and use only public names, summaries, missions, and activity labels.
- [X] T017 [US2] Compose Carbon content-type, topic-search, and geographic-scope controls into one Hungarian sentence in apps/portal/src/components/SearchSentence.tsx; make Organizations the only actionable type until US3, provide selectable topic suggestions, Anywhere, and a keyboard-accessible autocomplete for predefined flat-list locations, keep Near me unavailable until T030, and give each control its own accessible name.
- [X] T018 [US2] Connect sentence criteria, organization filtering, and listed-location autocomplete selection on apps/portal/src/pages/HomePage.tsx so changing one criterion preserves the others, unsupported text is identified before search, and no location permission is needed for Anywhere or a listed location.
- [X] T019 [US2] Implement count, result cards, plain-language ranking disclosure, empty-collection guidance, no-match guidance, and distinct retryable load failure in apps/portal/src/components/SearchResults.tsx and apps/portal/src/catalog/loadCatalog.ts; preserve criteria on retry.
- [X] T020 [US2] Verify unit and browser tests, typecheck, and build using apps/portal/src/search/filterCatalog.test.ts, apps/portal/tests/search.spec.ts, and apps/portal/package.json; record the first runnable organization-discovery demo in specs/001-civic-directory-discovery/validation.md and add a manual @civilportal/portal changeset for that user-visible increment in .changeset/initial-discovery.md.

**Checkpoint**: Milestone A is runnable with no credentials: homepage sentence,
organization search/filtering, and direct profiles. Neither Events nor Near me is actionable.

---

## Phase 5: User Story 3 - Discover events by topic and location (Priority: P2)

**Goal**: Enable the existing sentence's Events choice with pre-populated event results
and direct event profiles, then add Near me with explicit permission and a manual
fallback. No event publishing or management is part of this story.

**Independent Test**: Switch from organizations to events, filter by topic and listed location,
confirm the event's date/place/organizer, open and refresh its /e/:slug profile, test
online-only Anywhere behavior, and test Near me with permission granted and denied.

### Tests for User Story 3

- [X] T021 [P] [US3] Add failing event, organizer-reference, exact `locationId`, online-only, empty event catalog, and approximate 25 km representative-point boundary cases to apps/portal/src/search/filterCatalog.test.ts and apps/portal/src/search/distance.test.ts; use a fixed current date to test that today's and future events appear in homepage results while past events do not.
- [X] T022 [P] [US3] Write a failing browser journey with a fixed test clock for event-only results, location-autocomplete/topic filtering, empty event catalog versus no matches and retrieval failure, direct /e/:slug load and unknown slug, direct past-event access and the organizer's Past events section, preservation or visible reset of criteria on type change, and Near me permission grant/denial with manual fallback in apps/portal/tests/events.spec.ts.

### Implementation for User Story 3

- [X] T023 [US3] Define Event in apps/portal/src/domain/event.ts with id “Unique”, slug “Unique, readable, stable, and URL-safe”, name “Required and non-empty”, description “Optional; do not show an empty section”, topicIds “At least one valid topic ID”, start “Required, unambiguous local display”, locationId “Required for place-bound events”, organizerId “References a known organization”, and contributorIds “Optional references to known organizations”.
- [X] T024 [US3] Add fictional physical, online-only, past, and future events with unique stable slugs across topics and listed locations in apps/portal/src/catalog/events.ts; ensure online distinguishes online-only results, every organizer/contributor references a known organization, and online-only entries without locality appear only under Anywhere.
- [X] T025 [US3] Extend apps/portal/src/catalog/loadCatalog.ts to load and validate event IDs/slugs, topic IDs, dates, location IDs, and organization references without introducing a remote service.
- [X] T026 [US3] Implement the displayed approximate 25 km Near me calculation from transient visitor position and fixture location representative points in apps/portal/src/search/distance.ts; avoid exact-coordinate or address-level precision claims.
- [X] T027 [US3] Extend apps/portal/src/search/filterCatalog.ts to search event names/topics, show only events dated today or later in Hungarian local time in homepage event results using a testable current-date input, apply Near me to organizations and events, enforce selected `locationId` scope, exclude online-only entries without locality from geographic results, and retain deterministic disclosed ordering; keep past events available to profile lookup.
- [X] T028 [US3] Add event result cards with a profile link, name, date, locality or online status, and organizer in apps/portal/src/components/EventResultCard.tsx and apps/portal/src/components/SearchResults.tsx; keep Events unavailable until the result and profile journeys both work.
- [X] T029 [US3] Add the stable /e/:slug event route, direct-load and unknown-slug handling in apps/portal/src/App.tsx and apps/portal/src/pages/EventPage.tsx; show event name, date, topic, locality or online status, organizer link, and optional description/contributors without empty sections. Add a Past events section with dated profile links for events organized by the current organization in apps/portal/src/pages/OrganizationPage.tsx; omit the section when empty.
- [X] T030 [US3] Enable Near me only after the T026-T027 distance and filtering behavior works; request browser location only after explicit selection without repeated prompts on criterion changes, display the approximate 25 km representative-location scope, retain topic/type on denial, and offer listed-location autocomplete or Anywhere fallback in apps/portal/src/components/SearchSentence.tsx and apps/portal/src/pages/HomePage.tsx. Enable Events once results and direct profiles work.
- [X] T031 [US3] Verify apps/portal/src/search/filterCatalog.test.ts, apps/portal/src/search/distance.test.ts, and apps/portal/tests/events.spec.ts, including direct current/past event profile refresh and past-event links from organizer profiles, then record event and location outcomes in specs/001-civic-directory-discovery/validation.md and add a manual @civilportal/portal changeset for event discovery in .changeset/event-discovery.md.

**Checkpoint**: Milestone B completes organization and pre-populated event discovery
with public profiles, without publishing, event management, authentication, or external
search.

---

## Phase 6: User Story 4 - Use discovery with alternative input (Priority: P2)

**Goal**: The same search/profile journeys are usable by keyboard, representative
assistive technologies, and narrow mobile viewports.

**Independent Test**: Complete US1-US3 by keyboard only, inspect labels and result
announcements with two screen-reader/browser setups, and use the sentence at 320 CSS
pixels without horizontal scrolling.

### Tests for User Story 4

- [X] T032 [US4] Write failing browser checks for keyboard focus/order, location-autocomplete suggestion and selection behavior, explicit names and values for each sentence control, announced result/error state, 320 CSS-pixel layout, and automated accessibility findings in apps/portal/tests/accessibility.spec.ts.

### Implementation for User Story 4

- [X] T033 [P] [US4] Refine semantic labels, focus behavior, result-count announcement, no-match versus failure messaging, and accessible event/organization cards and profile headings in apps/portal/src/components/SearchSentence.tsx, apps/portal/src/components/SearchResults.tsx, apps/portal/src/components/OrganizationResultCard.tsx, apps/portal/src/components/EventResultCard.tsx, and apps/portal/src/pages/EventPage.tsx.
- [X] T034 [P] [US4] Refine Carbon token overrides, orange focus visibility, contrast, and sentence wrapping at 320 CSS pixels in apps/portal/src/styles/theme.scss and apps/portal/src/styles/tokens.css without overriding Carbon internals.
- [ ] T035 [US4] Run apps/portal/tests/accessibility.spec.ts and manually complete keyboard and two screen-reader/browser journeys from specs/001-civic-directory-discovery/quickstart.md; record exact setups, outcomes, and remaining WCAG 2.2 AA gaps in specs/001-civic-directory-discovery/validation.md.

**Checkpoint**: Accessibility evidence covers the complete current discovery feature.
Do not claim WCAG conformance solely from Carbon or automated checks.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Confirm feature scope, document the local run, and measure what can
actually be measured before considering deployment.

- [X] T036 [P] Document pnpm install, dev, typecheck, test, build, test:e2e, manual pnpm exec changeset add/version for app versions and changelogs, fictional fixtures, and deferred Supabase/Algolia/API work in apps/portal/README.md; do not add publishing instructions or automation.
- [X] T037 [P] Add a local search timing scenario with at least 100 organizations and 100 events in apps/portal/tests/performance.spec.ts; record the local conditions and timings as early evidence, not as verification of hosted-pilot SC-009, and add no production index or benchmark service.
- [X] T038 Run all commands in specs/001-civic-directory-discovery/quickstart.md via apps/portal/package.json, review actual results against SC-001 through SC-010, and record measured or unverified outcomes in specs/001-civic-directory-discovery/validation.md. For SC-001, both parts of SC-002, and SC-008, record the spec.md visitor protocol, per-measure successful/total counts and elapsed times or mark unverified. Mark SC-009 unverified until normal hosted-pilot access is measured before launch; keep T037 local timings separate.
- [X] T039 Review package.json, apps/portal/package.json, .changeset/config.json, public/index.html, and wrangler.jsonc for unnecessary dependencies, release automation, secrets, scope growth, and unintended changes; record findings in specs/001-civic-directory-discovery/validation.md.

---

## Phase 8: Carbon Component Adoption Correction

**Purpose**: Apply constitution v1.1.0 to the existing frontend without changing the
approved discovery interaction or adding infrastructure.

- [X] T040 Audit apps/portal/src JSX against Carbon component coverage; record which controls already use Carbon and which custom controls, surfaces, tags, status patterns, and grids need replacement in specs/001-civic-directory-discovery/validation.md.
- [X] T041 Replace native retry buttons and applicable form/loading/notification patterns with Carbon React components in apps/portal/src/components/ and apps/portal/src/pages/ while retaining visible labels, alerts, retry behavior, and the sentence search.
- [X] T042 Use Carbon Tile, Tag, Grid, and Column for result cards, topic labels, and responsive result/profile layouts; remove superseded custom CSS in apps/portal/src/styles/app.css while retaining the coming-soon palette and semantic profile content.
- [X] T043 Verify Carbon components are used in source, run typecheck, unit tests, build, Chromium journeys and accessibility checks, inspect desktop and 320 CSS-pixel layouts, document remaining custom composition and unverified manual accessibility work in specs/001-civic-directory-discovery/validation.md, and add a manual app patch changeset in .changeset/carbon-adoption.md.

---

## Dependencies & Execution Order

### Phase Dependencies

Setup T001-T003 -> foundation T004-T006 -> US1 T007-T013 -> US2 T014-T020
-> **runnable organization prototype** -> US3 T021-T031 -> US4 T032-T035
-> polish T036-T039.

Carbon correction T040 -> T041-T042 -> T043 follows the original implementation;
T035 remains an independent manual accessibility gate.

The first demo gate is after US2, not after US1: the homepage sentence search is the
product experience being validated. No backend, shared package, deployment, or real
organization publishing work blocks that gate.

### User Story Dependencies

- **US1 (P1)**: Depends on foundation only; produces default browse and direct profile.
- **US2 (P1)**: Uses US1 fixtures/cards and adds organization search; independently
  testable against a known fictional catalog.
- **US3 (P2)**: Reuses the sentence/results from US2, adds event fixtures/results,
  direct event profiles, and Near me; independently testable without event publishing.
- **US4 (P2)**: Validates and refines the completed journeys from US1-US3; its
  accessibility tests cover all three rather than a disconnected demo screen.

### Within Each User Story

Write the focused test tasks first and observe a failure; then implement public
types/fixtures, pure behavior, UI integration, and the story verification task.
Do not mark a story complete because tests were written; run them and record the result.

### Parallel Opportunities

- In foundation, T005 and T006 touch separate style and data files.
- In US1, T007 and T008 can be drafted in separate files; run the browser test before
  implementing the page behavior.
- In US2, T014 and T015 are independent unit and browser test files.
- In US3, T021 and T022 are independent unit and browser test files.
- In US4, T033 and T034 can proceed after T032 because they touch UI and style files.
- In polish, T036 and T037 touch documentation and performance test files.

## Parallel Examples

- **US1**: T007 browse journey in apps/portal/tests/browse.spec.ts alongside T008
  Organization type in apps/portal/src/domain/organization.ts.
- **US2**: T014 pure-search tests in apps/portal/src/search/filterCatalog.test.ts alongside
  T015 browser sentence tests in apps/portal/tests/search.spec.ts.
- **US3**: T021 event/distance tests in apps/portal/src/search/ alongside T022 event
  journey tests in apps/portal/tests/events.spec.ts.
- **US4**: After T032, T033 semantic control/results work in apps/portal/src/components/
  alongside T034 theme and responsive work in apps/portal/src/styles/.

## Implementation Strategy

### MVP First: Local Organization Prototype

1. Complete Setup and Foundation.
2. Complete US1 for anonymous browse and direct profile access.
3. Complete US2 for the homepage sentence, organization search, and listed-location filter.
4. Stop and validate the local demo against Milestone A in quickstart.md; do not expose
   Events as an active option yet.

### Incremental Delivery

1. Add US3's pre-populated event results, direct profiles, and Near me fallback to
   complete the functional discovery scope without a backend.
2. Complete US4's accessibility validation and refinements.
3. Run polish checks and record which success criteria have evidence. Keep the existing
   root coming-soon page and deployment configuration until a separate rollout decision.

## Notes

- Public event profiles are part of this feature. Event editing and publication remain
  outside it; the direct /e/:slug route must work in a fresh session.
- Fixture records must be fictional or explicitly approved for public use. Do not add
  private verification documents, claims of vetting, user accounts, or editorial flows.
- A later production feature may introduce Supabase, Algolia, and a thin API after the
  required proof of concept; those are not tasks in this local prototype.
- Changesets manages workspace versions and changelogs manually from setup; no task
  may add automatic publishing, release pipelines, or release-only CI.

## Phase 9: Convergence

- [X] T044 CRITICAL: Replace the hand-built skip link in apps/portal/src/App.tsx with Carbon SkipToContent, retaining the Hungarian label and #main target; verify keyboard focus and visible focus treatment in apps/portal/tests/accessibility.spec.ts per Constitution VI (contradicts).
- [X] T045 Make the homepage fill-in-the-blanks sentence grammatically coherent for default, suggested-topic, free-text, content-type, Anywhere, listed-location, and Near me combinations without losing Carbon controls or the approved interaction; verify its reading order and 320 CSS-pixel wrapping in apps/portal/src/components/SearchSentence.tsx and apps/portal/tests/accessibility.spec.ts per FR-002 and US2/AC1 (partial).
- [X] T046 Keep the visible Carbon topic ComboBox value synchronized when “Téma törlése” clears a free-text keyword, so the shown criterion matches the restored results; add a browser regression in apps/portal/tests/search.spec.ts per FR-009 and SC-007 (partial).
- [X] T047 Guard asynchronous geolocation callbacks in apps/portal/src/pages/HomePage.tsx so a denial or failure cannot overwrite a listed location or Anywhere selected after the Near me request began; cover the pending-request switch in apps/portal/tests/events.spec.ts per FR-008 and FR-009 (contradicts).
- [X] T048 Set descriptive route-specific document titles and restore logical keyboard/screen-reader focus after client-side navigation among homepage, organization and event profiles, and not-found routes; add browser checks for route transitions and direct loads in apps/portal/tests/accessibility.spec.ts per FR-014 and US4/AC1–3 (missing).
- [X] T049 Set supported Carbon primary-button theme tokens in apps/portal/src/styles/theme.scss so search and retry actions use the specified dark-green palette rather than the generated blue default; verify hover, focus, and text contrast without overriding Carbon internals per FR-015 (partial).
- [X] T050 Recompute homepage upcoming-event results when the Hungarian local date changes while the page remains open, and add a fixed-clock boundary test so yesterday's event disappears without a reload in apps/portal/src/pages/HomePage.tsx and apps/portal/tests/events.spec.ts per FR-019 (partial).
