# Tasks: Civic Hub Homepage

**Input**: `specs/002-civic-hub-homepage/plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/public-ui.md`, and `quickstart.md`

**Tests**: The specification defines independent tests and measurable acceptance scenarios; the constitution requires tests for changed user journeys. Test tasks below target those risks and should be written to fail before their implementation tasks.

**Organization**: User stories retain their spec labels. US2 precedes US1 because search is the primary feature and moving results provides a coherent base for the hub. Both are P1; the recommended MVP includes both.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can proceed in parallel after its stated prerequisites because it uses different files.
- **[Story]**: Maps to the user story in `spec.md`.
- Paths are relative to the repository root.

## Phase 1: Setup

**Purpose**: Confirm the existing prototype baseline and record the architectural choices being adopted; do not initialize another app or add packages.

- [X] T001 Record the current Git branch, Node/pnpm versions, and outcomes of `pnpm --filter @civilportal/portal typecheck`, `test`, `build`, and `test:e2e` in `specs/002-civic-hub-homepage/validation.md`, clearly separating any pre-existing failure from feature work.
- [X] T002 Before implementing the adopted architecture, write brief, dated records in `docs/adr/0001-public-portal-prototype.md`, `docs/adr/0002-search-route-state.md`, `docs/adr/0003-featured-public-catalog.md`, and `docs/adr/0004-event-cohost-model.md` for the choices in `specs/002-civic-hub-homepage/research.md`: retain the current React prototype for this slice without settling Astro permanently; use `/search` URL criteria with transient nearby position; resolve featured IDs against the public catalog; and model co-hosts separately from contributors. Each ADR MUST state context, decision, main reason or tradeoff, date, and status, stay to a few paragraphs or bullets, and link a superseded ADR if this change pivots one.

---

## Phase 2: Foundational

**Purpose**: Share the existing Hungarian day rollover behavior across search, hub, and organization profiles.

- [X] T003 Extract the midnight refresh behavior already in `apps/portal/src/pages/HomePage.tsx` into `apps/portal/src/hooks/useHungarianDay.ts`, using `hungarianDateKey` and `millisecondsUntilNextHungarianDay` from `apps/portal/src/domain/event.ts`; keep the hook free of new dependencies and make it usable by the later route and profile tasks.

**Checkpoint**: The current app still works; the date hook is ready for the P1 and P2 views.

---

## Phase 3: User Story 2 - Search and refine on a dedicated page (Priority: P1)

**Goal**: Keep the same search card on home and `/search`, move all results to `/search`, and make its criteria live, restorable, and private where necessary.

**Independent Test**: Submit a topic/place search from home by button and Enter, change criteria on `/search`, open and refresh a direct query address, and exercise nearby permission grant/denial.

### Tests for User Story 2

- [X] T004 [P] [US2] Add failing parse/serialize cases in `apps/portal/src/search/criteria.test.ts` for `type` limited to `organizations` or `events`, trimmed topic, `place` limited to Anywhere/known location ID/`near`, omitted defaults, encoded free text, invalid-value correction, and absence of coordinates from the URL.
- [X] T005 [P] [US2] Update `apps/portal/tests/search.spec.ts` and `apps/portal/tests/browse.spec.ts` to fail until home has no live result list, valid button/Enter submission opens `/search`, the same card shows submitted values, results refine live, Back/Forward and refresh synchronize controls, invalid URL criteria show correction, empty/error/retry states retain criteria, and anonymous organization browsing works through `/search` independently of which organizations are featured.
- [X] T006 [P] [US2] Update `apps/portal/tests/events.spec.ts` to fail until event searches work through `/search`, nearby position never enters the URL, a direct or refreshed `place=near` shows a separately operable “A helyzetem használata” action without automatic permission or results, reactivation works while Near me is already selected, denial preserves type/topic, and the current Hungarian-day event boundary still updates while the page stays open.

### Implementation for User Story 2

