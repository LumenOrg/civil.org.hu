---
description: "Implementation tasks for static-first rendering and persistent regeneration"
---

# Tasks: Static-First Rendering and Persistent Regeneration

**Input**: `specs/007-static-first-isr-cache/spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/public-responses.md`, and `quickstart.md`.

**Baseline**: The final pre-ISR record in `specs/004-nextjs-vinext-migration/quickstart.md`: 50 Vitest tests, 43 native Playwright tests, 43 local workerd Playwright tests, dual production builds, and the recorded artifact boundaries. Counts may grow; existing behavior must not regress.

**Capability status (2026-12-15)**: **G1 PASS for starting T010.** The maintainer approved native KV-only, first-request static search generation, and the lightweight native generic 404 render exception. The minimal two-adapter workerd probe and an isolated actual-portal KV build/start/search/404/build-version check are recorded in `capability-record.md` and `research.md`. The real organization/event routes still use SSR; their measured ISR conversion, complete regressions, and remote publication safety remain unverified. A passing G1 is not feature completion.

## Format: `[ID] [P?] [Story] Description`

- `[P]` appears only where tasks can proceed independently after their common prerequisites, in different files without a shared configuration change.
- `[US1]`–`[US5]` map to the five user stories in `spec.md`. Setup, foundational, and final verification tasks have no story label.
- Each task names an output path, its prerequisite, and an observable pass condition. The phase checkpoints below are stop conditions, not substitute tests.

## Phase 1: Setup — Native platform selection (completed prerequisite)

**Purpose**: Select the smallest supported adapter using the installed versions and local evidence, without changing application code.

- [x] T001 Record installed versions, current portal routing/configuration, clean pre-change worktree, and final pre-ISR baseline in `research.md` and `capability-record.md`.
- [x] T002 Review official vinext caching/deployment and Cloudflare KV/Response Store consistency/cost documentation plus installed adapter sources; separate supported, unsupported, local, and remote-only claims in `research.md`.
- [x] T003 Build and run the isolated Pages Router probe under both native KV-only and self-contained Response Store; compare bindings, page-work counts, query keys, navigation data, invalidation, and operating complexity in `research.md`.
- [x] T004 Verify the actual portal in an isolated KV-configured copy: vinext build/start, `/search` first MISS and equivalent-query HIT, and native general/invalid-entity 404 statuses; record the approved generic 404 exception in `capability-record.md`.

---

## Phase 2: Foundational — Essential lifecycle and architectural gate (completed prerequisite)

**Purpose**: Reuse the isolated evidence to decide whether application implementation can begin. Only essential correctness or reuse failures block G1; non-critical platform limits are documented.

- [x] T005 In the minimal workerd probe, measure blocking cold generation and zero extra page loads/renders on fresh KV hits, then controlled stale regeneration, failed regeneration/recovery, and concurrent cold/expired requests; record the Response Store comparison in `research.md`.
- [x] T006 Check positive/negative 404 reuse, subsequent availability, query-equivalent `/search`, and HTML/navigation JSON revision consistency in the minimal probe; reserve real-route and direct-asset assertions for V1/V2 and T017.
- [x] T007 Compare actual subsequent visitor responses after test-only Pages `res.revalidate()` under both adapters; record local KV success, Response Store limitation, and remote KV consistency gate.
- [x] T008 Test KV with retained local storage across workerd restart and with a changed copied-portal build ID; record new-build MISS/new HTML and remote-only instance/region limits in `capability-record.md`.
- [x] T009 Issue **G1 PASS for T010** in `capability-record.md`: select native KV-only for fixture implementation, apply the maintainer-approved search/404 policy in `spec.md`, and keep actual converted route proofs at V1/V2 and production publication safety as a separate gate.

**Checkpoint G1 — PASS for application implementation**: The official KV-only binding built and served the isolated actual portal, while the minimal probe demonstrated the required cache lifecycle and zero fresh-hit page work. G1 does not claim that existing SSR profiles are already cached or that the full feature is complete.

---

## Phase 3: User Story 1 — Reuse public pages without repeated generation (Priority: P1) 🎯 MVP

**Goal**: Start with one organization route, prove fresh reuse in local workerd with zero additional page renders and data loads, then apply the approved homepage policy and preserve static shell behavior. This covers the requested minimal vertical slice and initial cache lifecycle.

**Independent Test**: From a fresh Worker cache, request one organization twice, compare count deltas and response content, expire the controlled test entry, then check regeneration, HTML, and navigation data. The organization slice must pass before any other public-route migration.

