# Quickstart: Verify Static-First Rendering and Response Reuse

This is a validation guide for the **future implementation**. The app still has the pre-ISR route behavior today. Do not treat the commands below as passing evidence until the corresponding implementation and test harness exist. The proposed route behavior is in [plan.md](./plan.md), response obligations in [contracts/public-responses.md](./contracts/public-responses.md), and baseline measurements in `specs/004-nextjs-vinext-migration/quickstart.md`.

## 0. Capability gate before application edits

**G1 passed for beginning the application vertical slice.** Reuse the completed minimal KV-only versus Response Store workerd comparison and the isolated actual-portal KV build/start/search/404/build-version check in [capability-record.md](./capability-record.md) and [research.md](./research.md). The maintainer approved first-request static search generation with persistent reuse and the native generic 404's lightweight request-time render exception. Do not repeat equivalent adapter or 404 probes. The real organization and event routes have not yet been converted; V1/V2 must prove their actual cache behavior with independent page-load and render counts before broader migration or feature completion.

## 1. Prerequisites and clean build

Use the repository's pnpm 12.16.1 and locked dependencies. Run from the repository root. A clean checkout must have no generated `.next`, `dist`, or `.cloudflare` outputs before installation; preserve any existing uncommitted source work when testing the active tree. The baseline documents the copy-import option for a `/private/tmp` clone on another volume.

```sh
pnpm install --frozen-lockfile
pnpm --filter @civilportal/portal typecheck
pnpm --filter @civilportal/portal exec vinext check
pnpm --filter @civilportal/portal build
pnpm deploy:dry-run
```

Expected after implementation: typecheck passes; native Next.js Webpack and vinext/Vite builds pass; `vinext check` reports no unsupported route APIs; dry run validates the Worker, assets, and proposed cache bindings without upload or remote provisioning. Inspect the build output for route classification and any generated HTML/JSON artifact; a `Static` label alone is insufficient. The root `wrangler.jsonc` is the separate coming-soon website and must not be changed by this feature.

## 2. Route policy and native/Worker regression

A route-policy automated check must fail if any existing public page unexpectedly exports `getServerSideProps` or `getInitialProps` outside the documented native generic 404 exception, lacks a documented policy, or silently changes to a dynamic response. The expected route table is in `plan.md`; both detail pages should use empty `getStaticPaths` with blocking fallback, not an exhaustive fixture list.

```sh
pnpm --filter @civilportal/portal test
pnpm --filter @civilportal/portal test:e2e
PORTAL_PREVIEW=worker pnpm --filter @civilportal/portal test:e2e
```

Expected: all established tests pass in both native Next.js production preview and local workerd. The pre-ISR reference was 50 Vitest tests and 43 Playwright tests in each runtime. New tests may increase these counts. Check direct and refreshed routes, invalid slug/unknown route 404s, metadata, `noindex, nofollow`, no-JavaScript browse, query/history behavior, precise-geolocation privacy, keyboard/focus restoration, automated accessibility, 320 CSS pixel layout, calendar export, and Budapest day/DST hydration. Manual assistive-technology and formal conformance checks remain separate.

For ad hoc HTTP inspection, start one preview at a time:

```sh
pnpm --filter @civilportal/portal preview
```

Or run the local Worker preview:

```sh
pnpm --filter @civilportal/portal start:vinext
```

The native preview uses its printed address; workerd uses `http://127.0.0.1:4173`. Stop the first before starting the second if ports conflict. Representative paths are `/`, `/search?type=event`, `/o/kisteleki-kertbarat-kor`, `/e/kozossegi-kertnap`, and `/o/unknown`. Confirm status and HTML with `curl -i` and inspect a `/_next/static/` asset. Never use a 200 or unchanged HTML body alone as evidence of cache reuse.

## 3. Controlled cache lifecycle evidence

