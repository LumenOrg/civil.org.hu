# Quickstart: Verify Static-First Rendering and Response Reuse

This is a validation guide for the **future implementation**. The app still has the pre-ISR route behavior today. Do not treat the commands below as passing evidence until the corresponding implementation and test harness exist. The proposed route behavior is in [plan.md](./plan.md), response obligations in [contracts/public-responses.md](./contracts/public-responses.md), and baseline measurements in `specs/004-nextjs-vinext-migration/quickstart.md`.

## 0. Capability gate before application edits

Use an isolated Pages Router probe, not the portal, with the installed vinext 1.4.8, `@vinext/cloudflare` 1.5.1, and self-contained Response Store. Count build-time and first-request `getStaticProps`/page render calls for a no-revalidate static shell. Verify the generated build actually contains the shell and the deployed Worker serves it without a first-request render. The 2026-12-15 temp probe **failed this strict requirement**: build labeled `/search` static but generated no HTML; the first local workerd request ran one load and render. Native Next.js build-time generation does not establish Worker delivery. Find a documented native solution or stop and request a maintainer decision; warming is not a build-time proof.

Use the same isolated probe for positive/negative on-demand entries, short interval expiration, stale delivery, failure, concurrency, HTML/JSON, query identities, and `res.revalidate()`. The last call's successful HTTP result is not proof of page invalidation. Do not add a publishing endpoint to the portal for this probe.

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

A route-policy automated check must fail if any existing public page unexpectedly exports `getServerSideProps` or `getInitialProps`, lacks a documented policy, or silently changes to a dynamic response. The expected route table is in `plan.md`; both detail pages should use empty `getStaticPaths` with blocking fallback, not an exhaustive fixture list.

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
| Unknown slug repeated, then made eligible in one build version | First 404, repeated 404 within negative interval, then 200 within the documented bound or after a supported invalidation. |
| Identical route with varied query parameters | Same public content and no user state. Record separate cache keys/misses currently observed with Response Store rather than claiming deduplication. |
| HTML followed by `/_next/data/<build-id>/...json`, and reverse | Correct status/props; after regeneration both representations converge on the intended content revision. |
| Worker restart/instance replacement | Check whether a valid persisted response avoids loader/render after replacement; distinguish retained local simulation state from remote durable storage. |
| New build/version | Verify cold namespace, new asset URLs, and absence of old-version content under new routes; record old R2 retention as an operational issue. |
| Static asset request | Identify direct delivery without page render and, where observable, without application Worker invocation. |

Use official Response Store protocol diagnostics and `CF-Cache-Status` only if they are available at the selected layer; the adapter may consume internal headers. If they are absent, use supported local diagnostics or test-only instrumentation and mark unobservable distinctions unverified. Read the installed Response Store README and [Cloudflare Workers Cache documentation](https://developers.cloudflare.com/workers/cache/) before interpreting a `HIT` header. A regional edge hit and persistent backing-store hit are different events.

## 4. Invalidation and publication readiness

In the isolated harness, exercise a Pages Router `res.revalidate()` call and compare **subsequent visitor HTML and navigation JSON**, not only the API response. The installed [vinext guide](https://vinext.dev/docs/guides/caching#which-pages-router-pages-are-cached) says it does not invalidate Response Store page responses. Record that limitation and do not claim a production publication flow. No live publish, unpublish, delete, suspend, or search-index synchronization exists in the fixture app.

A later authorized production publication proof must demonstrate targeted clearing of detail, homepage, related organization, and any listing/search/sitemap projections; prompt removal on unpublish/suspend/delete; negative-entry handling; and retry/reconciliation after failed invalidation. If those tests cannot pass, the production publication gate remains open regardless of fixture ISR results.

## 5. Artifact and deployment comparison

After implementation, inspect `.next/build-manifest.json`, vinext's Vite asset manifest, static import graphs, and representative `__NEXT_DATA__.props.pageProps` in both production previews. Compare the four route families with the raw/gzip initial-JavaScript and prop-byte figures in the final pre-ISR baseline. Complete catalog IDs must remain confined to search's async catalog chunks and absent from profile client graphs. Record differences; the baseline figures are samples, not fixed limits.

The local workerd preview may demonstrate response lifecycle with simulated R2/DO. It cannot certify remote regional edge misses, cross-instance persistence, deployed version metadata, multi-region concurrency, purge propagation, or billed usage. After **separate authorization** for a test deployment, repeat the lifecycle and collect Worker invocation, edge/cache, backing-store, render/load, and cost evidence there. Do not deploy or provision as part of this plan. The implementation report must label each acceptance result local, remote, or unverified and keep the production publication gate explicit.
