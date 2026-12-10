# Tasks: Next.js Vinext Migration

**Input**: Design documents from `/specs/004-nextjs-vinext-migration/`

**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the Next.js/vinext application and preserve the existing workspace

- [X] T001 Create the Next.js App Router shell under `apps/portal/app/` per `specs/004-nextjs-vinext-migration/plan.md`
- [X] T002 Update `apps/portal/package.json` with Next.js, vinext, Vite, build, compatibility, preview, and deploy scripts
- [X] T003 [P] Add the Next.js and vinext configuration in `apps/portal/next.config.ts` and `apps/portal/vite.config.ts`
- [X] T004 [P] Add Worker deployment configuration and bindings metadata in `wrangler.jsonc`
- [X] T005 [P] Establish shared Next.js metadata and page layout in `apps/portal/app/layout.tsx`
- [X] T006 [P] Copy or adapt the existing Carbon theme and tokens into `apps/portal/src/styles/`
- [X] T007 Update `apps/portal/package.json` and Vitest/Playwright configuration for Next.js module resolution
- [X] T008 Run `npx vinext check` in `apps/portal/` and record compatibility findings in `specs/004-nextjs-vinext-migration/research.md`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Create framework-independent and framework-neutral boundaries required by every story

**CRITICAL**: No user story work can begin until this phase is complete

- [X] T009 Move or re-export framework-independent domain models into `apps/portal/src/domain/`
- [X] T010 [P] Move or re-export the organization, event, location, topic, and fixture catalog into `apps/portal/src/catalog/`
- [X] T011 [P] Move or re-export criteria parsing, serialization, filtering, distance, normalization, and Hungarian date helpers into `apps/portal/src/search/` and `apps/portal/src/domain/event.ts`
- [X] T012 Add shared public metadata and `noindex, nofollow` handling in `apps/portal/app/layout.tsx`
- [X] T013 Add shared not-found behavior in `apps/portal/app/not-found.tsx`
- [X] T014 Add a static fixture adapter that excludes unpublished or missing entries and distinguishes empty, no-match, and failure states in `apps/portal/src/catalog/`
- [X] T015 [P] Update unit test discovery in `apps/portal/src/**/*.test.ts` to load through Vitest without Astro/Vite module assumptions
- [X] T016 [P] Update Playwright configuration and base URL in `apps/portal/tests/` for the Next/vinext preview
- [X] T017 Create `docs/adr/0006-nextjs-vinext-migration.md` linked to `docs/adr/0005-astro-public-mvp.md`

**Checkpoint**: Foundation ready. The existing domain behavior, fixture catalog, test runners, metadata, and ADR exist before route work begins.

---

## Phase 3: User Story 1 - Preserve Public Discovery Journeys (Priority: P1) 🎯 MVP

**Goal**: Deliver homepage, search, organization, event, and not-found routes with direct-load and URL parity

**Independent Test**: Open `/`, `/search`, `/o/:slug`, and `/e/:slug` in fresh sessions, submit and refresh search criteria, open known and unknown direct addresses, and compare against `specs/004-nextjs-vinext-migration/contracts/public-routes.md`

### Tests for User Story 1

- [X] T018 [P] [US1] Add route contract tests for `/`, `/search`, `/o/:slug`, `/e/:slug`, and unknown routes in `apps/portal/tests/browse.spec.ts`
- [X] T019 [P] [US1] Add direct-load and refresh browser tests for seeded organization and event profiles in `apps/portal/tests/browse.spec.ts`
- [X] T020 [P] [US1] Add HTTP metadata and no-JavaScript profile-content tests in `apps/portal/tests/browse.spec.ts`

### Implementation for User Story 1

- [X] T021 [P] [US1] Implement the homepage route and public hub shell in `apps/portal/app/page.tsx`
- [X] T022 [P] [US1] Implement organization profile routing and initial HTML in `apps/portal/app/o/[slug]/page.tsx`
- [X] T023 [P] [US1] Implement event profile routing and initial HTML in `apps/portal/app/e/[slug]/page.tsx`
- [X] T024 [US1] Implement `/search` route rendering and shareable query parsing in `apps/portal/app/search/page.tsx`
- [X] T025 [US1] Add public route `generateStaticParams` or equivalent pre-render data in `apps/portal/app/o/[slug]/page.tsx` and `apps/portal/app/e/[slug]/page.tsx`
- [X] T026 [US1] Preserve `/o/:slug` and `/e/:slug` link contracts in `apps/portal/src/components/`
- [X] T027 [US1] Add useful unknown-slug and unknown-route recovery links in `apps/portal/app/not-found.tsx`
- [X] T028 [US1] Add initial route metadata for titles, descriptions, Open Graph fields, and fixture `noindex, nofollow` in `apps/portal/app/`

**Checkpoint**: User Story 1 routes are directly reachable, return useful 404 behavior, expose primary initial HTML, and preserve existing public URLs.

---

## Phase 4: User Story 2 - Preserve Civic Hub and Profile Content (Priority: P1)

**Goal**: Preserve curated homepage content and organization/event profile facts