### Tests and implementation

- [ ] T010 [P] [US1] After G1 PASS, add a Vitest route-policy regression test in `apps/portal/src/rendering-policy.test.ts` that fails on undocumented public SSR and checks `data-model.md:Public route policy.routeFamily`, `data-model.md:Public route policy.generation`, `data-model.md:Public route policy.freshnessSeconds`, `data-model.md:Public route policy.initialPaths`, and `data-model.md:Public route policy.negativeFreshnessSeconds` against the approved matrix; verify it fails on the current organization SSR export before conversion.
- [ ] T011 [P] [US1] After G1 PASS, add a focused organization lifecycle test and narrow test-only count capture in `apps/portal/tests/isr-organization.spec.ts` (and `apps/portal/tests/helpers/isrProbe.ts` only if required); assert cold generation, fresh-hit zero loader/render deltas, expiry/regeneration, initial HTML/metadata, 404, and `/_next/data/` behavior without permanent visitor-facing telemetry.
- [ ] T012 [US1] After T010–T011, configure only the G1-selected native adapter and its supported bindings in `apps/portal/vite.config.ts` and `apps/portal/cloudflare.config.ts`; preserve `IMAGES`, `ASSETS`, and existing `runWorkerFirst` exclusions, then pass vinext build and local workerd startup without new custom infrastructure.
- [ ] T013 [US1] After T012, replace organization `getServerSideProps` in `apps/portal/pages/o/[slug].tsx` with `getStaticPaths` empty blocking fallback and `getStaticProps` using the approved 3600-second positive and 60-second negative policies; preserve the current selector, narrow props, calendar-day snapshot, content, and metadata; pass native typecheck/build.
- [ ] T014 [US1] After T013, run `apps/portal/tests/isr-organization.spec.ts` against native production preview and local workerd, inspect HTML, metadata, hydration, browser navigation, and navigation JSON, and record a **vertical-slice PASS or FAIL** with exact cold/fresh loader and render counts in `specs/007-static-first-isr-cache/verification.md`; on FAIL stop T015–T041.
- [ ] T015 [US1] After T014 PASS, add only the application-specific retained-storage restart and build-version isolation checks missing from the isolated probe to `apps/portal/tests/isr-organization.spec.ts`; record KV persistence evidence and remote-only limits in `verification.md`. Leave controlled failure/concurrency to T021.
- [ ] T016 [US1] After T014–T015, add the approved 900-second ISR return policy to `apps/portal/pages/index.tsx` without changing featured/browse selectors or serialized props; prove homepage cold, fresh, and regenerated content with existing `apps/portal/tests/hub.spec.ts` plus focused count evidence in `verification.md`.
- [ ] T017 [US1] After T016, verify `/search` first-request generation and persistent query-equivalent reuse, native generic `/404` status and approved lightweight render exception, unchanged client-side search, and direct static asset delivery in `apps/portal/tests/static-routes.spec.ts`; do not add special 404 caching or routing.

**Checkpoint V1**: Organization on-demand generation, zero-work fresh reuse, expiration/regeneration, valid/invalid status, HTML/JSON, and homepage/static shell checks are demonstrated in local workerd. A build or 200 response alone is not V1 PASS.

---

## Phase 4: User Story 2 — Open entities omitted from the build (Priority: P1)

**Goal**: Extend the verified organization pattern to event profiles without exhaustive pre-generation or client-bundle growth. This completes the requested public detail-route migration.

**Independent Test**: Build with empty detail path lists, directly open one eligible organization and one eligible event, then repeat both URLs; each must return correct HTML/metadata and show zero additional loader/render work on a fresh hit.

- [ ] T018 [US2] After V1 PASS, add event cold/fresh/negative/HTML/navigation-data assertions to `apps/portal/tests/isr-event.spec.ts`; capture page-level load and render counts and establish the expected failure against the current event SSR route.
- [ ] T019 [US2] After T018, replace event `getServerSideProps` in `apps/portal/pages/e/[slug].tsx` with empty-path blocking `getStaticPaths` and `getStaticProps` at 900 seconds positive and 60 seconds negative; preserve organizer/co-host/contributor selection, calendar-capable event props, reference day, metadata, and client-only export control.
- [ ] T020 [US2] After T019, run focused native/workerd event and organization tests from `apps/portal/tests/isr-event.spec.ts` and `isr-organization.spec.ts`; inspect emitted HTML, JSON, 404, and client graph, and record first-generation and fresh-hit counts in `verification.md`; stop further migration if either detail family regresses.

