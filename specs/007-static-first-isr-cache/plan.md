# Implementation Plan: Static-First Rendering and Persistent Regeneration

**Branch**: `feature/isr` | **Date**: 2026-12-15 | **Spec**: [spec.md](./spec.md)

**Input**: Approved feature specification in `specs/007-static-first-isr-cache/spec.md`.

## Summary

Retain the Pages Router and existing fixture-backed page selectors. Convert homepage and profile routes to standard static/ISR APIs, keep search and native 404 static in route semantics, and use vinext's self-contained Workers Response Store as the **provisional** persistent cache choice. The installed integration passed an isolated local on-demand reuse probe. Before broader portal changes, close the native capability gate below: with this adapter, vinext 1.4.8 labeled a no-revalidate page static but rendered it on the first Worker request, which does not meet the specification's literal build-time search-shell contract. Pages Router `res.revalidate()` also cannot invalidate stored Response Store page responses, so production publication remains gated even if fixture ISR is implemented. No deployment, resource creation, router migration, or custom cache layer is in this plan.

## Technical Context

**Language/Version**: TypeScript 6.0.3; Node.js 24.19.0 in the verified baseline; Next.js 16.5.1 Pages Router.

**Primary Dependencies**: React 19.3.1, IBM Carbon React 1.119.0, vinext 1.4.8, `@vinext/cloudflare` 1.5.1, `@cloudflare/vite-plugin` 2.0.1, Vite 8.3.0, `cf` 1.0.0; transitive Workers Response Store 1.2.1. Use the existing pnpm 12.16.1 workspace and lockfile. No new application dependency is planned.

**Storage**: Existing static TypeScript fixtures for public content. Candidate cache uses Workers Cache for regional hot responses, R2 for persistent response bodies, and a SQLite Durable Object for revisions and regeneration coordination. No production content database.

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
| IV. Narrow, sustainable architecture | Keep Pages Router, fixtures, existing selectors, minimal props, and no new custom service. | Pass in design. Native R2/DO bindings are required by the selected supported cache and need future cost review. |
| V. Evidence-led delivery | Verify local workerd counts, native compatibility, and later deployed persistence/edge behavior separately. | Pass in method; remote evidence remains open. |
| VI. Carbon-first UI | No UI redesign or custom control. | Pass. |
| VII. Brief ADR | Add a short dated ADR when a cache strategy is actually adopted after the capability gate. | Planned; no premature Accepted ADR. |
| VIII. Static-first rendering | ISR/static route policy, persistent reuse, deterministic snapshots, no per-request SSR; native cache proof first. | **Conditional**: local probe proves profile reuse; literal build-time search delivery remains unresolved. Do not start broad implementation or claim compliance until resolved. |
| Governance | Do not amend the constitution or silently waive publication safety. | Pass. Any architectural deviation needs maintainer approval. |

**Gate decision:** No constitutional exception is proposed. The feature specification's strict build-time search-shell acceptance is **not met by the observed Response Store configuration**. A supported native solution must be demonstrated first. If none exists, stop and request a separate maintainer decision about the specification or architecture; do not implement a workaround under this plan. The production invalidation gap is already an explicitly allowed unresolved publication gate for the fixture proof of concept, not a production waiver.

## Phase 0: Research Findings and Capability Gate

The detailed evidence, source links, alternatives, and temp proof are in [research.md](./research.md). The installed adapter supports local Pages Router blocking fallback, successful response reuse, and negative caching. It does not yet prove distributed persistence, regional edge reuse, regeneration lifecycle, or HTML/navigation-data consistency. Official vinext documentation identifies current `res.revalidate()` and query-key limits.

Before converting the application routes:

