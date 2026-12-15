# Phase 0 Research: Static-First Rendering and Persistent Regeneration

**Date:** 2026-12-15

**Scope:** Installed dependency and source inspection, official documentation, and an isolated local workerd probe. No portal source, infrastructure, or deployed Worker was changed.

## Installed baseline and sources

The lockfile resolves Next.js 16.5.1, vinext 1.4.8, `@vinext/cloudflare` 1.5.1, `@cloudflare/vite-plugin` 2.0.1, `@cloudflare/workers-response-store` 1.2.1 (transitive), Vite 8.3.0, workerd 1.20261207.1, and `cf` 1.0.0. The portal uses Pages Router and the typed `cloudflare.config.ts`; root `wrangler.jsonc` belongs to the separate coming-soon site. The accepted architecture and pre-ISR results are in ADRs 0006–0009, Constitution 1.4.0, and `specs/004-nextjs-vinext-migration/quickstart.md`.

The main external references are the [vinext caching guide](https://vinext.dev/docs/guides/caching), [vinext Cloudflare deployment guide](https://vinext.dev/docs/deploying/cloudflare), [Next.js Pages Router ISR guide](https://nextjs.org/docs/pages/guides/incremental-static-regeneration), [Next.js `getStaticPaths` reference](https://nextjs.org/docs/pages/api-reference/functions/get-static-paths), [Cloudflare Workers Cache](https://developers.cloudflare.com/workers/cache/), [static assets](https://developers.cloudflare.com/workers/static-assets/binding/), [local development](https://developers.cloudflare.com/workers/local-development/), and the installed Response Store 1.2.1 README under `node_modules/.pnpm/@cloudflare+workers-response-store@1.2.1/node_modules/@cloudflare/workers-response-store/README.md`. Documentation establishes supported design, not deployed behavior in this account.

## Decision 1: Keep Pages Router static APIs

**Decision:** Plan `getStaticProps` with positive `revalidate` for the homepage and detail pages; use `getStaticPaths` with `paths: []` and `fallback: 'blocking'` for both detail families. Keep `/search` as a client-side search shell and `/404` as the native not-found page. No `getServerSideProps` remains on current public routes. Do not enumerate the catalog at build time.

**Rationale:** Native Next.js supports the expected blocking fallback and static HTML/JSON reuse. vinext 1.4.8 also implements these APIs. Its installed `dist/server/pages-page-data.js` calls `getStaticPaths` when a Worker request has no fresh or stale page entry, so the empty, constant path list avoids a catalog scan on misses. Existing selectors and minimal profile props remain intact.

**Alternatives considered:** `fallback: false` would prevent new profiles; `fallback: true` adds a loading shell and changes initial HTML; exhaustive fixture enumeration does not scale; per-request SSR violates the feature. None is selected.

## Decision 2: Provisional persistent cache choice

**Decision:** Use `responseStoreAdapter({ mode: 'self-contained' })` with its matching typed-config helper as the candidate for the fixture-backed implementation, **only after the native capability gate in the plan passes**. Keep existing `ASSETS` and `IMAGES` bindings and static-asset exclusions. Do not enable sharding, purge batching, a separate cache Worker, or custom adapters by default.

**Rationale:** The official guide says the adapter supports Pages Router, persists response bodies in R2, uses a SQLite Durable Object for revisions and claims, and serves hot entries through Workers Cache. A regional edge miss can fetch a valid R2 response without another page render. Self-contained mode adds bindings and a named cached entrypoint to the existing Worker rather than a second Worker and deploy step. It still requires a future R2 bucket; local emulation does not authorize or provision one remotely. Installed adapter source: `@vinext/cloudflare/dist/cache/response-store-adapter.js` and `cache/config.js`.

**Alternatives considered:** Workers Cache alone has no durable response backing; KV-only has eventual consistency and every lookup enters the Worker; Static Assets is read-only and cannot regenerate on-demand detail pages; service-binding Response Store adds a Worker and deployment coordination. A custom gateway, adapter, lock, or App Router migration is outside scope.

## Decision 3: Static generation is not yet equivalent across runtimes

**Finding:** Native Next.js builds `/` and `/search` with `getStaticProps`. Vinext's [deployment guide](https://vinext.dev/docs/deploying/cloudflare) says non-static-export prerender output is served on Cloudflare only by the Static Assets response adapter. Response Store is writable and fills its cache on a first Worker request, but this is request-time generation, even for a logically static shell. The isolated probe labeled an unchanging `/search` page `Static` in its build output, emitted no HTML snapshot, then logged one load and one render on its first local workerd request. Static Assets cannot also provide the required writable detail ISR through a single response adapter. Cloudflare cache warming can fill entries before visitor traffic, but is a deployed request, not build-time delivery, and cannot be used on a first deployment.

**Decision:** Do not claim that Response Store alone meets the specification's build-time-static/no-request-render acceptance for `/search` or static 404. Treat strict build-time delivery in the Worker as an **open compatibility gate**. Planning may describe staged warming as an operational mitigation, but it does not close that gate. Continue only with a documented native solution or maintainer-approved specification/architecture adjustment; do not add a custom route gateway. The isolated probe's first-request result is recorded below.

## Decision 4: Time-based freshness and stale behavior

**Decision:** Use finite, route-specific intervals in the fixture proof of concept: homepage 15 minutes, organization detail 60 minutes, event detail 15 minutes, and negative entity result 60 seconds where supported. Search shell and native 404 remain build-version snapshots. Test with separate 2-second intervals; do not change production values to make tests fast.

**Rationale:** Homepage and events have calendar-day and time-sensitive presentation; organizations change less often. On-demand regeneration bounds repeated page CPU on hot routes, while a short negative interval allows a newly published slug to appear soon. These values are proof-of-concept freshness bounds, not production suspension guarantees. ISR is traffic-triggered, so the interval is not a promise of proactive update at its exact end.

**Alternatives considered:** Infinite freshness would prevent fixture changes within a version; very short production intervals would consume CPU; long negative caching would delay new profiles. Content-driven invalidation would be preferred for production but is not yet supported for this Pages Router/Response Store combination.

## Decision 5: Pages Router content-driven invalidation is a production gate

**Finding:** The [vinext caching guide](https://vinext.dev/docs/guides/caching#which-pages-router-pages-are-cached) explicitly states that `res.revalidate()` can complete without invalidating Response Store page responses. Installed `vinext/dist/server/pages-revalidate.js` shows the Pages request and CDN-tag path, but it does not establish working Response Store invalidation. Do not substitute App Router `revalidatePath()` or call the store's internal purge API from application code.

**Decision:** Do not add a publication endpoint or claim publish/unpublish/suspend/delete synchronization. Document affected detail and dependent homepage routes, test `res.revalidate()` only in an isolated proof or later authorized environment, and leave production publication safety unresolved until an upstream-supported Pages solution is demonstrated. Bounded periodic refresh is for fixtures only.

**Alternatives considered:** Time-only regeneration as a production publication safety mechanism is insufficient; custom invalidation plumbing requires separate review and approval; migration to App Router is excluded.

## Decision 6: Cache identities and response consistency

**Finding:** Pages Router Response Store and Workers Cache keys retain query strings, including queries on a static search shell. The installed Response Store README defines identity as pathname plus query. The vinext response adapter hashes a full URL; a separate outer response entry exists for HTML and `/_next/data/` navigation JSON. Vinext's inner Pages ISR value groups HTML and page data, but outer edge entries may be at different freshness states.

**Decision:** Preserve existing query URLs and measure fragmentation; do not claim query-free reuse or add URL rewriting. Verify that HTML and navigation JSON each have correct status, metadata/props, generation count, and eventual consistency after expiration. If one representation remains stale beyond its documented bound or discloses a superseded state, treat it as a gate, not a passing test.

**Alternatives considered:** Rewriting or dropping query strings could break search state; a custom canonical cache-key gateway conflicts with scope. Search query fragmentation is an explicit native limitation pending upstream support.

## Decision 7: Negative cache, concurrency, failures, and versions

**Decision:** Return `{ notFound: true, revalidate: 60 }` for unknown fixture slugs if local Worker and native tests confirm the 404 and bounded retry. Exercise concurrent misses and regeneration with observable counts but do not require globally exactly-once rendering. Test stale delivery and failure recovery with controlled probe failures. Treat each Worker build version as a separate cache namespace.

**Rationale:** Response Store 1.2.1 documents regeneration claims, revision fencing, stale reads, and R2-backed persistence. Edge copy and backing entry can diverge temporarily during update or purge failures. A new application version starts cold; old R2 objects remain for rollback, with no automatic cross-version garbage collection. Avoid operational cleanup automation in this feature; document future cost and retention review before a live deployment.

**Alternatives considered:** Disabled negative caching would retry every unknown slug; indefinite negative caching blocks later publication. Distributed locks and exactly-once claims are unnecessary and excluded.

## Decision 8: Direct asset routing and observability

**Decision:** Keep the existing `runWorkerFirst` exclusions for `/_next/static/*` and nested equivalents, and verify an asset request is served without a page render. Distinguish application Worker invocation, cached named-entrypoint/edge hit, persistent R2 read, page rendering, and page-level loading. Use narrow test-only counters or fixture instrumentation and supported cache status diagnostics; do not add permanent telemetry solely for this proof.

**Rationale:** [Cloudflare static asset routing](https://developers.cloudflare.com/workers/static-assets/binding/) can bypass Worker execution for matching files. The Response Store protocol headers identify backing-store reads while `CF-Cache-Status` identifies the regional edge; an adapter may remove those headers, so inspect supported preview logs or test-only entrypoint probes rather than assuming every response exposes them. A Worker invocation is not a page render. Local Miniflare substitutes purge for `ctx.cache.invalidate()` and cannot demonstrate global regions or deployed version metadata.

**Alternatives considered:** Response-time-only and HTTP-status-only tests cannot prove zero renders or persistent reuse. Permanent logging adds cost and privacy risk without feature value.

## Isolated local proof of concept

A throwaway Pages Router app under `/private/tmp/civil-isr-poc.HCfH5C` used the installed vinext 1.4.8, Cloudflare adapter 1.5.1, self-contained Response Store, `getStaticPaths: { paths: [], fallback: 'blocking' }`, and a 2-second `getStaticProps` interval. `vite build` passed; local workerd served the built Worker. The first valid profile request returned 200 and a cache MISS, with one `getStaticProps` load and one page render. Its immediate repeat was a HIT with the same content and zero additional loads or renders. A missing slug returned 404 MISS, then 404 HIT. Adding `?x=1` to an otherwise identical valid URL caused another MISS and render. An unchanging `/search` page was marked `Static` by the build but not rendered then; its first workerd request logged one load and one render and its second request was a HIT. Local port access required sandbox approval; no portal file, deployment, or remote resource was changed.

This probe proves only **local** on-demand generation, reuse, negative caching, and query fragmentation in the minimal app. It has not yet proved restart persistence, separate edge-vs-R2 behavior, expiration/regeneration, failure, concurrency, HTML/JSON consistency, or production Cloudflare operation. Those remain explicit pre-implementation and implementation verification gates in `plan.md` and `quickstart.md`.

| Probe step | Local result | Additional target-page load/render calls |
|---|---|---:|
| `vite build` for no-revalidate `/search` | Marked `Static`; no HTML asset or build-time load/render observed | 0 / 0 |
| First `GET /search` in fresh workerd | Response Store MISS | 1 / 1 |
| Immediate second `GET /search` | HIT, same content | 0 / 0 |
| First then second `GET /item/a` | 200 MISS then HIT | 1 / 1, then 0 / 0 |
| First then second `GET /item/missing` | 404 MISS then HIT | 1 / 0, then 0 / 0 |
| `GET /item/a?x=1` after `/item/a` | Separate MISS despite equivalent content | 1 / 1 |
