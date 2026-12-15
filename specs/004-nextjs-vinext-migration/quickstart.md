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