**Independent Test**: Load the homepage and representative organization profiles with populated and empty fixture states; verify section order, attributed examples, event grouping, and missing optional details

### Tests for User Story 2

- [X] T029 [P] [US2] Update hub section-order and browse-link tests in `apps/portal/tests/hub.spec.ts`
- [X] T030 [P] [US2] Update organization event grouping tests in `apps/portal/src/catalog/organizationEvents.test.ts`
- [X] T031 [P] [US2] Update featured selection empty-state tests in `apps/portal/src/catalog/homeContent.test.ts`

### Implementation for User Story 2

- [X] T032 [P] [US2] Implement featured organization cards and truthful empty states in `apps/portal/app/page.tsx`
- [X] T033 [P] [US2] Implement featured upcoming event cards and truthful empty states in `apps/portal/app/page.tsx`
- [X] T034 [P] [US2] Implement attributed news/grant examples without outbound links in `apps/portal/app/page.tsx`
- [X] T035 [P] [US2] Implement complete organization and event browse links in `apps/portal/app/page.tsx`
- [X] T036 [US2] Render organization fields only when valid: name and summary required, mission optional, and location ID resolved to a visitor-facing label in `apps/portal/app/o/[slug]/page.tsx`
- [X] T037 [US2] Render event fields: name and ISO `start` required, description optional, location or online status, organizer, co-host, and contributor roles in `apps/portal/app/e/[slug]/page.tsx`
- [X] T038 [US2] Group a host/co-host event exactly once into Hungarian upcoming or past sections in `apps/portal/app/o/[slug]/page.tsx`
- [X] T039 [US2] Preserve fictional-example labels and omit missing optional sections in `apps/portal/app/page.tsx`, `apps/portal/app/o/[slug]/page.tsx`, and `apps/portal/app/e/[slug]/page.tsx`

**Checkpoint**: The civic hub and profiles preserve established content, grouping, labels, and empty states independently of search.

---

## Phase 5: User Story 3 - Preserve Search Behavior and Privacy (Priority: P1)

**Goal**: Preserve organization/event search, URL state, live refinement, location privacy, and failure states

**Independent Test**: Direct-load and refresh query URLs, switch and refine criteria, use Back/Forward, deny geolocation, and verify loading/no-match/empty/failure behavior

### Tests for User Story 3

- [X] T040 [P] [US3] Add URL criteria and invalid-criteria contract tests in `apps/portal/src/search/criteria.test.ts`
- [X] T041 [P] [US3] Update live search, history, place, and no-match browser tests in `apps/portal/tests/search.spec.ts`
- [X] T042 [P] [US3] Update nearby permission and coordinate-privacy browser tests in `apps/portal/tests/search.spec.ts`
- [X] T043 [P] [US3] Update loading, empty-catalog, and retrieval-failure tests in `apps/portal/tests/search.spec.ts`

### Implementation for User Story 3

- [X] T044 [P] [US3] Adapt the sentence search client component to Next.js in `apps/portal/src/components/SearchSentence.tsx`
- [X] T045 [P] [US3] Adapt the homepage search handoff component in `apps/portal/src/components/HomeSearch.tsx`
- [X] T046 [P] [US3] Adapt live result rendering and state distinctions in `apps/portal/src/components/SearchResults.tsx`
- [X] T047 [P] [US3] Adapt query synchronization and in-place URL updates in `apps/portal/src/components/SearchExperience.tsx`
- [X] T048 [US3] Preserve defaults of organizations, empty topic, and anywhere in `apps/portal/src/search/criteria.ts`
- [X] T049 [US3] Correct invalid `type` or `place` values to allowed defaults and expose an informational correction state in `apps/portal/src/search/criteria.ts`
- [X] T050 [US3] Preserve applicable criteria during organization/event switching in `apps/portal/src/components/SearchExperience.tsx`
- [X] T051 [US3] Request geolocation only after an explicit `place=near` choice and keep precise coordinates in transient state only in `apps/portal/src/hooks/useNearPosition.ts`
- [X] T052 [US3] Compute nearby organization/event matches at approximately 25 km from representative location points in `apps/portal/src/search/filterCatalog.ts`
- [X] T053 [US3] Preserve event filtering by Hungarian local date and exclude past events from default upcoming results in `apps/portal/src/search/filterCatalog.ts`
- [X] T054 [US3] Implement separate loading, no-match, empty-catalog, invalid-query, and retrieval-failure UI in `apps/portal/src/components/SearchResults.tsx`

**Checkpoint**: Search and geolocation behavior are complete and privacy-safe independently of profile rendering.

---

## Phase 6: User Story 4 - Preserve Accessible Hungarian-first Use (Priority: P1)

**Goal**: Preserve semantic, keyboard, screen-reader, responsive, and initial-render behavior

**Independent Test**: Complete hub, search, organization, and event journeys by keyboard and representative assistive technology at 320px and desktop widths

### Tests for User Story 4

- [X] T055 [P] [US4] Update landmark, focus, label, and live-update accessibility tests in `apps/portal/tests/accessibility.spec.ts`
- [X] T056 [P] [US4] Update 320px responsive and overflow tests in `apps/portal/tests/accessibility.spec.ts`
- [X] T057 [P] [US4] Add no-JavaScript initial-content and navigation tests in `apps/portal/tests/browse.spec.ts`

