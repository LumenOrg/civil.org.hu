# Implementation Plan: Static-First Rendering and Persistent Regeneration

**Branch**: `feature/isr` | **Date**: 2026-12-15 | **Spec**: [spec.md](./spec.md)

**Input**: Approved feature specification in `specs/007-static-first-isr-cache/spec.md`.

## Summary

Retain the Pages Router and existing fixture-backed selectors. **Select native KV-only as the preferred fixture cache**, subject to the focused actual-portal implementation checks. The isolated comparison showed zero extra page work on fresh hits, harmless-query reuse, matching HTML/navigation revisions, and retained local storage across restart. An isolated copy of the actual portal built and served `/search` with a MISS followed by a query-equivalent HIT and correct native 404 statuses. The maintainer approved first-request static generation with persistent reuse; the generic 404 may render per request as a documented Principle VIII exception. KV eventual consistency leaves production publication safety as a separate future gate. No deployment, resource creation, router migration, or custom cache layer is in this plan.

## Technical Context

**Language/Version**: TypeScript 6.0.3; Node.js 24.19.0 in the verified baseline; Next.js 16.5.1 Pages Router.

**Primary Dependencies**: React 19.3.1, IBM Carbon React 1.119.0, vinext 1.4.8, `@vinext/cloudflare` 1.5.1, `@cloudflare/vite-plugin` 2.0.1, Vite 8.3.0, `cf` 1.0.0; transitive Workers Response Store 1.2.1. Use the existing pnpm 12.16.1 workspace and lockfile. No new application dependency is planned.

**Storage**: Existing static TypeScript fixtures for public content. The G1-selected fixture cache is vinext's native KV-only Pages ISR integration with one `VINEXT_KV_CACHE` binding. The compared self-contained Response Store uses Workers Cache, R2, and a SQLite Durable Object. The portal itself has not yet been changed. No production content database.

**Testing**: Vitest 5.0.5, Playwright 1.64.1, typecheck, native Next.js Webpack production build/preview, vinext Vite build/local workerd preview, `vinext check`, and `cf deploy --dry-run`. Add narrow route-policy and cache-lifecycle coverage with execution counters.

**Target Platform**: Native Next.js compatibility plus Cloudflare Worker delivery through vinext. Local workerd/Miniflare tests are not evidence of remote regions, deployed persistence, or purge propagation.

**Project Type**: Public web application in `apps/portal`, with the repository-root coming-soon website kept separate.

**Performance Goals**: Fresh supported cache hits cause zero page renders and zero page-level data loads. On-demand profiles require no exhaustive build-time enumeration. Response reuse should continue after instance replacement where the target environment supports it. Compare artifact sizes and runtime counts with the final pre-ISR baseline; do not substitute response time for render evidence.

**Constraints**: Preserve all public URLs, 200/404 statuses, metadata, `noindex, nofollow`, no-JavaScript content, search and geolocation privacy, calendar export, hydration-safe calendar-day snapshots, minimal profile props, accessibility, and existing static-asset routing. Keep source changes small. No live deploy or resource provisioning during planning. No production publication claim before targeted invalidation and stale-visibility requirements pass.

**Scale/Scope**: Current fixture set is six organizations and seven events; the route architecture must tolerate many thousands later. Only existing public routes change in this feature. Future listings, sitemap, administration, and user-specific pages receive policy only.

## Constitution Check

*GATE: Check before research and again after design.*