**Checkpoint V2**: Both detail families generate on demand, cache successful responses, and retain existing public contracts. No catalog-wide detail enumeration is introduced.

---

## Phase 5: User Story 3 — Receive fresh content safely (Priority: P1)

**Goal**: Verify finite fixture revalidation intervals, negative entries, representation consistency, and the real invalidation limit. This covers the requested persistent lifecycle and content-freshness work without adding a production publishing system.

**Independent Test**: Change controlled content in a test-only fixture/probe, make a cached response eligible for regeneration, and confirm updated HTML and navigation data; force failure and concurrency; show a previously missing slug can appear after a request triggers successful retry, without assuming the interval bounds visibility; record that production invalidation remains blocked.

- [ ] T021 [P] [US3] After V2 PASS, add controlled 2-second expiration, stale, failure/retry, and parallel regeneration cases in `apps/portal/tests/isr-freshness.spec.ts`; assert content revisions, correct statuses, and measured page load/render counts without production-length waits or exactly-once assumptions.
- [ ] T022 [P] [US3] After V2 PASS, add controlled unknown-to-eligible slug and 60-second retry-eligibility validation in `apps/portal/tests/isr-negative.spec.ts`; use a test-only same-version fixture mechanism, assert HTTP 404 then eventual 200 after successful regeneration, measure observed stale duration, and do not add a production data service or claim a hard 60-second visibility bound.
- [ ] T023 [US3] After T021–T022, verify HTML and Pages Router JSON content revision/status after regeneration, dependent homepage/organization entries, and isolation of an unrelated entity in `apps/portal/tests/isr-freshness.spec.ts`; record observed convergence and any native consistency limit in `verification.md`.
- [ ] T024 [US3] After T023, reuse the completed local KV `res.revalidate()` evidence and map publish/update/unpublish/delete/suspend to existing dependent routes in `verification.md`, citing `data-model.md` dependencies; record cross-region invalidation and stale-visibility as **BLOCKED for production publication**. Do not add a publishing endpoint or repeat the isolated adapter comparison.
- [ ] T025 [US3] After T024, update `specs/007-static-first-isr-cache/verification.md` with separate demonstrated and unsupported results for negative caching, stale/failure behavior, concurrent requests, regional edge misses, persistent reuse, version changes, and query fragmentation; pass only if production publication and deletion/suspension safety remain explicit gates rather than claimed complete.

**Checkpoint V3**: Time-based fixture ISR is evidenced; unsupported content-driven invalidation is recorded as a production publication gate. No production publish, webhook, database, or search integration is added.

---

## Phase 6: User Story 4 — Preserve existing access and interaction (Priority: P1)

**Goal**: Protect deterministic rendering, public semantics, privacy, accessibility, and the pre-ISR client/data boundaries after route migration.

**Independent Test**: Repeat the established native and workerd browser journeys plus targeted prior-day cached-page and artifact checks; any behavior regression blocks completion.

- [ ] T026 [P] [US4] After V3, extend existing calendar-day cases in `apps/portal/tests/hub.spec.ts` and `apps/portal/tests/events.spec.ts` for cached HTML generated on a prior Budapest day, hydration, background restoration, featured/event grouping, and no-JavaScript content; assert no hydration/runtime errors.
- [ ] T027 [P] [US4] After V3, run and extend only needed cases in `apps/portal/tests/calendar-eligibility.spec.ts` and `calendar-accessibility.spec.ts` for cached event calendar eligibility, timed/all-day export, keyboard operation, and focus restoration; retain the Carbon UI and existing control semantics.
- [ ] T028 [P] [US4] After V3, verify query/history search, geolocation privacy, no-JavaScript fallback, and no user-specific shared response fields in `apps/portal/tests/search.spec.ts` and `browse.spec.ts`; assert that precise coordinates remain absent from URL, storage, and cached HTML/JSON.
- [ ] T029 [P] [US4] After V3, add emitted-build and representative `__NEXT_DATA__.props.pageProps` comparison in `apps/portal/tests/profile-artifacts.spec.ts`; require zero complete-catalog dependencies in profile client graphs and record raw/gzip initial JS plus prop bytes against the four-route pre-ISR baseline.
- [ ] T030 [US4] After T026–T029, run `apps/portal/src/rendering-policy.test.ts` with Vitest and `apps/portal/tests/accessibility.spec.ts`, `not-found.spec.ts`, and `runtime-errors.spec.ts` against native and Worker previews; record correct status, metadata, initial HTML, keyboard/focus, 320px layout, and any unverified manual assistive-technology work in `verification.md`.

