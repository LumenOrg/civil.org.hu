# Phase 1 Quickstart

This guide verifies migration parity after implementation. It is a validation guide, not implementation instructions.

## Prerequisites

- Use the repository's pnpm workspace.
- Install dependencies in the workspace.
- Run commands from the repository root unless a command states otherwise.
- Use a browser environment for Playwright.

## Unit and Domain Validation

Run the portal's unit suite:

```bash
pnpm --filter @civilportal/portal test
```

Expected:
- Search criteria parsing and serialization remain correct.
- Organization and event filtering preserve Hungarian matching rules.
- Hungarian date boundary logic remains correct.
- Catalog loading, featured selection, and organization event grouping remain correct.

## Route and Browser Validation

Run the portal's production build and local preview, then the browser suite.

```bash
pnpm --filter @civilportal/portal build
pnpm --filter @civilportal/portal preview
pnpm --filter @civilportal/portal test:e2e
```

Expected:
- `/`, `/search`, every organization slug, every event slug, and unknown routes satisfy the [public route contracts](./contracts/public-routes.md).
- Direct loads and refreshes preserve profile and query behavior.
- Homepage search navigates with the same `type`, `topic`, and `place` parameters.
- Browser history and live refinement preserve visible criteria.
- Precise geolocation is neither in the address nor in browser storage.
- Loading, no-match, empty, invalid, and failure states remain distinguishable.

## Accessibility Validation

Run the existing accessibility Playwright coverage and repeat primary journeys manually:

```bash
pnpm --filter @civilportal/portal test:e2e
```

Expected:
- Keyboard-only users can navigate and submit the primary flows.
- Search updates expose perceivable status and do not steal focus.
- The layout remains usable at 320 CSS pixels.
- Semantic headings, labels, links, landmarks, and visible focus remain present.
- The test report identifies any assistive-technology or visitor study checks that remain unverified.

## Production and Worker Validation

From the repository root, build and run the production Worker output locally:

```bash
pnpm --filter @civilportal/portal exec vinext check
pnpm --filter @civilportal/portal build:vinext
pnpm --filter @civilportal/portal start:vinext
```

`start:vinext` runs `vite preview` with the Cloudflare Vite plugin. It serves the built Worker in local workerd at `http://127.0.0.1:4173`. Stop it before running the browser suite against the Worker; Playwright starts its own fresh preview on that port:

```bash
PORTAL_PREVIEW=worker pnpm --filter @civilportal/portal test:e2e
pnpm deploy:dry-run
```

The root `deploy:dry-run` script runs `cf deploy --dry-run` from `apps/portal`. It rebuilds and validates the Worker package without uploading or provisioning anything. `vinext-cloudflare deploy --dry-run` only checks setup and does not build or package the Worker. The repository-root `wrangler.jsonc` still belongs to the separate coming-soon page; the portal Worker uses `apps/portal/cloudflare.config.ts` and `cf`. A successful dry run is packaging evidence, not proof of local execution or remote readiness.

## HTTP and Metadata Validation

For a running preview:

- Confirm HTTP 200 for `/`, `/search`, and every fixture profile.
- Confirm unknown organization/event slugs and unknown routes return useful 404 responses.
- Confirm every public route contains `noindex, nofollow`.
- Confirm no JavaScript or delayed hydration removes primary profile content and navigation.
- Confirm every organization and event profile is reachable from the HTML browse surface.

## Recorded Validation (2026-12-10)

- `pnpm --filter @civilportal/portal test`: 29 unit tests passed across 10 test files.
- `pnpm --filter @civilportal/portal test:e2e`: 23 Playwright browser tests passed.
- `pnpm --filter @civilportal/portal build`: standard Next.js production build and vinext/Vite build completed.
- `pnpm dlx vinext check`: 100% compatible, with 9 supported checks and no partial issues.
- HTTP 200/404, direct profile HTML, no-JavaScript browse, metadata, accessibility, 320px layout, and Hungarian midnight checks passed in the local Next.js production preview.
- Worker preview is blocked by vinext 1.4.8 at startup: it references missing `file:///bundle/__vinext_action_owner_manifest.js`.
- Worker deploy dry-run was not claimable through the current `vinext-cloudflare` command because this CLI rejected `--dry-run`; no live deployment was attempted.