| Principle or rule | Design check | Result |
|---|---|---|
| I. Accessible Civic Utility | Preserve semantic public HTML, keyboard/focus behavior, no-JavaScript content, and established accessibility tests. | Pass in design; implementation must prove regression parity. |
| II–III. Trust and publication | Keep private/request-specific data out of shared cache; do not infer publication safety from fixture tests. | Pass in scope. Production publication remains blocked by invalidation gap. |
| IV. Narrow, sustainable architecture | Keep Pages Router, fixtures, existing selectors, minimal props, and no new custom service. | Pass in design. KV-only is the smaller native candidate; compare its usage cost and consistency limits before adoption. |
| V. Evidence-led delivery | Verify local workerd counts, native compatibility, and later deployed persistence/edge behavior separately. | Pass in method; remote evidence remains open. |
| VI. Carbon-first UI | No UI redesign or custom control. | Pass. |
| VII. Brief ADR | Add a short dated ADR when a cache strategy is actually adopted after the capability gate. | Planned; no premature Accepted ADR. |
| VIII. Static-first rendering | ISR/static route policy, persistent reuse, deterministic snapshots; document any justified per-request exception. | Approved first-request static search generation; generic native 404 per-request render is the sole narrow exception. Profile conversion still requires vertical-slice proof. |
| Governance | Do not amend the constitution or silently waive publication safety. | Pass. Any architectural deviation needs maintainer approval. |

**Gate decision:** The maintainer approved first-request static generation and persistent reuse for `/search`; `spec.md` now records it. The lightweight generic native 404 may render on every request, with correct 404 status and no special cache work. This documented exception is consistent with Principle VIII; the constitution is unchanged. **G1 passes for beginning application implementation** based on the completed minimal lifecycle probe and isolated actual-portal KV startup, search, 404, and build-version checks in `capability-record.md`. Actual converted organization/event reuse, zero fresh-hit page work, regeneration/failure, navigation data, and full regressions are V1/V2/final implementation acceptance, not claims already proven in the portal. Production invalidation remains a separate publication gate.

## Phase 0: Research Findings and Capability Gate

The detailed evidence, source links, and two-adapter isolated workerd comparison are in [research.md](./research.md). Both native integrations demonstrated local Pages Router blocking fallback, positive/negative reuse, stale regeneration, and failure recovery. KV-only additionally demonstrated query-equivalent reuse, matching HTML/navigation revisions, local `res.revalidate()` visitor replacement, cold-request coalescing, and retained-storage restart reuse. Response Store demonstrated regional-edge-oriented architecture by documentation, but local query fragmentation, separate HTML/JSON fills, ineffective visitor invalidation, and concurrent cold duplicate renders. Distributed persistence, regional edge/backing behavior, build-version transitions, and production publication safety remain unproven.

Before converting the application routes:

1. Reuse the completed minimal two-adapter lifecycle probe and isolated actual-portal KV build/start/search/404 evidence in `research.md`. Do not repeat equivalent Response Store or generic 404 experiments.
2. Before broad route migration, verify the approved KV integration in the actual portal configuration and one isolated organization vertical slice: cold generation, fresh-hit zero loader/render work, regeneration/failure recovery, HTML/navigation data, and invalid slug status. Then verify event reuse as its route is converted. Use short controlled test intervals, not production-length waits.
3. Check that the selected cache cannot serve old public HTML under a new application build ID, and preserve the existing native/Worker regression suite. Record supported, locally demonstrated, unsupported, and remote-only claims separately. Only demonstrated failures of essential correctness/reuse requirements block implementation; Worker invocation, generic 404 rendering, lack of global exactly-once work, or an edge-cache miss alone do not.

## Phase 1: Design and Route Policy

The table is the proposed **fixture-backed** policy. `getStaticProps`'s `revalidate` values are eligibility intervals in seconds; the 2-second test values are separate. They are neither hard expiration nor maximum stale-visibility limits. A post-interval request may receive stale HTML while regeneration runs; without traffic or after regeneration failure, stale content can persist longer. The 60-second negative value is a retry eligibility interval, not a guarantee that a newly available slug appears within 60 seconds. Build-version identity is separate from route revalidation; even a no-revalidate KV entry can be evicted or reach its native storage TTL. G1 has passed for starting application implementation, and each actual route must pass its own verification checkpoint.

