# Tasks: Astro Public MVP Migration

**Input**: Design documents in `specs/003-astro-public-mvp/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [public UI contract](contracts/public-ui.md), [quickstart.md](quickstart.md), and `.specify/memory/constitution.md`

**Tests**: Required by FR-009 and SC-001–SC-008. Adapt existing meaningful Vitest and Playwright checks before replacing the routes they cover. Record manual access results separately. The fixture-backed migration stays noindex; production SEO and publication gates belong to later slices.

**Organization**: Phases follow the three P1 user stories. Paths are repository-relative. `[P]` means the listed task can proceed beside other ready tasks touching different files.

## Phase 1: Setup

**Purpose**: Establish a reproducible baseline and add Astro without deleting the working React prototype.

- [X] T001 Run the existing portal typecheck, Vitest, build, and Playwright commands from `apps/portal/package.json`; record versions, outcomes, current direct routes, and known manual gaps in `specs/003-astro-public-mvp/validation.md`.
- [X] T002 Add compatible `astro`, `@astrojs/react`, and development-only `@astrojs/check` to `apps/portal/package.json` and `pnpm-lock.yaml`; add temporary `dev:astro` and `build:astro` scripts while retaining the legacy scripts until route parity, and verify Astro's Node and TypeScript compatibility without weakening types.
- [X] T003 Configure static output, React integration, and strict Astro/React TypeScript checking in `apps/portal/astro.config.mjs` and `apps/portal/tsconfig.json`; keep `pnpm-workspace.yaml` and `.changeset/config.json` intact.
- [X] T004 [P] Write a dated **provisional mock-migration** ADR in `docs/adr/0005-astro-public-mvp.md`, linking `docs/adr/0001-public-portal-prototype.md` and recording the accepted SEO note's later Worker/Supabase SSR, public site origin, runtime sitemap, and deployment proof-of-concept gates before any final architecture status.

**Checkpoint**: Astro commands start alongside the unchanged legacy app, and the architecture decision is recorded.

---

## Phase 2: Foundational

**Purpose**: Provide one validated mock snapshot, Astro layout, and production-preview test runner before story routes are migrated.

- [X] T005 Add deterministic build-seed and invalid-catalog tests in `apps/portal/src/catalog/loadCatalog.test.ts` and `apps/portal/src/catalog/homeContent.test.ts`; assert Astro generation and browser fixture imports derive identical event dates, and invalid references fail before partial static routes are emitted.
- [X] T006 Preserve `validateCatalog` in `apps/portal/src/catalog/loadCatalog.ts` and use one frozen ISO fixture reference date from `apps/portal/astro.config.mjs` in both Astro generation and `apps/portal/src/catalog/events.ts` client imports; retain the data-model constraints verbatim: Organization “Unique ID/slug; nonempty text, activity areas, valid location, at least one valid contact”; Event “Unique ID/slug; valid name/date/topic; physical events need a location; organization references must resolve; co-host IDs cannot repeat or equal organizer”; Topic “Search and entity topic IDs resolve to known entries”; Location “Public query uses ID only; point is approximate and used for near-distance calculation.”
- [X] T007 Build `apps/portal/src/layouts/BaseLayout.astro` with semantic header/main/footer, skip link, named home link, `lang="hu"`, unique title/description and appropriate Open Graph props, noindex for mock pages, fictional-example notice, and imports of `apps/portal/src/styles/theme.scss`, `tokens.css`, and `app.css`; omit absolute canonical tags until the public origin is confirmed and verify a Carbon component renders without hydration.
- [X] T008 Update `apps/portal/playwright.config.ts` to build with `build:astro` and start `astro preview` on `127.0.0.1:4173` for migration browser checks; keep any temporary legacy command explicit rather than relying on SPA fallback behavior.

**Checkpoint**: The catalog has a stable, validated build view; Astro produces a styled semantic shell; production preview can be tested.

---

## Phase 3: User Story 1 — Browse the public hub and profiles (P1, first reviewable slice)

**Goal**: Astro serves the hub, stable organization/event profiles, and useful not-found pages with the existing public content and date behavior.

**Independent Test**: Open `/`, `/o/:slug`, `/e/:slug`, and an unknown path directly in Astro preview; check raw HTML, metadata, noindex, HTTP 404, every profile's HTML browse link, keyboard navigation, and Hungarian midnight behavior.

### Tests for User Story 1

- [X] T009 [P] [US1] Update `apps/portal/tests/hub.spec.ts` to check Astro homepage order, featured links, fictional attribution, empty curated sections, every fixture profile's `/o/` or `/e/` HTML browse link, noindex, and no homepage results; replace Vite module interception with deterministic catalog tests and treat invalid static catalog as a build failure.
- [X] T010 [P] [US1] Update `apps/portal/tests/browse.spec.ts` and `apps/portal/tests/events.spec.ts` for raw-HTML and JavaScript-disabled `/o/` and `/e/` profiles, unique metadata, host/co-host deduplication, past-event reachability, HTTP 404 for unknown slugs, and a controlled Hungarian-midnight transition on Astro preview.

### Implementation for User Story 1

- [X] T011 [US1] Replace React Router `Link` usage with ordinary accessible anchors in `apps/portal/src/components/OrganizationResultCard.tsx` and `apps/portal/src/components/EventResultCard.tsx`, preserving Carbon card composition and linking new cards to `/o/` and `/e/` addresses.
- [X] T012 [US1] Implement a small date-aware event section in `apps/portal/src/components/EventTimeSections.astro` using `apps/portal/src/domain/event.ts` for the `Europe/Budapest` day boundary; update featured/upcoming/past classification at midnight without hydrating the page layout, and keep past event links available.
- [X] T013 [US1] Create `apps/portal/src/pages/index.astro` from the existing hub and `apps/portal/src/components/PublicCatalogLinks.astro` as a compact HTML browse section linking every fixture profile; create a minimal honest `apps/portal/src/pages/search.astro` entry route so the hub link works before US2; retain verbatim constraints: News/grant item “Complete attributed text and valid calendar date; examples are fictional and have no outbound link”; Featured selection “Resolve against the validated public catalog, drop missing IDs and past featured events, cap at three.”
- [X] T014 [P] [US1] Create `apps/portal/src/pages/o/[slug].astro` from validated organizations; render initial-HTML name/summary/mission/activity/location/contact and once-only hosted/co-hosted event groups, pass unique Hungarian title/description/OG values to `BaseLayout.astro`, and keep the mock page noindex.
- [X] T015 [P] [US1] Create `apps/portal/src/pages/e/[slug].astro` from validated events; render initial-HTML event details, past-event access, and organizer/co-host/contributor distinctions, pass matching Hungarian title/description/OG values to `BaseLayout.astro`, and keep the mock page noindex without Event structured data.
- [X] T016 [P] [US1] Create `apps/portal/src/pages/404.astro` with a clear Hungarian not-found message and recovery link; assert unknown `/o/` and `/e/` slugs and paths return HTTP 404 rather than an empty successful response in local preview.
- [X] T017 [US1] Run Story 1 route, raw HTTP, JavaScript-disabled browse/profile, metadata/noindex, HTTP-status, and midnight checks against Astro build/preview; record results and remaining gaps in `specs/003-astro-public-mvp/validation.md` before replacing the legacy shell.

**Checkpoint**: Hub and profiles work as an independently reviewable static Astro slice; full search remains the next story.

---

## Phase 4: User Story 2 — Search and refine (P1)

**Goal**: The home search submits to noindex Astro `/search`; one results island restores URLs, refines live, links to `/o/` and `/e/` profiles, and keeps nearby coordinates in memory only.

**Independent Test**: Submit default and filtered searches from home, refine and use Back/Forward, load a query directly, confirm noindex and `/o/` and `/e/` result links, and verify a Near me marker waits for an explicit results-page location action with allowed and denied geolocation.

### Tests for User Story 2

- [X] T018 [P] [US2] Update `apps/portal/tests/search.spec.ts` and `apps/portal/src/search/criteria.test.ts` for direct queries, invalid corrections, live edits, replace-history behavior, no matches, search noindex, and `/o/` and `/e/` result links; cover empty/error/retry in `apps/portal/src/catalog/useCatalog.test.ts` and `apps/portal/src/components/SearchResults.test.ts` with existing Vitest/jsdom tools instead of Vite module-URL interception.
- [X] T019 [P] [US2] Add in-memory geolocation-state checks in `apps/portal/src/hooks/useNearPosition.test.ts` and adapt `apps/portal/tests/events.spec.ts` to show that home Near me submits only a marker, results require a separate action, permission denial preserves other criteria, refresh resets location, and no coordinates enter URL, cookies, localStorage, or sessionStorage.

### Implementation for User Story 2

- [X] T020 [US2] Implement `apps/portal/src/hooks/useNearPosition.ts` for the results island's explicit geolocation action and a “Finite latitude/longitude pair, held only by the active results island”; clear position on denial, place change, or unmount, and request no location on page arrival. Keep `apps/portal/src/search/transientNear.ts` only for the still-running legacy shell until T032.
- [X] T021 [P] [US2] Build `apps/portal/src/components/SearchExperience.tsx` from `SearchSentence.tsx`, `SearchResults.tsx`, `useCatalog.ts`, `useNearPosition.ts`, and pure filters; preserve `SearchCriteria` as “type (`organizations`/`events`), trimmed `topic`, `place` (`anywhere`, stable location ID, or `near`)”, distinguish client load failure from zero matches, synchronize `popstate`, use replace semantics for edits, link results to `/o/` and `/e/` profiles, and announce changes without focus jumps.
- [X] T022 [US2] Complete `apps/portal/src/pages/search.astro` with the shared layout, heading, noindex, HTML browse fallback link, and exactly one server-rendered `SearchExperience.tsx` island that owns controls and pending results; hydrate it for query-specific results without duplicate controls or misleading default matches.
- [X] T023 [P] [US2] Build `apps/portal/src/components/HomeSearch.tsx` using existing Carbon sentence controls; button/Enter submits serialized `/search` criteria, and Near me sends only `place=near` without requesting or storing coordinates on home; no homepage result list or broad hydration.
- [X] T024 [US2] Mount the home search island in `apps/portal/src/pages/index.astro`, retaining the existing search-card heading, labels, help, validation, order, and featured sections.
- [X] T025 [US2] Run Story 2 tests and direct-query/Back/Forward/nearby journeys on Astro preview; record noindex, `/o/` and `/e/` links, URL/history, absence of coordinate storage, empty/error, and client-JavaScript limitations in `specs/003-astro-public-mvp/validation.md`.

**Checkpoint**: Public search works on Astro; a Near me URL remains unresolved until a visitor acts on results, and precise location is never shareable or stored.

---

## Phase 5: User Story 3 — Use the migrated interface accessibly (P1)

**Goal**: Preserve semantic, keyboard, assistive-technology, responsive, and Carbon/token behavior with only necessary hydration.

**Independent Test**: Complete home/search/profile/recovery journeys by keyboard and two representative assistive-technology setups; inspect prerendered HTML, client scripts, and layout at 320 CSS pixels.

### Tests for User Story 3

- [X] T026 [P] [US3] Adapt `apps/portal/tests/accessibility.spec.ts` for native document navigation, skip-link focus, Carbon control names, live result announcements, JavaScript-disabled profile/browse links, visible focus, axe checks, and horizontal overflow on all Astro routes.
- [X] T027 [P] [US3] Adapt `apps/portal/tests/performance.spec.ts` to time the complete browser search interaction on the mock catalog separately from the existing 100-organization/100-event pure-filter benchmark, and assert meaningful raw profile HTML without page-wide hydration; record both as local evidence, not hosted-pilot proof.

### Implementation for User Story 3

- [X] T028 [US3] Apply only necessary responsive, contrast, and focus fixes in `apps/portal/src/styles/theme.scss`, `tokens.css`, and `app.css`, keeping Carbon components and project tokens rather than adding literal replacement styles.
- [X] T029 [US3] Audit `apps/portal/src/layouts/BaseLayout.astro`, `apps/portal/src/pages/index.astro`, and `apps/portal/src/pages/search.astro` for one main landmark, heading order, unique metadata, mock/search noindex, meaningful no-JS browse/pending content, nonduplicated live regions, and hydration only on interactive leaves; document any Carbon exception in `specs/003-astro-public-mvp/validation.md`.
- [X] T030 [US3] Perform and record keyboard, JavaScript-disabled browse/profile, 320 CSS pixel, and two representative assistive-technology/browser journeys in `specs/003-astro-public-mvp/validation.md`, including errors, empty results, and near-permission recovery; mark any unrun manual check unverified.
- [X] T031 [US3] Run the Story 3 browser suite against Astro preview and record remaining accessibility/performance limits in `specs/003-astro-public-mvp/validation.md` without making an unverified conformance claim.

**Checkpoint**: Public journeys meet the migration's access criteria or have explicit, actionable gaps before cleanup.

---

## Phase 6: Polish and cross-cutting completion

**Purpose**: Remove the superseded app shell only after Astro route parity, then run the full quality gates.

- [X] T032 Move jsdom/test-include/Sass settings from `apps/portal/vite.config.ts` to `apps/portal/vitest.config.ts` before deletion; switch `apps/portal/package.json` scripts to Astro and update `pnpm-lock.yaml`; after route parity, remove `apps/portal/src/App.tsx`, `apps/portal/src/main.tsx`, `apps/portal/src/pages/HomePage.tsx`, `apps/portal/src/pages/SearchPage.tsx`, `apps/portal/src/pages/OrganizationPage.tsx`, `apps/portal/src/pages/EventPage.tsx`, `apps/portal/src/pages/NotFoundPage.tsx`, `apps/portal/src/search/transientNear.ts`, `apps/portal/index.html`, and `apps/portal/vite.config.ts`; remove direct `react-router` and `@vitejs/plugin-react`, retaining Vite/Vitest only where used.
- [X] T033 [P] Update `apps/portal/README.md` with Astro commands, current Node minimum, frozen fictional-fixture rebuild/date and query-JavaScript limits, noindex/no-fictional-sitemap policy, existing `/o/` and `/e/` paths, and future site-origin/SSR gates; add `.changeset/astro-public-mvp.md` while preserving root Changesets and the separate `public/index.html`/`wrangler.jsonc` coming-soon deployment.
- [X] T034 Run portal `typecheck`, Vitest using `apps/portal/vitest.config.ts`, Astro build/preview, Playwright, raw HTTP/JavaScript-disabled profile checks, root `pnpm exec changeset status`, and `git diff --check`; inspect `apps/portal/package.json`, `pnpm-lock.yaml`, and `specs/003-astro-public-mvp/validation.md` for obsolete dependencies, type weakening, mock indexability, unsafe disclosure, and failed or unrun checks.
- [X] T035 Compare delivered behavior with `specs/003-astro-public-mvp/spec.md`, `contracts/public-ui.md`, `.specify/memory/constitution.md`, and provisional `docs/adr/0005-astro-public-mvp.md`; record unresolved production Astro SSR → Worker/Supabase read, published/non-public 404, public site origin and absolute canonical metadata, runtime sitemap/freshness and robots policy, browser Algolia/index sync, auth, caching, and deployment proof-of-concept gates in `specs/003-astro-public-mvp/validation.md`.

---

## Dependencies and execution order

```text
Setup T001–T004
    ↓
