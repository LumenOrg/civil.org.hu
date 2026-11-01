# Civic Hub implementation validation

## Baseline — 2026-11-01

- Branch: `develop`; Node `v24.19.0`; pnpm `12.16.1`.
- `pnpm --filter @civilportal/portal typecheck`: passed.
- `pnpm --filter @civilportal/portal test`: passed (3 files, 11 tests).
- `pnpm --filter @civilportal/portal build`: passed.
- `pnpm --filter @civilportal/portal test:e2e`: blocked before tests by sandbox `listen EPERM` on `127.0.0.1:4173`. This is a pre-existing environment limit, not a feature regression.

## Implementation verification — 2026-11-01

- `pnpm --filter @civilportal/portal typecheck`: passed.
- `pnpm --filter @civilportal/portal test`: passed (7 files, 22 tests).
- `pnpm --filter @civilportal/portal build`: passed.
- `pnpm --filter @civilportal/portal test:e2e`: passed (22 Chromium tests) after granting the local Vite server permission. Includes keyboard route/focus checks, axe on all four route types, 320 CSS-pixel overflow, direct URL/refresh, nearby privacy, editorial empty/error states, co-host roles, and Hungarian-day rollover.
- Local 100-organization/100-event filter timing in the browser suite: organization p95 6.56 ms and event p95 1.28 ms. This is local in-process timing, not hosted-pilot evidence for SC-008.
- `git diff --check`: passed.

## Design and publication review

- Search/news/profile UI composes existing Carbon Button, ComboBox, Form, Select, Tile, Grid/Column, loading, and notification components. `BrandMark` is the product-specific SVG exception: it uses the exact geometry from `public/index.html` and is decorative within a named home link.
- New UI CSS uses portal semantic tokens. Carbon's Sass theme still contains its pre-existing literal color map because Sass requires compiled color values; the portal CSS token definitions hold the corresponding values. No production dependency was added.
- News/grant cards are visibly fictional, source-attributed text without external links, grant deadlines, or award claims. Featured IDs resolve only against the loaded fixture public catalog. Real-content unpublication still needs upstream server filtering and evidence.
- Search URLs contain only type, topic, and place; coordinates remain transient and are rejected on refresh. The explicit nearby action is required after direct or refreshed `place=near`.
- ADRs 0001–0004 cover the adopted React slice, URL/nearby state, featured public catalog, and explicit co-host roles. No prior ADR was superseded.

## Release gate and outcome measures

- Automated keyboard coverage passed, but a person has not completed the critical journeys by keyboard or with two representative assistive-technology setups. Task T031 and release remain open until those checks are recorded.
- SC-001 and SC-002 need at least ten first-time intended-audience visitors. SC-008 needs hosted pilot conditions. All three remain unverified.