**Checkpoint V4**: All existing access and behavior contracts hold; source and artifact checks detect unintended SSR or complete-catalog profile imports.

---

## Phase 7: User Story 5 — Verify the operating model (Priority: P2)

**Goal**: Give maintainers a truthful, reproducible account of cache layers, render/data work, native limitations, and later remote checks.

**Independent Test**: Follow the feature quickstart on local workerd and read the verification record; each claimed cache result must have a count or supported diagnostic and an environment label.

- [ ] T031 [US5] After V4, add or refine narrowly scoped cache-layer diagnostics in `apps/portal/tests/isr-diagnostics.spec.ts` using supported headers/preview logs plus test-only counts; distinguish Worker invocation, regional edge, persistent backing read, page rendering, page data loading, static asset delivery, and regeneration without permanent app telemetry.
- [ ] T032 [US5] After T031, run the remaining application-specific cache-lifecycle scenarios from `specs/007-static-first-isr-cache/quickstart.md`, reusing the completed isolated probe evidence and record cold/fresh/stale/failure/concurrency/restart/version/HTML/JSON evidence in `verification.md`, labeling each claim local, inferred from official docs, or remote-only.
- [ ] T033 [US5] After T032, document the later **authorized remote** test protocol in `specs/007-static-first-isr-cache/verification.md`: cross-instance reuse of the selected backing store, regional cache miss/hit or KV propagation, invalidation propagation, deployed version skew, eviction/availability, cost/retention, and publication safety; do not deploy, provision, or mark these claims verified in this feature.

**Checkpoint V5**: Maintainers can separate Worker requests from page work and local facts from remote assumptions. A timing-only result is insufficient.

---

## Phase 8: Polish — Full production-equivalent regression and architectural closure

**Purpose**: Execute every established gate, compare with the baseline, document the adopted architecture only after G1 and V1–V5, and issue an explicit readiness verdict.

- [ ] T034 Run an isolated clean checkout/worktree with `pnpm install --frozen-lockfile` and record Node/pnpm versions, lockfile integrity, and any environment-specific store option in `specs/007-static-first-isr-cache/verification.md`; do not clean the active working tree.
- [ ] T035 After T034, run `pnpm --filter @civilportal/portal typecheck`, `exec vinext check`, native Next.js Webpack build, vinext/Vite build, and `pnpm deploy:dry-run`; record exact pass/fail and package bindings/assets in `verification.md`, with no upload or remote provisioning.
- [ ] T036 After T035, run the complete Vitest suite and complete Playwright suite against both native production preview and local workerd, including dedicated cache tests and browser `pageerror`/console checks; compare results with the 50/43/43 pre-ISR baseline in `verification.md` without weakening existing assertions.
- [ ] T037 After T035–T036, inspect native and vinext production manifests, profile import graphs, serialized props, initial HTML, metadata, `/_next/data/`, and static asset paths; record changes from baseline raw/gzip JS and prop-byte samples in `verification.md` and investigate any complete-catalog profile import.
- [ ] T038 [P] After V5, write a brief dated **Proposed** architecture record in `docs/adr/0010-static-first-response-cache.md` covering selected native adapter, rationale, rejected alternatives, query/static/invalidation limits, and production publication gate; mark it Accepted only after the T040 readiness verdict supports adoption.
- [ ] T039 [P] After V5, update `apps/portal/README.md` with the actual route/freshness matrix, native cache bindings, build/local verification commands, deployment-version and selected-store retention behavior, invalidation limitations, and later authorized remote checks; preserve historical ADRs and baseline records.
- [ ] T040 After T034–T039, audit `specs/007-static-first-isr-cache/verification.md` against every acceptance criterion and `contracts/public-responses.md`; separate verified local rendering, persistent reuse, regeneration, invalidation, documentation-only capabilities, remote-only checks, and unresolved production publication gates, then issue an explicit **READY / BLOCKED / PROOF-OF-CONCEPT ONLY** verdict with reasons.
- [ ] T041 After T040, review `git diff`, `docs/adr/0010-static-first-response-cache.md`, and `specs/007-static-first-isr-cache/tasks.md` for accidental router/config changes, unnecessary dependencies, leaked private data, accessibility regressions, type weakening, and incomplete markers; set ADR Accepted only if the architecture was actually adopted and no report claims full completion from compilation alone.