1. Reproduce the isolated `/search` no-revalidate result and test any **documented native** way to serve its build-time snapshot while retaining Response Store for detail ISR. Inspect generated assets and count both build-time and first-request loader/render executions. Cache warming may be evaluated for visitor-facing cold starts, but does not count as build-time generation. If no native approach satisfies the spec, stop broader implementation and record the conflict for maintainer decision.
2. In the same throwaway Pages Router/workerd harness, exercise a 2-second detail interval and controlled content version: cold miss, fresh hit, stale response, successful replacement, failure/retry, and concurrent first/expired requests. Record loader and render counts, status, content version, and any store/edge diagnostics. Do not infer cross-region behavior from local workerd.
3. Exercise invalid slug 404 then simulated availability within one build version, with a 2-second negative interval. Compare direct HTML and `/_next/data/<build-id>/...json` for the same route through regeneration. Confirm the adapter's query-string behavior and an asset request.
4. Check whether a Pages Router API route's `res.revalidate()` actually changes both stored response forms. This must remain a *test-only isolated route*; a successful return alone is not evidence. The official documentation predicts failure for Response Store. Do not add a production API route merely to repeat a known unsupported capability.
5. Keep the specific findings as a gate record: observed, unsupported, or remote-only. A failed gate does not authorize custom caching, changing router, or relaxing the spec.

## Phase 1: Design and Route Policy

The table is the proposed **fixture-backed** policy. Intervals are production configuration candidates, not test waits and not guarantees of prompt suspension removal. `getStaticProps`'s `revalidate` value is in seconds; test probes use 2 seconds. On-demand generation is traffic-driven. All proposed Worker behavior is conditional on the Phase 0 native capability gate.

| Route / category | Strategy and initial generation | Freshness | Invalidation/dependencies | Known caveat |
|---|---|---:|---|---|
| `/` homepage | `getStaticProps` ISR; native Next.js builds a snapshot. | 900 s | Future publish/update/unpublish of featured org/event, event-day grouping, news; refresh `/`. | Response Store Worker cold request currently renders; strict build-time behavior needs gate. |
| `/search` | `getStaticProps` static shell; client-side criteria and geolocation. | Build version | Fixture catalog/search bundle changes through a new build, not per-query page generation. | Response Store first request renders in probe; query variants make separate entries. Strict static-shell gate. |
| `/o/[slug]` | `getStaticPaths: { paths: [], fallback: 'blocking' }` plus `getStaticProps`; generate eligible slug on demand. | 3600 s | Future org own changes, suspension/deletion; related event changes affect organization archive; home if featured. | `getStaticPaths` runs on cache miss in vinext; keep constant and cheap. Publication invalidation unsupported. |
| `/e/[slug]` | Same blocking on-demand pattern; keep narrow event props. | 900 s | Future event changes, suspension/deletion; related organization pages and home if featured. | Publication invalidation unsupported. |
| Invalid entity slug | `{ notFound: true, revalidate: 60 }` from detail loader, subject to runtime proof. | 60 s | Newly published slug needs negative entry expiry or working targeted invalidation. | 404 cached locally; later-availability behavior still unproven. |
| Unknown URL / `/404` | Native static 404; no catch-all SSR. | Build version | New route deployment supersedes it. | Verify build-time Worker delivery separately. |
| `/_next/data/<build-id>/...json` | Corresponding Pages route data. | Corresponding route | Same content transition as HTML. | Outer response keys are separate; consistency must be measured. |
| `/_next/static/*`, nested variant | Existing direct Cloudflare asset delivery. | Versioned immutable asset | New build publishes new asset URLs. | Verify Worker bypass in target deployment. |
| Future info/legal | Build-time static. | Build version | New build unless future content source changes. | Policy only; no route added. |
| Future listings/sitemap | Static or ISR according to content freshness. | Decide with future feature | Dependent entity publication changes. | Policy only. |
| Future administration/user-specific | Dedicated client application or justified isolated dynamic route. | No shared public cache | Per-user permissions and publication workflow. | Policy only. |

**Why these intervals:** The homepage and event pages have time-sensitive public grouping and use 15-minute bounds; organization profiles are less time-sensitive and use one hour to reduce repeated generation; negative entries use one minute to limit newly published slug delay in this fixture demonstration. These intervals are *not* production safety limits. If future publication requires immediate removal, upstream-supported targeted invalidation and reconciliation must be demonstrated; otherwise production publication cannot launch.