- [X] T007 [US2] Define `SearchCriteria` and pure URL parse/serialize helpers in `apps/portal/src/search/criteria.ts`: `type` is `organizations` or `events`; `topic` is visitor-facing free text trimmed for navigation; `place` is `anywhere`, a known location ID, or `near`; defaults are organizations, empty topic, and Anywhere; unknown type/place values get safe defaults and a correction indicator; omit defaults and never encode precise position.
- [X] T008 [US2] Make `apps/portal/src/components/SearchSentence.tsx` accept and display current topic and place values from its parent on both routes, including direct URL hydration, Back/Forward, reset, and changed content type; retain Carbon controls, distinct accessible names, invalid typed-place feedback, and button/Enter submission.
- [X] T009 [US2] Create `apps/portal/src/pages/SearchPage.tsx` by moving catalog loading, `filterOrganizations`/`filterEvents`, nearby permission handling, and result rendering out of `HomePage.tsx`; derive results from validated URL criteria, use transient navigation state only for a granted position, disregard any restored navigation state position after refresh, and show an unresolved-near state with a separate “A helyzetem használata” action plus manual place/Anywhere fallback, without results or automatic permission on direct load/refresh.
- [X] T010 [US2] Register `/search` in `apps/portal/src/App.tsx`, set a route-specific title, and retain appropriate main/heading focus on home-to-search navigation while query-only live edits leave focus in the active control.
- [X] T011 [US2] Change `apps/portal/src/pages/HomePage.tsx` to keep draft search criteria without rendering `SearchResults`; submit valid criteria to `/search` with a history entry, carry granted nearby position only transiently, and preserve the existing permission-denial/manual-place fallback.
- [X] T012 [US2] Update `apps/portal/src/components/SearchResults.tsx` and `apps/portal/src/pages/SearchPage.tsx` so live result count/loading/empty/error changes are perceivable, a retry preserves visible criteria, a no-match action clears both visible and applied topic, and results-page submit focuses the results heading without another navigation.
- [X] T013 [US2] Point the “Vissza a kereséshez” links in `apps/portal/src/pages/OrganizationPage.tsx` and `apps/portal/src/pages/EventPage.tsx` to `/search` while preserving normal browser Back behavior for a visitor returning to their prior query.

**Checkpoint**: `/` has search but no results; `/search` supports defaults, live refinement, direct/refresh URLs, and private nearby behavior. US2 can be demonstrated before adding hub editorial sections.

---

## Phase 4: User Story 1 - Explore the civic hub (Priority: P1)

**Goal**: Add truthful, curated organization, upcoming event, and manual news/grant sections below the homepage search card.

**Independent Test**: Open the homepage with populated, empty, and failed catalog states; follow one card from each populated section; verify old or missing events do not appear as upcoming.

### Tests for User Story 1

- [X] T014 [P] [US1] Add failing selection tests in `apps/portal/src/catalog/homeContent.test.ts` for missing/repeated featured IDs, a maximum of three per section, removal of a previously selected entity from the public catalog, featured events dated today or later in Hungarian time and sorted soonest first, and a midnight rollover that removes yesterday's event; do not claim this proves server-side unpublication.
- [X] T015 [P] [US1] Add failing browser cases in `apps/portal/tests/hub.spec.ts` for header/hero/search/featured organizations/upcoming events/news order, no homepage result list, organization/event profile links, attributed news/grant text with no outbound link, fictional-example labeling, zero eligible events or news, empty public catalog, and catalog failure with retry.

### Implementation for User Story 1

- [X] T016 [US1] Add typed manual selections and example news/grant records in `apps/portal/src/catalog/homeContent.ts`: featured lists are ordered ID references; each news item has a “Unique stable editorial identifier” (`id`), `kind` of `news` or `grant`, “Required, non-empty public headline” (`title`), “Required, non-empty publisher/issuing source name” (`source`), “Valid publication date” (`publishedAt`), and “Required, concise editorial explanation” (`summary`); do not add a destination URL, mark invented items visibly as examples, and make no unsupported open-deadline or award claim.
- [X] T017 [US1] Create `apps/portal/src/catalog/selectHomeContent.ts` to validate manual news items, resolve featured IDs only against the loaded public `Catalog`, ignore missing/repeated IDs, cap organizations/events/news at three, filter past events by Hungarian local day, and sort eligible featured events by soonest start without altering search relevance.
- [X] T018 [US1] Render the three sections below search in `apps/portal/src/pages/HomePage.tsx` using existing organization/event card compositions plus Carbon Grid/Column/Tile for news and states; show news/grant title, source name, publication date, and summary as non-link text, and distinct loading/error/empty content without presenting fictional records as real opportunities.
- [X] T019 [US1] Add only the needed responsive section and card composition rules in `apps/portal/src/styles/app.css`, taking colors, spacing, radii, and focus treatment from `apps/portal/src/styles/tokens.css` and Carbon theme rather than introducing a new card system.

**Checkpoint**: US1 and US2 together form the suggested MVP: a useful hub with a working, separate search journey.

---

## Phase 5: User Story 3 - See an organization's events (Priority: P2)