**Final gate**: Do not mark the feature complete merely because route conversion and cache configuration compile. Completion requires observed response reuse with zero fresh-hit page work, tested regeneration and failure behavior, intact native/Worker regression suites, and a truthful readiness verdict. Local workerd cannot close the remote deployment or production publication gates.

---

## Dependencies & Execution Order

### Gate and phase dependencies

| Gate or phase | Requires | Unlocks / stop rule |
|---|---|---|
| Setup (T001–T004) | Existing approved artifacts and baseline | Isolated capability evidence only. |
| Foundational (T005–T009) | T003–T004 | **G1 PASS** required before T010–T041. G1 FAIL stops dependent work and requires maintainer review. |
| US1 vertical slice (T010–T014) | G1 PASS | **V1 PASS** on measured organization counts before T015–T041. |
| US1 lifecycle/home/static (T015–T017) | V1 PASS | Completes US1 without touching event route. |
| US2 (T018–T020) | V1 PASS and T017 | **V2 PASS** before freshness/publication tests. |
| US3 (T021–T025) | V2 PASS | **V3** records finite fixture retry intervals and blocked production invalidation. |
| US4 (T026–T030) | V3 | **V4** preserves pre-ISR behavior and artifacts. |
| US5 (T031–T033) | V4 | **V5** distinguishes cache layers and remote-only evidence. |
| Final checks (T034–T041) | V1–V5, except T038–T039 may proceed after V5 while clean checks run | T040–T041 require all full checks and documentation. No live deployment is authorized. |

### User story completion order

- **US1 (P1)**: G1 → T010–T017. Its independent MVP is an organization route with measured cold/fresh/expired behavior; homepage and static-shell checks finish the story.
- **US2 (P1)**: V1 and US1 route policy → T018–T020. It independently proves an omitted event profile can be generated and reused while the organization slice still passes.
- **US3 (P1)**: V2 → T021–T025. It proves fixture freshness and explicitly leaves unsupported publication invalidation blocked.
- **US4 (P1)**: V3 → T026–T030. It independently replays access, privacy, hydration, and artifact protections.
- **US5 (P2)**: V4 → T031–T033. It proves the operating evidence is reviewable without a deployment.
- **Polish**: V1–V5 plus complete native/workerd regression and documentation → final verdict. No automatic release or deploy step.

### Parallel opportunities and examples

- **US1**: After G1, T010 (route-policy test) and T011 (organization lifecycle test) may run in parallel because they use separate test files; both finish before shared config T012. T012–T017 are sequential.
- **US2**: T018 → T019 → T020 are sequential; test, route change, and runtime verification share the event route and are not marked parallel.
- **US3**: After V2, T021 (freshness) and T022 (negative entry) may run in parallel in distinct test files; T023–T025 integrate their results sequentially.
- **US4**: After V3, T026–T029 may run in parallel in separate test files and artifact inspection; T030 integrates the regression results.
- **US5**: T031 → T032 → T033 are sequential because the operating report depends on diagnostics and observed lifecycle results.
- **Final documentation**: T038 ADR and T039 README may proceed in parallel after V5; T040 waits for both and all full verification tasks. No other parallelism is assumed across shared cache configuration or architecture gates.

## Implementation Strategy

1. G1 has passed for application implementation with approved native KV-only, first-request search generation, and the native generic 404 exception; retain `capability-record.md` as its evidence.
2. Implement **US1 as the MVP** using the G1-selected KV-only adapter. Stop at V1 until target-runtime loader/render counts and response contracts pass.
3. Extend the working slice to homepage/static routes and event detail. Verify each route family before broadening tests.
4. Exercise expiry, failures, negative availability, and invalidation with controlled test conditions; do not replace the unsupported production publication guarantee with a periodic interval.
5. Re-run the entire pre-ISR regression, inspect emitted artifacts, document actual cache costs/limits, and issue a readiness verdict. A later remote deployment requires separate authorization and cannot be inferred from local results.

## Deferred / blocked production work

These are **not implementation tasks authorized by this fixture feature**: production database or publishing workflow, webhook/search synchronization, targeted invalidation that reliably removes stale public visibility for publish/update/unpublish/delete/suspend, invalidation failure reconciliation, remote multi-region/instance proof, and remote resource provisioning. Response Store's Pages Router `res.revalidate()` limitation and KV's eventual consistency leave production publication unproven. Keep the specific gates in `verification.md` and do not mark them complete through local fixture tests, a successful `res.revalidate()` return, or a clean build.