### Implementation for User Story 4

- [X] T058 [P] [US4] Adapt shared skip link, header, brand, main landmark, and footer to `apps/portal/app/layout.tsx`
- [X] T059 [P] [US4] Preserve visible focus, semantic control labels, readable contrast, and Carbon component behavior in `apps/portal/src/styles/`
- [X] T060 [P] [US4] Preserve logical keyboard and focus behavior in `apps/portal/src/components/SearchSentence.tsx`
- [X] T061 [P] [US4] Make loading, correction, no-result, error, and nearby permission updates perceivable without unsolicited focus moves in `apps/portal/src/components/SearchExperience.tsx`
- [X] T062 [US4] Ensure narrow layouts retain reading and control order without horizontal scrolling in `apps/portal/src/styles/app.css`
- [X] T063 [US4] Add any required custom component justification to `specs/004-nextjs-vinext-migration/plan.md` and use only documented product-specific compositions

**Checkpoint**: Public journeys preserve established accessibility and narrow-screen behavior.

---

## Phase 7: Polish and Cross-Cutting Concerns

**Purpose**: Complete Worker proof, remove obsolete framework code, and run final parity validation

- [X] T064 [P] Remove unused Astro routes and integration dependencies after Next route parity passes in `apps/portal/`
- [X] T065 [P] Remove obsolete Astro shell, layout, React integration, and Vite-only dependencies after Next parity passes in `apps/portal/package.json`
- [X] T066 [P] Update workspace scripts and documentation for Next/vinext development, build, preview, test, and deployment in `package.json` and `README.md`
- [X] T067 Run the full Vitest suite in `apps/portal/src/`
- [X] T068 Run the full Playwright suite in `apps/portal/tests/`
- [ ] T069 Run Next/vinext production build and Worker-compatible preview in `apps/portal/`
- [X] T070 Run `npx vinext check` and address unresolved compatibility findings in `apps/portal/`
- [ ] T071 Run Worker deploy validation with `npx @vinext/cloudflare deploy --dry-run`
- [X] T072 Verify HTTP 200, 404, metadata, direct-load, no-JavaScript, and fixture browse behavior against `specs/004-nextjs-vinext-migration/contracts/public-routes.md`
- [X] T073 Verify no precise geolocation appears in URL or browser storage and no live/public search service is introduced
- [X] T074 Run quickstart validation and record executed checks in `specs/004-nextjs-vinext-migration/quickstart.md`
- [X] T075 Review final diff for unintended scope growth, Node-only runtime dependencies, and removed behavior

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; can start immediately.
- **Foundational (Phase 2)**: Depends on Setup completion; blocks all user stories.
- **User Stories (Phases 3-6)**: Depend on Foundational completion. All P1 stories may proceed in parallel after foundation work, or sequentially in numbered order.
- **Polish (Phase 7)**: Depends on all desired user stories completing.

### User Story Dependencies

- **US1 (P1)**: Starts after Foundation; no dependency on US2-US4.
- **US2 (P2)**: Starts after Foundation; reuses US1 route shells but remains independently testable.
- **US3 (P3)**: Starts after Foundation; reuses shared components and catalog contracts but remains independently testable.
- **US4 (P1)**: Starts after Foundation; validates all migrated UI and is integration-focused.

### Within Each User Story

- Tests first, ensure they fail before implementation.
- Models/catalog dependencies before route or component integration.
- Route shells before client refinements.
- Core implementation before final integration and cleanup.
- Complete the story checkpoint before moving to later priority work.

---

## Parallel Execution Examples

### User Story 1

```text
T018-T020: route, direct-load, and metadata tests
T021-T023: homepage and profile routes
T025-T028: pre-rendering, links, recovery, and metadata
```

### User Story 2

```text
T029-T031: hub, grouping, and empty-state tests
T032-T035: homepage featured sections and browse links
T036-T037: organization and event profile rendering
```

### User Story 3

```text
T040-T043: criteria, browser, privacy, and state tests
T044-T047: client search components
T048-T054: search rules and state handling
```

### User Story 4

```text
T055-T057: accessibility, 320px, and no-JavaScript tests
T058-T060: layout and control behavior
T061-T063: live updates, narrow layout, and custom UI review
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational.
3. Complete Phase 3: US1 public route parity.
4. STOP and validate US1 independently.
5. Demonstrate a directly reachable Next/vinext homepage and profiles before moving to the remaining stories.

### Incremental Delivery

1. Complete Setup and Foundational.
2. Add US1 route parity.
3. Add US2 hub/profile content.
4. Add US3 search/privacy behavior.
5. Add US4 accessibility/responsive behavior.
6. Complete Worker proof and remove obsolete Astro code.

---

## Notes

- `[P]` means different files or independent work with no dependency on incomplete tasks.
- `[US1]` through `[US4]` map tasks to user stories.
- Format validated: every task starts with `- [ ]`, contains a sequential ID, and story tasks include `[USn]`.
- Keep fixture changes and public metadata out of live publication workflows for this MVP.