**Goal**: List hosted and genuinely co-hosted events on organization profiles, grouped by upcoming/past time, without treating contributors as co-hosts.

**Independent Test**: Visit host, co-host, contributor-only, both-role, and no-event organizations; inspect grouping, role text, sorting, and event links, including a Hungarian midnight transition.

### Tests for User Story 3

- [X] T020 [P] [US3] Add failing event-reference and grouping cases in `apps/portal/src/catalog/loadCatalog.test.ts` and `apps/portal/src/catalog/organizationEvents.test.ts` for known/unique co-host IDs excluding the organizer, contributor-only exclusion, host precedence on duplicate roles, upcoming ascending/past descending ordering, and Hungarian local-day rollover.
- [X] T021 [P] [US3] Update `apps/portal/tests/events.spec.ts` with a failing browser journey for host and co-host profile sections, explicit role labels, one event per profile, empty-group handling, direct event-profile links, and distinct co-host versus contributor wording on the event page.

### Implementation for User Story 3

- [X] T022 [US3] Add optional `coHostIds` to `apps/portal/src/domain/event.ts` and validate in `apps/portal/src/catalog/loadCatalog.ts` that all referenced IDs identify public organizations, “co-host IDs must be unique and should exclude the organizer ID,” while retaining optional `contributorIds` with its broader meaning and existing physical-event location rule.
- [X] T023 [US3] Update fictional fixtures in `apps/portal/src/catalog/events.ts` with at least one explicit future co-host event and one past co-host event for coverage; do not infer co-hosting from existing `contributorIds`, and retain clear fictional-example labeling through the portal UI.
- [X] T024 [US3] Create `apps/portal/src/catalog/organizationEvents.ts` to select only public events where `organizerId` matches or `coHostIds` contains the organization, deduplicate by event ID, give organizer role precedence defensively, group by `hungarianDateKey`, sort upcoming ascending and past descending, and omit empty groups.
- [X] T025 [US3] Replace the past-organizer-only listing in `apps/portal/src/pages/OrganizationPage.tsx` with upcoming and past hosted/co-hosted event sections showing date, link, and explicit role; use the shared Hungarian-day hook so an open profile updates at midnight.
- [X] T026 [US3] Show co-hosts separately from existing contributors in `apps/portal/src/pages/EventPage.tsx`, with links to their public organization profiles and no empty headings.

**Checkpoint**: Host and co-host profiles show the correct event history and upcoming activity, while contributors retain their distinct role.

---

## Phase 6: User Story 4 - Use the hub accessibly (Priority: P2)

**Goal**: Apply the same logo and coherent visual system across public routes and verify keyboard, assistive-technology, and small-screen journeys.

**Independent Test**: Complete search, featured-content, and profile-event journeys by keyboard at desktop and 320 CSS pixels and with two representative assistive-technology setups.

### Tests for User Story 4

- [X] T027 [US4] Extend `apps/portal/tests/accessibility.spec.ts` with failing checks for the shared brand link/name, route title/main focus after home-to-search navigation, no focus jump during live query edits, perceivable results/status, semantic section headings and link names, visible keyboard focus, axe checks, and no horizontal scrolling at 320 CSS pixels.

### Implementation for User Story 4

- [X] T028 [US4] Create `apps/portal/src/components/BrandMark.tsx` from the exact inline SVG path in `public/index.html`, making the mark decorative inside a separately named home link; document this product-specific SVG as the Carbon-first exception in `specs/002-civic-hub-homepage/validation.md`.
- [X] T029 [US4] Replace the `✳` placeholder in the shared header of `apps/portal/src/App.tsx` with `BrandMark`, ensuring the same logo and accessible home destination appear on home, search, organization, event, and not-found routes.
- [X] T030 [US4] Refine `apps/portal/src/styles/app.css`, `apps/portal/src/styles/tokens.css`, and `apps/portal/src/styles/theme.scss` for coherent responsive layout, readable contrast, and visible focus, using Carbon components and semantic tokens before literal styling values and without overriding Carbon internals.
- [ ] T031 [US4] Review and fix semantic heading order, control labels, status announcements, and meaningful link text across `apps/portal/src/pages/HomePage.tsx`, `SearchPage.tsx`, `OrganizationPage.tsx`, `EventPage.tsx`, and `apps/portal/src/components/SearchSentence.tsx`; complete the critical journeys by keyboard and with two representative assistive-technology setups before release, record outcomes in `specs/002-civic-hub-homepage/validation.md`, and keep release blocked if that manual verification cannot be completed.