## Runtime Baseline Validation (2026-12-15)

- Installed versions from `pnpm-lock.yaml`: vinext 1.4.8, `@vinext/cloudflare` 1.5.1, `@cloudflare/vite-plugin` 2.0.1, Vite 8.3.0, Next.js 16.5.1, React/React DOM 19.3.1, `@vitejs/plugin-react` 6.3.1, `@vitejs/plugin-rsc` 0.5.38, `react-server-dom-webpack` 19.3.1, and `cf` 1.0.0. The installed peer ranges accept these versions. Upstream [vinext 1.4.8 notes](https://raw.githubusercontent.com/cloudflare/vinext/main/packages/vinext/CHANGELOG.md), [Cloudflare adapter 1.5.1 notes](https://github.com/cloudflare/vinext/releases/tag/@vinext/cloudflare@1.5.1), [Vite plugin 2.0.1 notes](https://raw.githubusercontent.com/cloudflare/workers-sdk/main/packages/vite-plugin-cloudflare/CHANGELOG.md), [Vite 8.3.0](https://github.com/vitejs/vite/releases/tag/v8.3.0), [Next.js 16.5.1](https://github.com/vercel/next.js/releases/tag/v16.5.1), [React 19.3.1](https://github.com/react/react/releases/tag/v19.3.1), and the [vinext Cloudflare deployment guide](https://vinext.dev/docs/deploying/cloudflare) were consulted. No dependency or lockfile change was required.
- Before cleanup, `build:vinext` passed and `vite preview` reproduced `Module not found: file:///bundle/__vinext_action_owner_manifest.js`. An empty, untracked `apps/portal/app/` tree left from the migration made vinext detect an App Router. The generated RSC action-owner manifest appeared under `dist/server/` but was absent from the Cloudflare Worker bundle. Removing only those empty directories restored the intended Pages Router-only build; the local Worker then started successfully. No application source or dependency was changed for this fix.
- The old root `deploy:dry-run` script forwarded an extra positional `--` and failed argument parsing. Direct `vinext-cloudflare deploy --dry-run` passed only its setup check. The replacement `pnpm deploy:dry-run` passed: `cf` built the portal and validated its Worker/assets package with the configured `ASSETS` and `IMAGES` bindings, without an upload.
- `pnpm --filter @civilportal/portal exec vinext check`: 100% compatible, 8 supported checks, no partial issues after removing the empty App Router directory. `pnpm --filter @civilportal/portal test`: 49 tests passed across 15 files. `pnpm --filter @civilportal/portal build`: typecheck, native Next.js Webpack build, and vinext/Vite build passed. The previous default Next.js Turbopack build still fails in this environment when its Sass worker tries to bind a local port (`Operation not permitted`); the [supported `next build --webpack` flag](https://nextjs.org/docs/app/api-reference/cli/next#next-build-options) is used in the build and native browser-test commands.
- Local workerd HTTP checks returned 200 for `/`, `/search` (including a query URL), one organization profile, and one event profile; unknown organization, event, and application URLs returned 404 with Hungarian recovery content. Initial HTML had route titles and descriptions on the known routes and `noindex, nofollow`; a generated `/_next/static/` JavaScript asset returned 200. The existing unknown profile pages have no explicit title, on both runtime paths.
- `PORTAL_PREVIEW=worker pnpm --filter @civilportal/portal test:e2e`: 39/40 browser tests passed, including direct HTML navigation, JavaScript-disabled browse, search hydration and history, keyboard checks, and 320 px layout. `calendar-accessibility.spec.ts` timed out waiting for `.atcb-icon-trigger`; the same focused test failed at the same selector against the native Next.js preview. This is a separate calendar-test/UI issue, not a Worker-only regression.
- Local workerd execution and `cf` package validation now pass independently. No live deployment was attempted. Remote account configuration, upload, deployed HTTP behavior, and the constitution's response-cache proof remain unverified; this maintenance task did not add caching or ISR.

## Final pre-ISR baseline verification (2026-12-15)

**Source:** clean local clone of `dfde138b2a896925967ba5be22427ab525be025b`, plus the uncommitted maintenance corrections listed below. No commit, push, deployment, or remote provisioning was performed. The primary tree was not cleaned. The clone began without `node_modules`, `.next`, `.vinext`, `dist`, or `.cloudflare` output.

**Environment:** macOS arm64, Node.js 24.19.0, pnpm 12.16.1, Next.js 16.5.1, React/React DOM 19.3.1, vinext 1.4.8, `@vinext/cloudflare` 1.5.1, `@cloudflare/vite-plugin` 2.0.1, Vite 8.3.0, workerd 1.20261207.1, IBM Carbon React 1.119.0, Vitest 5.0.5, Playwright 1.64.1, and `cf` 1.0.0. The host's global pnpm is 11.18.0; verification used the locally installed pnpm 12.16.1 binary because the restricted shell could not refresh the package-manager registry signature.

**Clean installation and commands:** The first `pnpm install --frozen-lockfile` exposed unreviewed Carbon, Plex, and watcher scripts under pnpm 12 strict dependency-build checks. `pnpm-workspace.yaml` now explicitly denies those scripts and approves only the existing `esbuild` and `workerd` scripts. A second fresh clone with the final patch, no generated artifacts, and the same locked versions passed `pnpm install --frozen-lockfile --package-import-method=copy --store-dir /Users/nemvalid/Library/pnpm/store` with 390 packages reused and no lockfile change. The copy import option is required for this `/private/tmp` clone because it is on a different volume from the pnpm store. The documented `typecheck`, `test`, `build`, `preview`, `test:e2e`, `build:vinext`, `start:vinext`, `vinext check`, and `deploy:dry-run` commands were executed. `pnpm exec changeset status` initially failed because a fresh clone has `origin/master` but no local `master`; changing `.changeset/config.json` to `origin/master` made it pass in both clones. No validation command changed tracked files beyond these intentional edits. `next-env.d.ts` still imports generated `.next/types/routes.d.ts`, and `tsconfig.json` includes generated type paths; typecheck passed in both clean clones before either generated path existed, and the native build did not rewrite the tracked declaration. No `app/` or Astro application tree was required or generated. Vite's `dist` and `.cloudflare` outputs were generated as expected.

**Build and runtime:** Typecheck passed. The full `pnpm --filter @civilportal/portal build` passed both native Next.js Webpack and vinext production builds. A first sandboxed vinext build failed with `listen EPERM` on `127.0.0.1`; rerunning with localhost binding permitted passed. `vinext check` reported 100% compatibility (8 supported, 0 partial, 0 issues). Explicit `preview` and `start:vinext` commands served the native app and local workerd respectively. `pnpm deploy:dry-run` rebuilt the corrected source and validated a 40-file Worker asset package (1382.94 KiB raw, 488.64 KiB gzip) with `ASSETS` and `IMAGES` bindings, without uploading. The default deploy script uses `vinext-cloudflare deploy`, which selects `cf` for `cloudflare.config.ts` projects and builds through the same `vite.config.ts`; the dry run uses `cf deploy --dry-run` from `apps/portal` and the same config. The root `wrangler.jsonc` remains the separate coming-soon website.

**Regression results:** All 50 Vitest tests in 15 files passed. All 43 Playwright tests passed against native production preview and all 43 passed against local workerd. They cover the existing route families, direct/refresh and no-JavaScript access, search criteria/history and geolocation privacy, entity relationships, Budapest calendar-day and DST behavior, background restoration, featured/upcoming/past changes, timed and all-day export, keyboard/focus restoration, 320 CSS pixel layout, and automated axe checks. Tests that assume December 2026 events remain upcoming now install the fixture clock; the in-process search timing sample uses the fixed fixture reference date. Browser transition tests use controlled clocks rather than real-time waits. A representative home/search/organization/event/calendar journey captured no browser `pageerror` or console errors in either runtime. The calendar export uses Hungarian labels, semantic internal button/menu controls, keyboard activation, and scoped host `MutationObserver` cleanup; no document-wide observer remains. The focus observer now attaches when an initially ineligible control becomes eligible after hydration; the new regression passes in both runtimes after keyboard iCalendar export. Automated checks do not establish manual assistive-technology behavior or formal WCAG conformance.

**HTTP and metadata:** In both explicit previews, `/`, queried `/search`, one valid organization, and one valid event returned 200; unknown top-level and nested paths and invalid organization/event slugs returned 404. All inspected responses carried `noindex, nofollow`; valid profile initial HTML carried the expected content, descriptions, Open Graph metadata, and now nonempty titles. A `/_next/static/` JavaScript asset returned 200 in each runtime. The empty profile `<title>` discovered during this audit was corrected by passing a single interpolated title string to `next/head`, with initial-HTML assertions added to both profile suites.

**Production artifact boundary inspection:** Read `.next/build-manifest.json` plus the route and `_app` client chunks; read the vinext Vite asset manifest and recursively followed static imports from each page and `_app`. Searched emitted client chunks for complete-catalog fixture IDs, and decoded `__NEXT_DATA__.props.pageProps` from live production previews. The complete organization and event fixture IDs appeared only in native async catalog chunks (2,377 and 2,107 bytes raw) and vinext async catalog chunks (2,099 and 1,931 bytes raw), loaded by search. Vinext's manifest lists those two dynamic imports only on `/search`; profile route graphs do not import them. Event profiles dynamically import calendar export (344,393 bytes raw, 110,541 bytes gzip in the vinext artifact). Shared topic/location reference data is intentionally present. Homepage props retain the demonstration browse index (6 organization and 7 event links) and only 3 featured event candidates. The inspected organization profile serialized 3 relevant event records with listing fields only; the inspected event profile serialized one calendar-capable event, one organizer link, one co-host link, and no complete organization collection. Event result cards use an organizer name, not the organization catalog. This is emitted-artifact and sample-payload evidence, not a byte budget or proof about future catalog sizes.

| Route | Native initial client JS, raw / gzip | vinext initial client JS, raw / gzip | Serialized page props |
|---|---:|---:|---:|
| `/` | 524,571 / 161,508 B | 478,664 / 150,026 B | 3,328 B |
| `/o/[slug]` | 517,662 / 159,448 B | 388,548 / 124,031 B | 1,048 B sample |
| `/e/[slug]` | 519,804 / 160,246 B | 389,285 / 124,314 B | 587 B sample |
| `/search` | 530,854 / 163,788 B | 500,119 / 156,460 B | 29 B |

JS figures sum each manifest entry's static route imports and `_app` files, compressing each file independently. They exclude later async chunks and are not measured network transfer. Props figures are minified UTF-8 JSON bytes from the inspected responses; profile sizes vary by record.

**Current rendering strategy:** `/` and `/search` use build-time static `getStaticProps` snapshots. Valid `/o/[slug]` and `/e/[slug]` use `getServerSideProps` on every request; this known per-request SSR baseline is the intended subject of the upcoming ISR feature. `/404` is a static native page; invalid entity slugs return it through `notFound`. Client search filtering and the calendar control remain interactive after hydration. The accepted constitution requires static-first rendering and a persisted response cache; this verification did not claim those future requirements are already met.

**Repository consistency:** Active portal guidance and README identify Pages Router. Constitution 1.4.0 names the accepted public stack and retains the future static-first/cache obligations; no temporary sync impact note remains. ADRs 0006–0009 match the inspected routing, calendar snapshot, export, and 404 behavior, while historical Astro and feature records remain preserved. No obsolete App Router or Astro configuration interfered with the build. Current rendering strategies were not changed.

**Readiness:** **READY FOR ISR WITH DOCUMENTED NON-BLOCKING LIMITATIONS.** The clean application builds, both local runtimes and full suites pass, and the intended page data boundaries hold in inspected production artifacts. Still unverified: live Cloudflare deployment; deployed HTTP or response-cache behavior; persistent full-response caching, cache hits, regeneration, and Pages Router on-demand invalidation; publication/unpublication, production database and search integration; manual assistive-technology testing, formal conformance, and representative user studies. The fixture-backed demonstration can display an old build-time event grouping without JavaScript as calendar time advances. No caching architecture or rendering-strategy change was introduced in this maintenance phase.