Foundation T005–T008
    ↓
US1 hub and profiles T009–T017
    ↓
US2 search and nearby T018–T025
    ↓
US3 accessibility and hydration T026–T031
    ↓
Cleanup and full gates T032–T035
```

- US1 can be reviewed on its own after the foundation: the hub, `/o/` and `/e/` profiles, HTML browse links, a minimal `/search` entry route, and not-found pages have direct Astro routes. US2 replaces the minimal search route with working interactive search.
- US2 depends on US1's homepage route and shared layout, but its `/search` route and criteria behavior are independently testable. T020 precedes both T021 and T023; T022 follows T021; T024 follows T023.
- US3 follows the working routes and search so keyboard, screen-reader, responsive, and hydration checks cover the actual complete journey. T026 and T027 may proceed together.
- Cleanup follows all three story checkpoints. The legacy shell and dependencies stay until Astro route parity is demonstrated.

## Parallel examples

- **US1**: T009 (`apps/portal/tests/hub.spec.ts`) and T010 (`apps/portal/tests/browse.spec.ts`, `events.spec.ts`) can be updated together. After T012, T014, T015, and T016 touch separate Astro route/profile files and can proceed together.
- **US2**: T018 (search and criteria tests) and T019 (nearby tests) can proceed together. After T020, T021 (`SearchExperience.tsx`) and T023 (`HomeSearch.tsx`) can be built together; their route integration waits for each component.
- **US3**: T026 (`accessibility.spec.ts`) and T027 (`performance.spec.ts`) can proceed together before styling and semantic fixes.

## Implementation strategy

1. Complete Setup and Foundation, then stop at the US1 checkpoint for a reviewable noindex Astro hub/profile slice with the existing profile paths, metadata, raw HTML, and basic browse links. This is the suggested first mock-MVP increment, not a claim of production SEO completeness.
2. Complete US2 for the full public discovery journey, preserving URL and nearby privacy behavior. Keep the legacy app available until this checkpoint passes.
3. Complete US3 and manual access review, then remove obsolete code and dependencies. Run all final gates on the production build/preview and report unverified manual or production checks accurately.

No task in this feature creates Supabase, Algolia, authentication, the admin SPA, a runtime sitemap, a deployment adapter, or the future monorepo packages shown as possibilities in the architecture notes. Their production gates remain explicit in T035.