**Checkpoint**: The four user stories are functional together. Release requires completed keyboard and representative assistive-technology verification, not merely a note that it remains unverified.

---

## Phase 7: Polish and cross-cutting verification

- [X] T032 [P] Update `apps/portal/README.md` with the new `/search` journey, manual featured/news content locations, fictional-content boundary, and commands from `specs/002-civic-hub-homepage/quickstart.md` without claiming RSS or a CMS exists.
- [X] T033 Run `pnpm --filter @civilportal/portal typecheck`, `test`, `build`, and `test:e2e`; record exact outcomes, require the T031 keyboard/assistive-technology gate before release, and mark SC-001/SC-002/SC-008 unverified until audience or hosted-pilot evidence exists in `specs/002-civic-hub-homepage/validation.md`.
- [X] T034 Add a manual patch changeset for `@civilportal/portal` in `.changeset/civic-hub-homepage.md`, describing the hub, dedicated search route, organization event listings, and brand update without implying production publication.
- [X] T035 Review the final UI diff for Carbon-first composition, token use, contrast, keyboard semantics, no stale public visibility, no precise coordinates in URLs, no invented grant claims, unnecessary dependencies, and accidental scope growth; verify every architectural decision or pivot adopted during implementation has a brief dated record in `docs/adr/` and links any superseded record, record exceptions in `specs/002-civic-hub-homepage/validation.md`, and run `git diff --check`.

---

## Dependencies and execution order

### Phase dependencies

1. Phase 1 (T001–T002) establishes the baseline and records adopted architectural choices before implementation; any later pivot also needs a new ADR as part of its change.
2. Phase 2 (T003) supplies a shared date clock. All story phases depend on it.
3. Phase 3 (US2) moves search and must complete before the final homepage assembly in Phase 4 (US1). US1 data and selection work can begin after Phase 2; only its `HomePage.tsx` integration needs the US2 route.
4. Phase 5 (US3) depends on Phase 2 and the existing public catalog, not on hub editorial data. It may proceed alongside US1 after the shared date hook is ready.
5. Phase 6 (US4) depends on the routes and sections from US1–US3 for final end-to-end validation. Its logo component can be prepared earlier.
6. Phase 7 depends on the selected stories being implemented and verified.

### User-story dependency graph

```text
Setup T001–T002 → Foundation T003 → US2 search → US1 hub ───────────┐
                            └─────→ US3 organization events ───────┤
                                                                     ↓
                                             US4 integrated accessibility → Polish
```

### Parallel opportunities

- **US2**: T004, T005, and T006 touch separate test files and can be drafted in parallel after T003. T007–T012 then follow their listed dependencies; T013 can be done after the route exists.
- **US1**: T014 and T015 touch separate test files. After their failing cases are in place, T016 and the UI preparation for T018 can proceed independently until the selection helper T017 is needed for integration.
- **US3**: T020 and T021 touch unit versus browser test files; coordinate `events.spec.ts` with any unfinished US2 edit. T024 grouping work can follow T022 independently of the event-page rendering T026 once the model exists.
- **US4**: T028 is isolated from the route and content work; T027 browser checks can be drafted after all route/section behavior is visible. T029 and T030 should follow the logo and layout decisions respectively.

## Implementation strategy

### Coherent MVP

Complete Setup, Foundation, US2, then US1. Stop and validate the homepage hub and dedicated search page together as an internal MVP demonstration. US1 alone would leave the search transition incomplete. Release of the requested feature remains gated on US3, US4, and T031's manual accessibility verification.

### Incremental delivery

1. Validate the existing prototype, record the adopted architecture in brief ADRs, and extract the shared Hungarian-day clock.
2. Move search to `/search`, preserve criteria and nearby privacy, and verify its browser journey.
3. Add curated hub sections and verify real links, empty states, and date boundaries.
4. Add explicit co-host event relationships and organization profile groups.
5. Apply the shared logo and accessibility/visual refinements, then run the full checks and review the diff.

## Notes

- No Astro migration, outbound news/grant link, RSS ingestion, CMS, backend, or new production dependency is part of this task list. A platform change or external news destination would require a revised plan and tasks.
- `specs/002-civic-hub-homepage/research.md` explains planning choices but does not replace the required `docs/adr/` records for adopted architecture or later pivots.
- The public catalog currently contains fictional fixtures only. When a production API replaces it, publication filtering must happen upstream; client-side filtering is not an authorization boundary.
- Tests in story phases are risk-focused. Run them after writing and before implementation to confirm they fail for the intended behavior, then rerun after the change.
