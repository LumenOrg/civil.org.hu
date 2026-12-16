# Static-first ISR verification

The [final acceptance verdict](#t040--final-acceptance-2026-12-16) follows the capability, lifecycle, regression, and packaging results.

## Organization ISR vertical slice — 2026-12-15

**T014 verdict: PASS for the local organization slice.** The later V1 and V2 results are recorded below.

## Implementation and checks

- The approved native KV-only adapter is configured in the portal's vinext and Cloudflare config. Existing `ASSETS`, `IMAGES`, and `runWorkerFirst` exclusions remain.
- `/o/[slug]` uses empty `getStaticPaths` with blocking fallback. Eligible profiles return the existing narrow props with `revalidate: 3600`; missing profiles return `notFound` with `revalidate: 60`. The test runner stages a 2-second interval in a temporary app copy for focused expiry checks.
- `rendering-policy.test.ts` failed against the pre-conversion organization `getServerSideProps` export (5 passed, 1 failed), then passed after conversion (6 passed). It documents the current event SSR and homepage freshness transitions as T019 and T016.
- `pnpm --filter @civilportal/portal build` passed typecheck and both production builds. Native classified `/o/[slug]` as SSG and vinext classified it as ISR. V2 explains the vinext summary's `(60s)` label and records the positive 3600-second runtime policy.
- Focused `tests/isr-organization.spec.ts` passed **1/1** against native production preview and **1/1** against local workerd, rebuilding each runtime for the test. The local-only probe requires `ISR_PROBE_TOKEN`; unauthenticated probe requests returned 404 in both previews.

| Runtime | Cold load/render | Fresh-hit additional load/render | After controlled 2-second interval | Other assertions |
|---|---:|---:|---:|---|
| Native Next.js preview | 1 / 1 | 0 / 0 | total 2 / 2 | 200 HTML, title/metadata, Pages JSON props, browser navigation/hydration, invalid slug 404 |
| Local workerd with KV | 1 / 1 | 0 / 0 | total 2 / 2 | Same assertions; first route generated on demand and fresh response reused |

The focused test compares the first and immediate repeated HTML, reads the active build ID and `/_next/data/` route JSON, checks organization and reference-day props, then observes a second loader and server render after retry eligibility. Browser navigation from the homepage showed the expected heading with no `pageerror`. The missing organization returned the established 404 presentation.

## Limits

T014 measured the organization slice in single-process local previews. V1 and the final local run cover retained storage and new-build isolation. V3 covers failed and concurrent regeneration. The final local run covers both full browser suites. V5 records the outstanding remote checks.

## V1 — organization, homepage, and static routes (T015–T017)

**V1 PASS in local native and workerd previews.** The dedicated ISR tests run separately from ordinary Playwright tests. `playwright.config.ts` excludes `isr-*.spec.ts` by default; `node scripts/run-isr-tests.mjs ...` now copies the app to a temporary directory, stages a token-protected probe API and short revalidation values there, and removes that copy after the run. Counter resets are only measurements: a new build ID and a dedicated run establish a cold on-demand detail entry. The normal Worker build has no probe route or token binding. The production route returns remain 3600 seconds for organizations, 900 for homepage/events, and 60 for missing detail slugs.

Run one ISR spec per build from `apps/portal`, for example `PORTAL_PREVIEW=worker node scripts/run-isr-tests.mjs tests/isr-event.spec.ts`. For the retained-storage/new-version check, use `PORTAL_PREVIEW=worker PORTAL_ISR_VERSION_TEST=1 node scripts/run-isr-tests.mjs tests/isr-organization.spec.ts --grep 'replacement preview'`. Omit `PORTAL_PREVIEW=worker` for native preview. Preview processes still share port 4173, so run them one at a time.

- Organization: the existing focused test passed 1/1 in native preview and 1/1 in local workerd after a fresh build. The valid route recorded 1 load/1 render on first generation, 0/0 additional work on a fresh HTML and navigation-data hit, and totals of 2/2 after the test-only two-second interval. Metadata, hydration, browser navigation, JSON props, and invalid-slug 404 remained correct.
- Retained KV: the organization-specific Worker check passed 1/1. `/o/kisteleki-kertbarat-kor` generated with 1 load/1 render; a second local preview process and its stop/start each served the same build ID with 0/0 local loads/renders from the retained `.cloudflare/state` KV. A subsequent vinext build produced a different build ID and generated this route with 1/1 work despite the retained state. This is local simulated storage evidence, not a remote cross-instance or region guarantee.
- Homepage: `index.tsx` now returns `revalidate: 900` with its existing selectors and prop shape. The focused homepage test passed 1/1 in each runtime, checking the initial featured/browse content, a post-interval +1 load/+1 render, and a following fresh response with +0/+0 work. Workerd may serve a build-seeded homepage snapshot: one initial diagnostic reset yielded 0/0 server counts, so the test measures deltas instead of treating reset counters as proof of a cold entry. A normal-build local Worker first response was 200 `MISS` with `s-maxage=900`. The established `hub.spec.ts` passed 2/2 in each runtime. V3 records the controlled content-revision test.
- Search and shell: `static-routes.spec.ts` passed 2/2 in each runtime. In a fresh local Worker build, the first queried `/search` returned `X-Vinext-Cache: MISS`, and an equivalent query returned `HIT` with identical public HTML. Client-side criteria/results still worked. `/404` and unmatched top-level/nested paths returned 404, and a generated `/_next/static/` asset returned 200. The earlier G1 probe remains the count evidence for the approved native generic 404 render exception; these application checks verify status/presentation, not Worker-bypass counts for assets.

## V2 — event profiles (T018–T020)

**V2 PASS in local native and workerd previews.** Before migration, `isr-event.spec.ts` failed against event SSR as intended: the immediate repeat increased counts from 1/1 to 2/2. `/e/[slug]` now uses empty `getStaticPaths` with blocking fallback and `getStaticProps` with 900-second positive and 60-second negative retry eligibility. It retains the existing event, organizer, co-host, contributor, calendar, metadata, and reference-day selection boundaries; `CalendarExport` remains a client-only dynamic import.

- Event: the focused test passed 1/1 in native and 1/1 in workerd. First generation recorded 1 load/1 render; the immediate HTML and `/_next/data/` requests added 0/0. Initial title, Open Graph description, noindex, browser navigation/hydration, event JSON props, reference day, and invalid-event 404 passed.
- Organization: the focused native and workerd tests passed again after event migration, with first 1/1, fresh +0/+0, and test-only regeneration total 2/2. No detail path list is enumerated at build time.
- A normal vinext build passed without the staged probe; `GET /api/__isr-probe` returned 404. Its static client import graph contained zero fixture organization/event IDs in the organization and event route chunks (7 and 6 static chunks respectively); the event route retains only the existing `CalendarExport` direct dynamic import. Native route and `_app` build-manifest chunks likewise contained no fixture catalog ID sentinels. V4 and the final local run record the artifact-size comparison.
- The vinext summary prints `(60s)` for both detail routes because its source-report scanner takes the first `getStaticProps` return branch, which is the negative 404 result. Installed `pages-page-data.js` resolves revalidation from each actual result for cache writes. A normal-build local Worker response confirmed valid organization `s-maxage=3600`, valid event `s-maxage=900`, and missing organization `s-maxage=60`; each first response was a cache `MISS`. The summary mismatch is diagnostic only; no runtime fix was needed.

Checks at this checkpoint: typecheck passed; `vinext check` reported 8 supported, 0 issues; Vitest passed 56/56 (including route policy 6/6); normal native Webpack and vinext builds passed; focused native and Worker Playwright runs above passed. The `pnpm` launcher could not verify its registry signature in this environment, so these checks used the installed project binaries without changing dependencies or the lockfile. The final local run records the frozen installation, full suites, and packaging dry run.

## V3 — controlled fixture freshness and publication boundary (T021–T025)

**V3 PASS for time-based fixture ISR in local previews; production publication remains BLOCKED.** The V3 tests run against a temporary copy of the portal. The runner stages the token-protected probe route, mutable fixture revisions, and two-second positive/negative intervals there, builds into that copy's `.next`, `dist`, and `.cloudflare` directories, and removes the copy afterward. It does not edit the primary application tree or place instrumented artifacts in its production output directories. Production return values remain 3600 seconds for organizations, 900 for events/home, and 60 for missing detail slugs. The `rendering-policy.test.ts` policy check passed 6/6. The ordinary `static-routes.spec.ts` now accepts an already-warm first search response and still requires the equivalent-query response to be a HIT with identical HTML. Date-sensitive focused browser navigation uses the fixed fixture clock.

The focused `isr-freshness.spec.ts` passed **2/2 in local workerd/KV and 2/2 in native Next.js preview**. A valid organization first generated with 1 load/1 render and a fresh repeat added 0/0. After its two-second interval, a forced loader failure served the last-good 200 HTML; the failed attempt raised loads to 2 while renders stayed 1. Clearing the failure allowed revision V2 to replace the response: 3 loads/2 renders in both runtimes. HTML and Pages navigation JSON then carried the same V2 organization name and 200 status. The failed regeneration emitted expected preview error logs; it did not expose a partial revision in the tested response.

Eight parallel cold requests to a second organization all returned 200 and identical content. **Native measured 1 load/1 render; local workerd measured 8/8.** An immediate fresh request added 0/0 in both. Eight parallel expired requests all returned valid old or new content; after replacement, native totals were 2/2 and workerd totals were 9/9. These are local counts for this run, not an exactly-once or distributed coordination promise. The workerd cold duplication is a concrete reason to keep the global exactly-once question out of this feature.

The dependent-route case changed a featured event and its organizer in one running build version. Event HTML/JSON showed the revised event and organizer; organization HTML/JSON showed the revised organization and hosted event; homepage HTML/JSON showed both. Each affected entry ended at 2 loads/2 renders in both previews after its controlled interval. An unrelated organization remained at 1/1 and retained its original HTML on an immediate request after the fixture change. This proves eventual local convergence after requests trigger regeneration; it does not prove atomic simultaneous replacement of independently cached routes.

The `isr-negative.spec.ts` same-version publication fixture passed **1/1 in workerd and 1/1 in native**. An unknown organization returned 404 with 1 loader attempt/0 profile renders; a fresh repeat and an immediate post-publication request remained cached 404 with no further loader work. After the controlled two-second retry interval and a triggering request, it became 200 with matching HTML/JSON organization name and totals of 2 loads/1 render. Observed time from test publication to first 200 was **2249 ms in workerd** and **2243 ms in native**. The production route's 60-second negative setting is checked by the route-policy test; the local run substituted two seconds to exercise retry eligibility. Neither interval is a hard visibility bound: no request, failed regeneration, and remote KV propagation can extend staleness.

Checks in this V3 pass: portal `tsc --noEmit` passed; `vitest run src/rendering-policy.test.ts` passed 6/6; the two V3 specs passed 3/3 tests in each of native and workerd previews. The existing organization, event, and homepage focused ISR checks passed 1/1 each on workerd through the temporary-copy runner; the existing retained-KV/replacement-preview/new-build check passed 1/1 there as well. The ordinary workerd `static-routes.spec.ts` passed 2/2. `git diff --check` passed, and the primary app has no staged probe API or scenario module. The final local run below records the full browser suites.

| Behavior | Demonstrated here or earlier | Unsupported or still unverified |
|---|---|---|
| Negative entries | Local 404 reuse, same-version eligibility change, eventual 200 and matching HTML/JSON after a triggered retry. | Immediate publication visibility or a 60-second maximum. |
| Stale and failure | Local last-good 200 during failed regeneration, followed by V2 recovery with measured load/render counts. | A maximum stale duration under failures or across regions. |
| Concurrency | Correct local cold/expired statuses and content with the measured native/Worker count differences above. | Global exactly-once regeneration and cross-isolate or cross-region coordination. |
| Regional edge miss | The native KV-only integration and local workerd are configured; V1 measured fresh page-work reuse. | A regional edge MISS with independently proven persistent backing HIT; no multi-region request path was available locally. |
| Persistent reuse | V1 retained local `.cloudflare/state` KV across a replacement preview and stop/start with 0/0 new page work. | Remote persistence, eviction, and cross-instance visibility. |
| Version changes | V1 new local build ID caused a cold detail entry and 1/1 work despite retained local state. | Deployed version skew or global old-entry retirement. |
| Query fragmentation | V1 local `/search` equivalent queries shared HTML; the second query was a Worker HIT. The isolated adapter probe also found KV pathname reuse. | Query behavior across remote regions and changing platform versions. |

### Publication dependencies and safety gate

The dependency graph in [data-model.md](./data-model.md#publication-dependency-graph-for-future-production) requires targeted refresh beyond the changed detail page. The isolated local KV `res.revalidate()` probe in [research.md](./research.md#decision-5-pages-router-content-driven-invalidation-is-a-production-gate) changed the next visitor response; it did not establish cross-region invalidation. The current fixture app has no production publish, webhook, database, or reconciliation flow.

| Future content transition | Public routes and projections that must be refreshed or removed |
|---|---|
| Organization publish/update | `/o/{slug}`, homepage browse index and featured section when applicable, event pages showing its name/link, and future listing/search/sitemap projections; a formerly unknown slug also has a negative 404 entry. |
| Organization unpublish/delete/suspend | Remove the organization detail and homepage browse index, featured, event-link, and future listing/search/sitemap visibility, including any retained positive cache entry. |
| Event publish/update | `/e/{slug}`, related organization archives, homepage browse index and featured section when applicable, and future listing/search/sitemap projections; a formerly unknown slug also has a negative 404 entry. |
| Event unpublish/delete/suspend | Remove the event detail and related organization/homepage/future projection visibility, including any retained positive cache entry. |

**BLOCKED for production publication:** targeted cross-region invalidation, negative and positive entry removal, bounded stale visibility for unpublish/delete/suspend, and retry/reconciliation after failed invalidation have no demonstrated production mechanism. Workers KV's eventual consistency prevents the local `res.revalidate()` result or periodic fixture ISR from proving those safety properties. The current `/search` fixture catalog changes only with a new build, as the data model notes. A future publication system must satisfy the full dependency graph before live content transitions can be considered safe. V3 does not resolve distributed KV consistency or authorize remote infrastructure.

## V4 — access, interactions, and production boundaries (T026–T030)

**V4 PASS for the targeted local browser and artifact checks.** Using the existing native and Worker production builds, the agent ran the 11 V4-specific Playwright files (`hub`, `events`, `calendar-eligibility`, `calendar-accessibility`, `calendar-all-day`, `search`, `browse`, `profile-artifacts`, `accessibility`, `not-found`, and `runtime-errors`): **33/33 native and 33/33 local workerd**. A separate rerun of the strengthened privacy case passed 1/1 in each runtime. These are targeted runs, not the complete suites or fresh builds. Typecheck passed, and `vitest run src/rendering-policy.test.ts` passed 6/6.

The cached-day case captures actual generated HTML and replays the same snapshot with JavaScript disabled and with a browser clock on a later Budapest day. It checks initial content, hydration without console/page errors, featured and organization grouping, and `pageshow` reconciliation. Existing cases exercise midnight, eligibility, timed and all-day iCalendar downloads, keyboard operation and focus restoration. Search/history and no-JavaScript browse remain covered. A geolocation case checks URL, browser storage and cookies, plus HTML and navigation JSON for four routes, for the supplied coordinates and a request-cookie sentinel. These samples do not prove the absence of every conceivable user-specific field.

The artifact test follows native route and `_app` build-manifest chunks, or vinext's static manifest imports, and searches profile graphs and representative props for complete fixture catalog IDs. It measures each initial JS file raw and independently gzipped and minified serialized props, using the same method as the [pre-ISR baseline](../004-nextjs-vinext-migration/quickstart.md#final-pre-isr-baseline-verification-2026-12-15). Values are bytes; profile props vary by entity, and gzip output can vary with tooling. The existing outputs were inspected without rebuilding.

| Route | Native raw / gzip (baseline) | Worker raw / gzip (baseline) | Props (baseline) |
|---|---:|---:|---:|
| `/` | 524,672 / 162,080 (524,571 / 161,508) | 478,718 / 150,551 (478,664 / 150,026) | 3,328 (3,328) |
| `/o/[slug]` | 517,761 / 160,005 (517,662 / 159,448) | 388,608 / 124,422 (388,548 / 124,031) | 1,048 (1,048) |
| `/e/[slug]` | 519,905 / 160,795 (519,804 / 160,246) | 389,346 / 124,703 (389,285 / 124,314) | 587 (587) |
| `/search` | 530,854 / 164,315 (530,854 / 163,788) | 500,119 / 156,944 (500,119 / 156,460) | 29 (29) |

The targeted tests cover HTTP status, metadata, initial HTML, automated axe checks, keyboard/focus and 320px layout. Manual assistive-technology testing and formal accessibility conformance remain unverified. V4 also revised the retained-storage scenario to use the 3600-second organization interval so the entry stays fresh during preview startup. The [final local run](#t034t037-final-local-verification--2026-12-16) covers that revision, both full browser suites, fresh production builds, and packaging.

## V5 — operational evidence and remote verification boundary (T031–T033)

**V5 PASS for an evidence-led local operations report.** This checkpoint reuses the recorded G1–V4 results; no lifecycle experiment or browser suite was repeated. No application code, diagnostic route, telemetry, cache reset mechanism, or new test instrumentation was added.

### How to read the existing local signals

| Signal | What the recorded evidence supports | What it does not establish |
|---|---|---|
| `X-Vinext-Cache: MISS` / `HIT` in local Worker responses | The configured vinext cache path reported a miss or reuse for that response. Pair with the test-only counts to see whether page loading/rendering followed. | A regional edge hit/miss, a KV/R2 backing read, a Worker invocation count, or remote cache state. |
| Test-only page loader and render counts | The number of measured page-data loads and page renders in the isolated local runs; fresh reuse, regeneration, failure retention/recovery, and local concurrency differences are recorded in V1–V3. | Worker invocations, storage operations, cross-isolate or cross-region work, or all possible user-specific response fields. |
| Preview regeneration errors and response revisions | The forced local failure retained last-good content in the tested case; successful retry later served the revised HTML and navigation JSON. | A maximum stale duration, remote failure recovery, or atomic replacement across dependent route entries. |
| Static asset request returning 200 and configured `runWorkerFirst` exclusions | The asset resolved successfully in the local preview and the routing exclusions remain configured. | That the request bypassed Worker execution; no Worker invocation counter was captured. |
| Architecture and adapter documentation | KV lookups in this configured mode enter the Worker; KV has regional read caching and eventual consistency. These are documented platform properties, not measurements from this local run. | Actual per-request Worker, regional cache, or backing-store activity for a deployed request. |

Therefore local observations separate **page work** (loader/render counters) from the adapter's reported **response status** (HIT/MISS). They do not split Worker invocation, regional cache, and persistent backing reads. The existing diagnostics are enough to support V5's local-vs-remote distinction; further measurement of those layers requires supported deployed observability and a separately authorized remote test. In particular, do not interpret a Worker HIT/MISS header as a regional cache result or infer zero Worker requests from a page-work count of 0/0.

### Reused lifecycle evidence and completed retained-storage check

The verified local lifecycle evidence is in the preceding sections: cold/fresh/regenerated organization and event entries and HTML/navigation JSON in V1/V2; retained simulated KV across a local preview restart and a changed local build ID in V1; stale delivery, failed regeneration and recovery, cold/expired concurrency, dependent-route convergence, and negative retry in V3; first-request `/search` reuse and the asset/404 status checks in V1; and targeted access, hydration, privacy, and artifact results in V4. The minimal adapter and actual-portal setup evidence remains in [research.md](./research.md) and [capability-record.md](./capability-record.md). Each is local unless the entry explicitly identifies a documented platform behavior; none proves remote publication safety.

The revised 3600-second scenario passed **1/1 in the final local workerd run**. Replacement and restart previews served identical HTML with the original build ID, `HIT`, and 0/0 page loads/renders. A changed build ID generated the expected page with 1/1 load/render. The final local verification records the command and worktree. Deployed persistence and version skew remain unverified.

### Later authorized remote protocol

No remote deployment, resource, or publication-path test was run or authorized by this feature. Before a future test, the maintainer must authorize a disposable production-equivalent Worker and isolated test content, identify the selected KV namespace and observability available for Worker requests, regional reads, and storage operations, define safe stale-visibility limits for the test, and agree on cleanup. Do not use real publish/unpublish/delete/suspend transitions as fixtures.

In that isolated environment, record the deployed build/version, request region/colo and instance where available, route revision, response status/headers, Worker invocations, page loads/renders, regeneration attempts, and independently supported cache/backing-store signals. Then:

1. Warm one detail and one dependent route; request each from another instance and region. Establish whether a regional miss can reuse persistent backing data, and whether KV writes/negative lookups propagate. If the platform cannot expose a layer independently, record it as unobservable rather than inferring a hit.
2. Change an isolated fixture and verify targeted invalidation/refresh for the detail, homepage browse/featured content, related organization/event pages, and any enabled listing, search, or sitemap projections. Test positive and negative entries, invalidation failure, retry/reconciliation, and removal visibility across regions. Record observed stale duration; require the agreed publication bound before considering safety established.
3. Run old and new deployed build versions against the intended backing namespace. Verify cache identity, version skew behavior, fresh generation under the new build, and old-version/rollback behavior without assuming a local build-ID result generalizes.
4. Exercise safe cache eviction and backing-store unavailability/recovery. Record which layer served each response and whether last-good content, regeneration, or an error resulted.
5. Capture actual Worker, KV storage/read/write/delete, and any applicable platform usage/cost and retained-entry behavior for the test window; state the measurement period and account scope. Remove only the test resources/content after preserving results.

**Production publication remains BLOCKED** until an upstream-supported mechanism demonstrates targeted positive and negative cache removal or refresh for the dependency graph, bounded stale visibility for unpublish/delete/suspend, cross-region propagation adequate to that bound, and retry/reconciliation after failed invalidation. The local `res.revalidate()` result, periodic fixture regeneration, successful builds, and this proposed protocol do not satisfy that gate. This is a future authorized verification plan, not evidence that remote behavior has passed.

## T034–T037 original verification handoff

Run the following sequentially; stop at the first failure and report it. These commands exercise the current tracked working-tree changes in an isolated clone without cleaning the active tree. They do not execute T038 or authorize deployment. Prerequisites: Node.js compatible with the lockfile (the previous baseline used Node 24), pnpm 12.16.1, Git, network or a populated pnpm store, Playwright Chromium and its OS dependencies, free localhost ports 4173–4175, and sufficient temporary disk space. Install Chromium with `pnpm --filter @civilportal/portal exec playwright install chromium` after installation if needed. No Cloudflare account or remote resources are required. Allow local preview processes to bind localhost.

From the **active repository root**, in zsh or bash:

```sh
set -e
set -o pipefail
git status --short
git diff --binary HEAD > /tmp/civil-isr-verification.patch
test -s /tmp/civil-isr-verification.patch
CHECKOUT=$(mktemp -d /tmp/civil-isr-checkout.XXXXXX)
git clone --no-hardlinks --no-local . "$CHECKOUT"
cd "$CHECKOUT"
git apply --check /tmp/civil-isr-verification.patch
git apply /tmp/civil-isr-verification.patch
git status --short
node --version
pnpm --version
shasum -a 256 pnpm-lock.yaml
pnpm install --frozen-lockfile
shasum -a 256 pnpm-lock.yaml
git diff --exit-code -- pnpm-lock.yaml
```

The clone is clean at HEAD before applying the tracked patch; review `git status --short` in the active tree first. The patch excludes untracked files: if any are required for verification, stop and include them deliberately before proceeding. The two lockfile hashes must match and the final lockfile diff must be empty. If a cross-volume store causes import problems, rerun installation with `pnpm install --frozen-lockfile --package-import-method=copy --store-dir <existing-pnpm-store>` and report that option. Keep the checkout and logs until results have been reviewed.

From the **isolated checkout root**, run the following. The two ordinary Playwright runs each build their respective production application before starting their preview; their build output supplies the native Webpack and vinext build evidence, so no separate duplicate builds are needed. The artifact test in each suite inspects the corresponding manifest and profile import graphs and prints four JSON measurements. Other existing suite tests exercise initial HTML, metadata, navigation JSON, static assets and browser errors.

```sh
pnpm --filter @civilportal/portal typecheck
pnpm --filter @civilportal/portal exec vinext check
pnpm --filter @civilportal/portal test
pnpm --filter @civilportal/portal test:e2e 2>&1 | tee /tmp/civil-isr-native-e2e.log
PORTAL_PREVIEW=worker pnpm --filter @civilportal/portal test:e2e 2>&1 | tee /tmp/civil-isr-worker-e2e.log
```

Expect successful typecheck, no unsupported vinext route APIs, and passing complete Vitest and ordinary Playwright suites. Compare counts and failures with the pre-ISR 50 Vitest / 43 native / 43 Worker baseline; counts may increase. Preserve the artifact JSON lines for `/`, `/o/kisteleki-kertbarat-kor`, `/e/kozossegi-kertnap`, and `/search` from both logs. Compare their raw/gzip JS and prop bytes with the V4 table above and the [pre-ISR baseline](../004-nextjs-vinext-migration/quickstart.md#final-pre-isr-baseline-verification-2026-12-15); profile graphs and sampled props must not contain either complete fixture catalog. Investigate unexpected changes rather than treating byte counts as a fixed budget.

From **`$CHECKOUT/apps/portal`**, run each dedicated ISR spec separately in each runtime. The runner creates a fresh temporary app and build per spec; ordinary Playwright intentionally excludes these files. The replacement-preview scenario is skipped in the normal organization runs and executed separately below.

```sh
cd "$CHECKOUT/apps/portal"
for spec in tests/isr-event.spec.ts tests/isr-freshness.spec.ts tests/isr-home.spec.ts tests/isr-negative.spec.ts tests/isr-organization.spec.ts; do
  env -u PORTAL_PREVIEW -u PORTAL_ISR_VERSION_TEST node scripts/run-isr-tests.mjs "$spec"
done
for spec in tests/isr-event.spec.ts tests/isr-freshness.spec.ts tests/isr-home.spec.ts tests/isr-negative.spec.ts tests/isr-organization.spec.ts; do
  PORTAL_PREVIEW=worker env -u PORTAL_ISR_VERSION_TEST node scripts/run-isr-tests.mjs "$spec"
done
PORTAL_PREVIEW=worker PORTAL_ISR_VERSION_TEST=1 node scripts/run-isr-tests.mjs tests/isr-organization.spec.ts --grep 'replacement preview'
```

Expect every applicable test to pass; the separately selected version test must pass 1/1. It requires fresh `HIT` responses with identical original HTML and zero additional page work in replacement and restart previews, then a different build ID, expected organization content, and one load/render for the new build. Its new-build operation necessarily builds again. The test is local and does not prove remote persistence or version skew.

Finally, from the **isolated checkout root**, run the packaging dry-run. It builds its own package, so it is a separate necessary build:

```sh
cd "$CHECKOUT"
pnpm deploy:dry-run 2>&1 | tee /tmp/civil-isr-dry-run.log
```

Expect successful package validation with `ASSETS`, `IMAGES`, and `VINEXT_KV_CACHE` bindings and assets included, without upload or provisioning. Report any difference or missing binding rather than assuming success.

Return only: Node/pnpm versions; install result, both lockfile hashes and any store option; pass/fail and test counts for typecheck, vinext check, Vitest, both ordinary Playwright runs, each ISR spec/runtime, the separate replacement test, and dry-run; the eight artifact JSON lines; and dry-run asset/package and binding summary. For any failure, include the failing command and relevant error excerpt. The completed run and its assessment are recorded below; this historical handoff describes the original patch-based procedure. Local success does not close the remote publication safety gate or manual assistive-technology testing.


## T034–T037 final local verification — 2026-12-16

Agent-executed at detached commit `ba4b19762c3b7af39cace7f82c05212bb93f8c2c` in `/private/tmp/civil-isr-final-ba4b197`, as authorized. The active tree was clean at setup. `git worktree add --detach /private/tmp/civil-isr-final-ba4b197 ba4b19762c3b7af39cace7f82c05212bb93f8c2c` replaced the original patch/clone steps. Git metadata, pnpm store/registry access and localhost servers required sandbox escalation. Node `v24.19.0`, pnpm `12.16.1`; `pnpm install --frozen-lockfile` passed using the existing store, without an import override. Before and after SHA-256 for `pnpm-lock.yaml`: `088e07364fbfeaeedf3a4d794847c71cefb4070a45fefcf022568c00a6c5e050`; `git diff --exit-code -- pnpm-lock.yaml` passed.

From the isolated root, the following passed; each ordinary Playwright command built its own production runtime:

```sh
pnpm --filter @civilportal/portal typecheck
pnpm --filter @civilportal/portal exec vinext check
pnpm --filter @civilportal/portal test
pnpm --filter @civilportal/portal test:e2e
PORTAL_PREVIEW=worker pnpm --filter @civilportal/portal test:e2e
```

Typecheck passed; vinext reported 8 supported, 0 partial, 0 issues; Vitest **56/56** across 16 files; Playwright **47/47 native and 47/47 workerd**, compared with the pre-ISR 50/43/43 baseline. The production builds and artifact tests passed. Profile graphs and sampled props excluded complete fixture catalogs; initial HTML, metadata, navigation data, assets, browser errors and public interactions are covered by the suites and dedicated tests. The native Webpack build emitted upstream Carbon/Sass deprecation warnings.

From the isolated `apps/portal`, each spec was run separately with `env -u PORTAL_PREVIEW -u PORTAL_ISR_VERSION_TEST node scripts/run-isr-tests.mjs tests/isr-<name>.spec.ts`, then with `PORTAL_PREVIEW=worker env -u PORTAL_ISR_VERSION_TEST node scripts/run-isr-tests.mjs tests/isr-<name>.spec.ts`, substituting `event`, `freshness`, `home`, `negative`, and `organization`. Results in that order: **1/1, 2/2, 1/1, 1/1, 1/1** for each runtime; the separately selected organization version case was skipped in both ordinary organization runs. `PORTAL_PREVIEW=worker PORTAL_ISR_VERSION_TEST=1 node scripts/run-isr-tests.mjs tests/isr-organization.spec.ts --grep 'replacement preview'` passed **1/1**, including fresh HIT/zero page work across replacement and restart and a fresh generation under a changed build ID. Negative retry measured 2250 ms native and 2248 ms workerd with the test-only two-second interval.

The first native homepage test failed on full HTML equality because regenerated Next.js HTML adds the internal `isExperimentalCompile: false` flag to `__NEXT_DATA__`; all other HTML was identical. The test now normalizes only that flag and retains full remaining HTML equality and load/render assertions. The corrected test was copied into the isolated worktree and passed in both runtimes. All other tests ran against the detached commit; no production code changed.

Artifact measurements (bytes, initial JS raw / gzip / serialized props), produced by the two production suites:

| Route | Native | Worker |
|---|---:|---:|
| `/` | 524672 / 162081 / 3328 | 478718 / 150551 / 3328 |
| `/o/kisteleki-kertbarat-kor` | 517761 / 160006 / 1048 | 388608 / 124422 / 1048 |
| `/e/kozossegi-kertnap` | 519905 / 160796 / 587 | 389346 / 124703 / 587 |
| `/search` | 530854 / 164316 / 29 | 500119 / 156944 / 29 |

Against the V4 table above, native gzip is one byte larger for each route; all other numbers match. Against the pre-ISR baseline linked above, props are unchanged, raw JS changes are at most 101 bytes per route, and gzip increases are 389–573 bytes; search raw JS is unchanged. These are build/tooling-dependent samples, not fixed budgets. No complete fixture catalog appeared in a profile graph.

Finally, `pnpm deploy:dry-run` from the isolated root passed, building its own package and reading **41 assets**, with **1397.39 KiB / 493.16 KiB gzip** upload estimate and `VINEXT_KV_CACHE` (KV Namespace), `IMAGES` (Images), and `ASSETS` (Assets) bindings. It exited at `--dry-run`; no upload or resource provisioning occurred.

## T040 — Final acceptance (2026-12-16)

**READY to merge the fixture-backed Pages Router ISR architecture.** G1 and V1–V5 establish native adapter fit, zero extra page work on tested fresh hits, correct regeneration and failure behavior, and preservation of the public app. The final clean-worktree run establishes native and local workerd regression parity and validates packaging. The reviewed source at `23c5e7a` matches the tested production source at `ba4b197`. The only test change between those revisions is the homepage framework-flag normalization, which matches the correction verified in both runtimes.

**Remote operational behavior remains UNVERIFIED.** Deployed cross-instance and regional reuse, independent edge and backing-store activity, Worker invocation counts and asset bypass, remote query reuse, invalidation propagation, eviction and availability, version skew and rollback, retention, and billed usage need the later authorized V5 protocol. Build-ID scoping and KV consistency describe the installed adapter and documented platform. The changed-build and retained-storage observations apply to local workerd.

**Production publication safety remains BLOCKED.** The isolated KV `res.revalidate()` probe changed a subsequent visitor response locally. Production requires targeted positive and negative entry refresh or removal across the dependency graph, cross-region verification of bounded stale visibility for unpublish/delete/suspend, and retry or reconciliation after invalidation failure. The fixture intervals govern eligibility for another attempt. The current search catalog changes with the build.

| Acceptance criteria | Evidence and scope |
|---|---|
| SC-001 | The approved route matrix and 6/6 rendering-policy tests cover each current page, blocking detail fallback, and eligibility values. The native generic 404 is the approved request-time exception. |
| SC-002–003 | V1/V2 measured 1 load and 1 render for each previously unbuilt detail, then +0/+0 for repeated HTML and Pages JSON. V1 measured +0/+0 for a fresh homepage after regeneration and query-equivalent static search reuse via Worker HIT and identical shell HTML. The generic 404 follows its separate policy. |
| SC-004 | The final retained-storage workerd scenario passed with zero page work after replacement and restart. Distributed reuse remains open. |
| SC-005–006 | V3 and the final dedicated runs exercise controlled expiry and converging HTML/JSON for home and both details, last-good 200 during a loader failure, recovery, and correct concurrent cold/expired responses. The observed cold duplication in workerd is a native coordination limit. |
| SC-007 | Both invalid detail families return 404. The controlled formerly unknown organization became available after a triggered retry in both previews, around 2.25 seconds with a two-second test interval. The application uses 60-second retry eligibility. |
| SC-008 | V4 sampled shared HTML and Pages JSON for all four route families and checked for precise coordinates and a request-cookie sentinel. The loaders serialize only existing public fixture fields and the applicable date snapshot. |
| SC-009 | The final suites passed 56/56 Vitest and 47/47 Playwright in each of native and workerd. They cover cached previous-day hydration, Budapest midnight and DST behavior, no-JavaScript discovery, metadata, search/history, calendar export, keyboard/focus, automated accessibility, and browser errors. Manual assistive-technology testing and formal conformance remain unverified. |
| SC-010–011 | Both production artifact checks preserved narrow profile graphs and prop sizes. The four-route raw/gzip comparison, frozen install, both production builds, and validated dry-run package are recorded above. |
| SC-012–013 | The lifecycle findings, remote protocol, and publication boundary above describe the evidence available for each claim. The [route policy and rationale](./plan.md#phase-1-design-and-route-policy), [invalidation comparison](./research.md#decision-5-pages-router-content-driven-invalidation-is-a-production-gate), [portal README](../../apps/portal/README.md#rendering-and-caching), and [ADR-0010](../../docs/adr/0010-static-first-response-cache.md) record the operating decision and tradeoffs. |

The [public response contract](./contracts/public-responses.md) is supported by the recorded 200 responses and initial content for home, search, and eligible profiles, their metadata and robots policy, valid profile navigation and regeneration data, Hungarian recovery pages, and a successfully served versioned asset. T040 also used the existing clean-worktree build artifacts to check two uncovered response cases. In both local production previews, unknown organization and event navigation URLs returned HTTP 404 with `{"notFound":true}` for the active build ID, and a missing `/_next/static/` asset returned HTTP 404. This was a targeted HTTP check without a rebuild or suite rerun.

## T041 — Architectural review (2026-12-16)

Reviewed the complete feature diff from `develop` at `d7bd7f1` to `feature/isr` at `23c5e7a`, plus the final documentation edits, against [Constitution 1.4.0](../../.specify/memory/constitution.md), the [implementation plan](./plan.md), and the accepted [Pages Router decision](../../docs/adr/0006-nextjs-vinext-migration.md).

- **Static-first rendering and proportionality (IV, VIII).** The implementation changes three existing page loaders and wires one supported cache binding into vinext. Both detail routes use empty blocking path lists and typed Pages Router APIs with the existing prop types. The existing public selectors, narrow props, calendar snapshots, search shell, native 404, asset exclusions, and separate coming-soon deployment retain their roles. The lockfile and dependency declarations are unchanged. Cache identity, persistence, and revalidation stay with the native adapter.
- **Access and trust boundaries (I–III, VI).** The rendering change retains Carbon UI and existing navigation, with browser and artifact evidence for public behavior and data boundaries. Shared responses use public fixtures and contain no request inputs. The temporary-copy test runner stages the probe endpoint, mutable fixtures, and short intervals only for dedicated runs. A normal build has no probe route or token binding, and page-work counters are inactive. Publication remains outside the adopted scope.
- **Evidence and decision (V, VII).** Measured runtime reuse, recovery, browser regressions, and artifact results support accepting [ADR-0010](../../docs/adr/0010-static-first-response-cache.md) for the fixture-backed portal. The [portal README](../../apps/portal/README.md#rendering-and-caching) links to the accepted decision. The maintainer-approved native generic 404 is the sole per-request rendering exception. Production integration and publication obligations remain open under Principles V and VIII.