| Route / category | Strategy and initial generation | Freshness | Invalidation/dependencies | Known caveat |
|---|---|---:|---|---|
| `/` homepage | `getStaticProps` ISR; native Next.js builds a snapshot. | 900 s retry eligibility | Future publish/update/unpublish of featured org/event, event-day grouping, news; refresh `/`. | Both writable Worker adapters generate on a cold request in the minimal probe; no hard stale bound. |
| `/search` | `getStaticProps` shell, first-request generated and persistently reused under KV-only; client-side criteria and geolocation. | Build version, subject to adapter entry eviction/TTL | Fixture catalog/search bundle changes through a new build; equivalent query variants reuse one shell. | Actual portal copy returned MISS then query-equivalent HIT; a changed build ID with retained local KV state produced a new MISS and new HTML. |
| `/o/[slug]` | `getStaticPaths: { paths: [], fallback: 'blocking' }` plus `getStaticProps`; generate eligible slug on demand. | 3600 s retry eligibility | Future org own changes, suspension/deletion; related event changes affect organization archive; home browse index and, when applicable, featured content. | `getStaticPaths` runs on cache miss in vinext; keep constant and cheap. Global publication invalidation unproven. |
| `/e/[slug]` | Same blocking on-demand pattern; keep narrow event props. | 900 s retry eligibility | Future event changes, suspension/deletion; related organization pages and home browse index and, when applicable, featured content. | Global publication invalidation unproven. |
| Invalid entity slug | `{ notFound: true, revalidate: 60 }` from detail loader, subject to actual-route proof. | 60 s retry eligibility | Newly published slug needs successful negative-entry regeneration or reliable targeted invalidation. | Probe demonstrated stale 404 once after interval before 200 appeared; no 60-second visibility guarantee. |
| Unknown URL / `/404` | Native framework 404; approved lightweight per-request render exception. | Current deployed build | New route deployment supersedes it. | KV-only rendered this page on repeated local requests; no custom cache or route optimization. |
| `/_next/data/<build-id>/...json` | Corresponding Pages route data. | Corresponding route | Same content transition as HTML. | KV probe matched HTML revision; Response Store filled separately. Actual portal consistency must be measured. |
| `/_next/static/*`, nested variant | Existing direct Cloudflare asset delivery. | Versioned immutable asset | New build publishes new asset URLs. | Verify Worker bypass in target deployment. |
| Future info/legal | Build-time static. | Build version | New build unless future content source changes. | Policy only; no route added. |
| Future listings/sitemap | Static or ISR according to content freshness. | Decide with future feature | Dependent entity publication changes. | Policy only. |
| Future administration/user-specific | Dedicated client application or justified isolated dynamic route. | No shared public cache | Per-user permissions and publication workflow. | Policy only. |

**Why these intervals:** The homepage and event pages have time-sensitive public grouping and use 15-minute retry eligibility; organization profiles use one hour to reduce repeated generation; negative entries use one minute to make a missing slug eligible for another lookup sooner. The values are unchanged from the approved fixture proposal. None is a bound on maximum observed staleness. If future publication requires removal on a defined deadline, upstream-supported targeted invalidation, propagation, and failure reconciliation must be demonstrated; otherwise production publication cannot launch.

**Application changes after gate:** Add small named freshness constants if needed to keep tests and route policy aligned; change only the existing page data-function exports/return values; preserve selectors, props, and date snapshots. Configure the G1-selected official `kvDataAdapter()` in `apps/portal/vite.config.ts` and `VINEXT_KV_CACHE: bindings.kv()` in `apps/portal/cloudflare.config.ts`, retaining the existing image optimizer, `ASSETS`/`IMAGES`, and `runWorkerFirst` exclusions. Do not run `vinext init` over the custom config. Add a source-level or build-manifest route-policy test rejecting undocumented `getServerSideProps`/`getInitialProps` on public routes while allowing the recorded native generic 404 exception. Add narrow cache-lifecycle test instrumentation outside visitor-facing output. Update `apps/portal/README.md` and an implementation verification record, then add a brief ADR with the adopted decision and limitations.

**No content schema migration:** The catalog remains validated TypeScript fixtures. `data-model.md` describes cache and policy state conceptually; no database or application storage model is introduced.

## Verification Strategy

The runnable sequence and expected evidence are in [quickstart.md](./quickstart.md), and HTTP/Pages navigation obligations in [contracts/public-responses.md](./contracts/public-responses.md). Treat each result as local, deployed, or unverified. A 200 response or a fast response is insufficient cache evidence.

