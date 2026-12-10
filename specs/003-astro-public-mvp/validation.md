# Astro public MVP validation

## Baseline (2026-11-01)

- Node `v24.19.0`; pnpm `12.16.1`.
- `pnpm --filter @civilportal/portal typecheck`: pass (TypeScript 7.0.2, strict).
- `pnpm --filter @civilportal/portal test`: pass, 7 files and 22 tests.
- `pnpm --filter @civilportal/portal build`: pass, Vite 8.3.5.
- `pnpm --filter @civilportal/portal test:e2e`: blocked before tests by sandbox `listen EPERM 127.0.0.1:4173`; rerun against Astro preview with local-server access.
- Existing direct routes: `/`, `/search`, `/o/:slug`, `/e/:slug`, and SPA not-found. The legacy server falls back to the client shell, so route HTTP status and raw profile HTML are not established by this baseline.
- Existing manual gaps: two assistive-technology/browser journeys, full keyboard review, and hosted performance were not run for the baseline.

## Migration checks

Completed locally on 2026-11-01. The final suite used Node `v24.19.0`, pnpm `12.16.1`, Astro `7.4.4`, `@astrojs/react` `7.1.2`, `@astrojs/check` `0.9.12`, and TypeScript `6.0.3`. Astro declares Node `>=22.23.4`; the check package declares TypeScript 5 or 6. Compiler strictness remains enabled, and `pnpm peers check` reports no conflicts.

- `pnpm --filter @civilportal/portal typecheck`: pass (`astro check` and `tsc --noEmit`; no errors or hints).
- `pnpm --filter @civilportal/portal test`: pass, 10 files and 29 tests. Catalog validation rejects invalid references; editorial selection drops invalid/missing/expired entries; search-state tests distinguish empty, no-match, and load failure with retry; near position is held in hook state.
- `pnpm --filter @civilportal/portal test:e2e --reporter=line`: pass, 23 Playwright tests against a fresh Astro production build and preview. This also ran `pnpm build` and Astro preview on `127.0.0.1:4173`. It covers direct `/`, `/search`, every `/o/` and `/e/` profile, unknown-slug/path HTTP 404, raw HTML, noindex, homepage browse links, JavaScript-disabled navigation, query restoration/refinement/history, near permission allowed/denied and refresh, Hungarian midnight reclassification, keyboard skip link/focus, 320 CSS pixel overflow, and axe WCAG-tagged checks.
- `pnpm exec changeset status`: pass; the portal has one minor changeset. `pnpm peers check` and `git diff --check`: pass.
- Build output: 15 static HTML pages (home, search, 6 organizations, 6 events, and 404). Profile pages have distinct Hungarian title/description/OG fields and primary content in initial HTML. They contain no page-wide hydrated React root. The fixture pages and search are `noindex, nofollow`; no fictional sitemap, canonical tag, or Event structured data was emitted. The accepted source catalog is validated at the static import boundary. Browser and prerendered featured cards used identical fixture event `data-start` values.
- Local performance evidence only: a complete browser search interaction took 142 ms in the final run. The 100-organization/100-event pure-filter benchmark ran separately (organization median 1.39 ms, p95 3.87 ms; event median 1.43 ms, p95 4.23 ms). These are neither hosted-pilot measurements nor a production service-level claim.

## Access and design review

Playwright Chromium exercised the keyboard skip-link journey, search labels, live result count, native profile navigation, JavaScript-disabled profile and browse journeys, near-permission recovery, visible button focus, and 320 CSS pixel pages including 404. Axe reported no violations for the checked routes. Source and rendered-text review found named actions and profile links, a decorative hidden brand SVG, one main landmark per page, ordered headings, and no duplicate search controls or live result regions. Carbon remains on search controls, result tiles, and tags. Astro uses semantic HTML layout wrappers and a small DOM date updater for the static event sections; this is the documented custom interaction where Carbon has no applicable date behavior. New layout values use the existing portal token layer.

Two representative real assistive-technology/browser journeys were **not run**. A manual visual review beyond the automated viewport and axe checks was not run. Accessibility parity or WCAG conformance must not be claimed from this evidence. The no-JavaScript search page displays a truthful pending explanation and links to the HTML browse surface; query-specific search still needs JavaScript. A static no-JavaScript snapshot can show stale event categories after a Hungarian midnight until rebuilt.

## Production gates left open

This ADR remains provisional. A production-like proof of concept must verify Astro SSR through a public-read Worker and Supabase publication filtering, non-public record 404 behavior, authentication and authorization isolation, private media, migration/restore, public site origin and absolute canonical metadata, publication-aware runtime sitemap/freshness and robots policy, browser Algolia and index synchronization, caching, deployment behavior, and hosted performance. None of these are implemented or validated by the fictional static build. The root coming-soon `public/index.html`, `wrangler.jsonc`, workspace scripts, and Changesets configuration remain separate and unchanged.
