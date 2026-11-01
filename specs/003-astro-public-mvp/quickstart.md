# Quickstart and Validation: Astro Public MVP Migration

This is a validation guide for [the plan](plan.md), [data/state model](data-model.md), and [public UI contract](contracts/public-ui.md). Commands below are the intended post-migration scripts; this planning artifact does not claim that they already run.

## Prerequisites and local run

- Use Node.js 22.23.4+ (or another even-numbered release supported by the pinned Astro version), pnpm from root `package.json`, and local Chromium for Playwright. Verify exact engine and TypeScript compatibility when pinning packages.
- From the repository root, install and start the Astro portal:

```sh
pnpm install
pnpm --filter @civilportal/portal dev
```

Open the printed local address. No account, API key, database, search service, or `.env` file is required. The catalog and editorial examples are fictional. If Playwright requests Chromium, run `pnpm --filter @civilportal/portal exec playwright install chromium`.

## Automated and build checks

After the package scripts and Playwright server command have been updated for Astro, run from the repository root:

```sh
pnpm --filter @civilportal/portal typecheck
pnpm --filter @civilportal/portal test
pnpm --filter @civilportal/portal build
pnpm --filter @civilportal/portal preview
pnpm --filter @civilportal/portal test:e2e
pnpm exec changeset status
git diff --check
```

Run the browser suite against Astro's production build/preview for direct-route acceptance, and run development-mode checks where useful for authoring. `typecheck` should run `astro check` with `@astrojs/check` so `.astro` and TypeScript sources are covered. Move Vitest's jsdom/include/Sass settings to `vitest.config.ts` before removing `vite.config.ts`. Inspect generated HTML and client bundles: layout and profiles must not carry a page-wide React root. Check that the lockfile no longer includes unused direct React Router or Vite app-plugin dependencies after cleanup.

## End-to-end scenarios

1. Open `/`, `/search`, `/o/:slug`, `/e/:slug`, a past event, an unknown slug, and an unknown path directly in local preview. Refresh each. Check that unknown routes return HTTP 404 with recovery links.
2. Fetch profile pages with `curl` or another raw HTTP client and inspect initial HTML for primary content, unique Hungarian title/description, `lang="hu"`, appropriate Open Graph fields, and `noindex`. Repeat with JavaScript disabled in a browser. Confirm every mock profile is reachable through the Astro-rendered browse section and all new cards/results link to `/o/` and `/e/`. Do not emit a sitemap or Event structured data for fictional fixtures; absolute canonical tags wait for a confirmed site origin.
3. On home, set event type, topic, and listed place; submit by button and Enter. Check `/search` URL, `noindex`, one search card, and matching results. Change each criterion on results, use Back/Forward, then refresh and reopen the query URL. Check controls, count, and results stay synchronized, without per-keystroke history entries. Open invalid type/place URLs and confirm correction feedback.
4. Test a known match, zero matches, empty catalog, and simulated client catalog failure. Confirm different messages and a retry that preserves criteria. Replace old Vite source-module interception with focused catalog/React state tests; do not add a production API solely for tests.
5. Choose Near me on home and submit. Confirm the results page remains unresolved and requests no geolocation automatically. Use its explicit action, allow permission, and check nearby results. Assert no coordinates in URL, cookies, localStorage, or sessionStorage. Refresh `/search?place=near`; confirm a fresh explicit action is required. Repeat with denied/unavailable permission and a listed-place fallback.
6. Use deterministic dates around a Hungarian midnight. Check featured events, default event results, and organization upcoming/past groups before and after the boundary while a page remains open. Past event profile links must keep working. Compare the frozen build reference date in Astro and client fixture output; record the stale no-JavaScript limit for an old static artifact.
7. Measure the complete browser search interaction on the mock catalog separately from the existing 100-organization/100-event pure-filter benchmark. Both are local evidence; the prior feature's hosted-pilot three-second measure remains unverified.

## Manual access and design review

- Complete home → search → organization/event profile and recovery journeys by keyboard. Check first Tab/skip link, visible focus, no trap, control labels, Enter submission, status announcements, and focus after document navigation.
- Repeat primary search and profile journeys with two representative assistive-technology/browser setups. Check loading, no-match, empty, invalid-query, error, and near-permission states. Record the setup and outcome; do not infer success from axe alone.
- Test 320 CSS pixels and desktop widths for wrapping, reading order, and horizontal overflow. Compare retained Carbon controls, theme, and focus color with the current prototype. Verify any custom control exception is documented.
- Inspect the new ADR for provisional status, verify README commands and fixture freshness limits, confirm Changesets/root coming-soon files remain intact, and record the later Worker/Supabase, runtime sitemap, public site origin, Algolia, and caching gates without claiming they passed.

## Evidence and release boundary

Record exact commands, versions, pass/fail results, browser/assistive-technology setups, and unverified cases. The static mock search depends on JavaScript for query results; HTML browse links remain available without it. A mock snapshot needs rebuilding when fixture content/dates change and remains noindex. Production publication filtering, auth isolation, private media, SSR read paths, runtime sitemap, absolute canonical metadata, migration/restore, hosting behavior, and hosted performance remain separate gates. Do not call those verified from this migration.