- Count `getStaticProps` calls and page component renders independently in a controlled probe; count any page-specific catalog selection/data load separately. A fresh hit must add zero to all page-level counts. Observe Worker invocation and named cache entrypoint/edge status separately where exposed.
- Use selected-adapter status/preview logs plus test-only counts to distinguish a Worker invocation, regional cache behavior, a persistent KV or R2 lookup, and page work. Do not infer a persistent hit solely from an identical body. Restart/replace local workerd with retained state; reserve actual multi-instance, eviction, and cross-region claims for an authorized remote deployment.
- Capture cold and repeated direct HTML; discover the generated build ID and request its `/_next/data/` counterpart; compare status, props/content version, and regeneration timing. Repeat with a query variant and invalid slug.
- Use a controlled failure after one successful generation; check last good content, retry, and recovery. Send parallel cold and expired requests; record duplicate work and correctness, not exactly-once assumptions.
- Run all 50 existing Vitest and 43 Playwright checks against both native production preview and local workerd, plus `typecheck`, `vinext check`, dual build, and `deploy:dry-run`. These baseline counts may increase as tests are added. Check no-JavaScript content, keyboard and automated accessibility, metadata/status, search/geolocation, calendar, day-boundary hydration, and static assets.
- Inspect `.next` and vinext manifests and representative serialized props against the four route-family byte figures in `specs/004-nextjs-vinext-migration/quickstart.md`. A complete catalog in a profile graph is a regression. Record page-prop and initial-JS byte changes with reasons, without treating prior samples as fixed budgets.
- Before production publication, separately verify targeted invalidation for publish, update, unpublish, delete, suspend, dependent homepage/organization content, and search projections; test failed invalidation repair and an enforceable stale-visibility limit. Also verify regional KV propagation or Response Store edge/backing behavior, version skew, retention/cleanup, and operating cost in an authorized deployment. These checks are outside the fixture feature and cannot be marked complete locally.

## Project Structure

### Documentation (this feature)

```text
specs/007-static-first-isr-cache/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── public-responses.md
└── checklists/
    └── requirements.md
```

`tasks.md` is the current implementation breakdown. A brief `docs/adr/0010-...md` remains an implementation deliverable **after** the capability gate and decision; no decision is marked Accepted during planning.

### Source Code (repository root)

```text
apps/portal/
├── pages/
│   ├── index.tsx             # homepage snapshot; proposed ISR
│   ├── search.tsx            # static client-search shell
│   ├── 404.tsx               # native not-found page; approved lightweight render exception
│   ├── o/[slug].tsx          # organization detail data boundary
│   └── e/[slug].tsx          # event detail data boundary
├── src/catalog/             # fixture source and existing selectors
├── src/domain/              # existing event/day semantics
├── src/hooks/               # hydration-safe calendar-day behavior
├── tests/                   # existing browser/accessibility suites
├── vite.config.ts           # candidate cache adapter after gate
├── cloudflare.config.ts     # candidate native bindings after gate
└── README.md                # operating guide to update after adoption
```

**Structure Decision:** Work within the existing portal. Add only focused route-policy/lifecycle tests or test helpers alongside current test conventions. Keep isolated capability probes outside the portal until the gate passes. No new service, router tree, or repository-root deployment change.

## Post-Design Constitution Recheck

The proposed fixture path remains within Principles I–VII and the static-first policy of VIII: the maintainer approved first-request static shell generation and recorded the generic native 404 as a justified per-request exception. The constitution is unchanged. Essential profile reuse and regeneration require implementation-level proof; global invalidation remains a separate production publication gate.

## Complexity Tracking

No constitutional violation or new custom abstraction is proposed. KV-only is the preferred fixture adapter because its local behavior fits the core page-work and search-query requirements with one native binding; Worker invocations and metered KV reads are accepted tradeoffs. Response Store's R2 and SQLite Durable Object are supported alternatives, but their added complexity and observed local behavior do not justify them for modest expected traffic. Future resource provisioning, retention, charges, and global consistency require authorized deployment review. Production publication safety remains gated.