**Application changes after gate:** Add small named freshness constants if needed to keep tests and route policy aligned; change only the existing page data-function exports/return values; preserve selectors, props, and date snapshots. Add the supported adapter to `apps/portal/vite.config.ts` and matching self-contained helper to `apps/portal/cloudflare.config.ts`, retaining the existing image optimizer, `ASSETS`/`IMAGES`, and `runWorkerFirst` exclusions. Do not run `vinext init` over the custom config. Add a source-level or build-manifest route-policy test rejecting `getServerSideProps`/`getInitialProps` on public routes unless explicitly allowed. Add narrow cache-lifecycle test instrumentation outside visitor-facing output. Update `apps/portal/README.md` and an implementation verification record, then add a brief ADR with the adopted decision and limitations.

**No content schema migration:** The catalog remains validated TypeScript fixtures. `data-model.md` describes cache and policy state conceptually; no database or application storage model is introduced.

## Verification Strategy

The runnable sequence and expected evidence are in [quickstart.md](./quickstart.md), and HTTP/Pages navigation obligations in [contracts/public-responses.md](./contracts/public-responses.md). Treat each result as local, deployed, or unverified. A 200 response or a fast response is insufficient cache evidence.

- Count `getStaticProps` calls and page component renders independently in a controlled probe; count any page-specific catalog selection/data load separately. A fresh hit must add zero to all page-level counts. Observe Worker invocation and named cache entrypoint/edge status separately where exposed.
- Use Response Store diagnostic headers or platform logs for R2 versus regional edge behavior, recognizing that vinext may strip internal headers. Do not infer a persistent hit from an identical body. Restart/replace the Worker and test re-use with an explicitly persistent local state where possible; reserve actual multi-instance and cross-region claims for an authorized remote deployment.
- Capture cold and repeated direct HTML; discover the generated build ID and request its `/_next/data/` counterpart; compare status, props/content version, and regeneration timing. Repeat with a query variant and invalid slug.
- Use a controlled failure after one successful generation; check last good content, retry, and recovery. Send parallel cold and expired requests; record duplicate work and correctness, not exactly-once assumptions.
- Run all 50 existing Vitest and 43 Playwright checks against both native production preview and local workerd, plus `typecheck`, `vinext check`, dual build, and `deploy:dry-run`. These baseline counts may increase as tests are added. Check no-JavaScript content, keyboard and automated accessibility, metadata/status, search/geolocation, calendar, day-boundary hydration, and static assets.
- Inspect `.next` and vinext manifests and representative serialized props against the four route-family byte figures in `specs/004-nextjs-vinext-migration/quickstart.md`. A complete catalog in a profile graph is a regression. Record page-prop and initial-JS byte changes with reasons, without treating prior samples as fixed budgets.
- Before production publication, separately verify targeted invalidation for publish, update, unpublish, delete, suspend, dependent homepage/organization content, and search projections; test failed invalidation repair. Also verify regional edge propagation, version skew, R2 retention/cleanup, and operating cost in an authorized deployment. These checks are outside the fixture feature and cannot be marked complete locally.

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

`tasks.md` belongs to the later `$speckit-tasks` phase and is not generated here. A brief `docs/adr/0010-...md` is an implementation deliverable **after** the capability gate and decision; no decision is marked Accepted during planning.

### Source Code (repository root)

```text
apps/portal/
├── pages/
│   ├── index.tsx             # homepage snapshot; proposed ISR
│   ├── search.tsx            # static client-search shell
│   ├── 404.tsx               # native static not-found page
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

The proposed fixture path remains within Principles I–VII and the static-first policy of VIII **if** native Worker compatibility is proven and production publication remains gated. The strict build-time search requirement presently fails in the preferred adapter's observed local behavior. This is a specification acceptance conflict, not permission for a hidden workaround. Phase 1 artifacts therefore describe a conditional design; broader implementation cannot proceed under this plan until that gate is resolved. No Constitution amendment or exception is requested.

## Complexity Tracking

No constitutional violation or new custom abstraction is proposed. The Response Store's R2 and SQLite Durable Object are native dependencies of the selected supported cache, not a bespoke caching layer. Their future provisioning, storage retention, and charges require an authorized deployment and operational review. The strict build-time delivery conflict and production invalidation limit are tracked as gates rather than justified away.