Use a dedicated local test harness with 2-second revalidation values and a controlled content revision/failure switch. Instrument **separate** counters for Worker request, page data loader, page render, cache entrypoint/edge read, backing-store read, and regeneration attempt/result where supported. Test-only counters may be logged or exposed through a private local harness; do not add them to public HTML or permanent production telemetry. Preserve local storage between restarts when testing persistence and record the exact restart mechanism.

| Sequence | Expected evidence |
|---|---|
| First eligible organization and event request | Blocking first generation; each returns 200 with correct metadata and one loader/render attempt. No exhaustive build enumeration. |
| Immediate repeat within interval | Same content; **zero additional page renders and zero page-level loads**. Record Worker invocation separately. |
| Edge copy absent, backing copy valid | No regeneration where the selected integration supports it; identify backing read independently of Worker/edge status. |
| Time passes beyond 2-second freshness | Document whether stale response is returned, when regeneration runs, and when new HTML and navigation JSON replace old content. No production-length wait. |
| Regeneration fails, then recovers | Record last-good stale response or error according to actual platform policy; no partial/private content and a later successful retry. |
| Concurrent initial and expired requests | Correct status/content for all; count duplicated work and report coordination scope. No exactly-once assertion. |
| Unknown slug repeated, then made eligible in one build version | First 404, repeated 404 within negative interval, then 200 after a post-interval request triggers successful regeneration or after supported invalidation; record observed staleness without claiming a hard bound. |
| Identical route with varied query parameters | Same public content and no user state. Verify native KV-only reuses the query-equivalent shell without extra page work or user state. |
| HTML followed by `/_next/data/<build-id>/...json`, and reverse | Correct status/props; after regeneration both representations converge on the intended content revision. |
| Worker restart/instance replacement | Check whether a valid persisted response avoids loader/render after replacement; distinguish retained local simulation state from remote durable storage. |
| New build/version | Verify cold namespace, new asset URLs, and absence of old-version content under new routes; record selected-store retention and version isolation. |
| Static asset request | Identify direct delivery without page render and, where observable, without application Worker invocation. |

Use the selected native KV adapter's supported cache diagnostics and narrow test-only counters. A `HIT` header alone is not evidence that page rendering and loading were skipped; measure those counts. Distinguish Worker invocation from page work. KV regional read caching and persistent backing cannot be globally characterized by a single local workerd process.

## 4. Invalidation and publication readiness

The isolated probe already exercised Pages Router `res.revalidate()` against subsequent visitor responses: KV-only refreshed locally; Response Store did not invalidate its visitor entry. Do not add a portal publishing endpoint merely to repeat this probe. KV eventual consistency means this local result is not a production publication guarantee.

A later authorized production publication proof must demonstrate targeted clearing of detail, homepage, related organization, and any listing/search/sitemap projections; prompt removal on unpublish/suspend/delete; negative-entry handling; and retry/reconciliation after failed invalidation. If those tests cannot pass, the production publication gate remains open regardless of fixture ISR results.

## 5. Artifact and deployment comparison

After implementation, inspect `.next/build-manifest.json`, vinext's Vite asset manifest, static import graphs, and representative `__NEXT_DATA__.props.pageProps` in both production previews. Compare the four route families with the raw/gzip initial-JavaScript and prop-byte figures in the final pre-ISR baseline. Complete catalog IDs must remain confined to search's async catalog chunks and absent from profile client graphs. Record differences; the baseline figures are samples, not fixed limits.

The local workerd preview may demonstrate response lifecycle with simulated KV storage. It cannot certify remote KV propagation, cross-instance persistence, deployed version behavior, multi-region concurrency, invalidation propagation, or billed usage. After **separate authorization** for a test deployment, repeat the lifecycle and collect Worker invocation, edge/cache, backing-store, render/load, and cost evidence there. Do not deploy or provision as part of this plan. The implementation report must label each acceptance result local, remote, or unverified and keep the production publication gate explicit.
