# Quickstart and Validation: Civic Hub Homepage

This is the Phase 1 validation guide for [the plan](plan.md) and [public UI contract](contracts/public-ui.md). It describes checks to run after implementation; it does not report that they have passed.

## Prerequisites and local run

- Node.js 22.12 or newer, pnpm from the repository's `packageManager` field, and local Chromium for the browser suite.
- From the repository root, install dependencies if needed and start the public prototype:

```sh
pnpm install
pnpm --filter @civilportal/portal dev
```

Open the address printed by Vite. The prototype uses fictional catalog fixtures; no account, API key, database, or external news feed is required. If Playwright requests Chromium, install it with `pnpm --filter @civilportal/portal exec playwright install chromium`.

## Automated checks

From the repository root:

```sh
pnpm --filter @civilportal/portal typecheck
pnpm --filter @civilportal/portal test
pnpm --filter @civilportal/portal build
pnpm --filter @civilportal/portal test:e2e
```

Update browser tests that currently expect results on `/`, including `apps/portal/tests/search.spec.ts`, `events.spec.ts`, `browse.spec.ts`, and `accessibility.spec.ts`. Test URL parsing/serialization, invalid query values, return navigation, the explicit nearby reactivation action after refresh, Hungarian midnight boundaries, featured-selection filtering after an entity is removed from the public catalog, co-host deduplication, and static news validation where the risk belongs. Keep the existing 100-organization/100-event timing scenario as local evidence only; SC-008 needs hosted-pilot conditions.

## Manual acceptance journeys

1. Open `/` at desktop and 320 CSS pixels. Confirm header/hero/search/featured organizations/upcoming events/news order; no result list is present. Open one organization and one event profile. Read a news/grant item and confirm its source name is visible without an outbound link. Confirm fictional examples are labeled.
2. Set an event topic and listed place on home. Submit with button, then repeat by Enter. Confirm `/search` shows the same card, values, and event-only results. Change topic and type on results; confirm live updates and stable applicable values. Back/Forward and refresh must keep visible controls aligned with results.
3. Open `/search` directly with defaults, then with a valid query, unknown type, and unknown place. Confirm default/correction states and no broken control. Test zero matches, empty catalog, loading failure, and retry without losing criteria.
4. Choose Near me, allow location, submit, and verify nearby results. Refresh `/search?place=near`; confirm no automatic permission request, restored position, or misleading Anywhere results. Use the separate “A helyzetem használata” action while Near me is already selected, or choose a manual fallback. Repeat with denied/unavailable permission.
5. Open organization profiles for a host, co-host, and organization with no events. Confirm upcoming/past grouping, roles, once-only listing, event links, and direct profile refresh. Check date rollover at a fixed Hungarian midnight in browser tests.
6. Complete the journeys by keyboard and with two representative assistive-technology setups. Check route-title/focus changes, live count/state announcements, visible focus, link names, heading order, and lack of horizontal scrolling at 320 CSS pixels.

## Evidence to record

Record automated command outcomes and versions, completed keyboard and two-setup assistive-technology journeys, any failed cases, and design-system/contrast review. Do not treat an internal P1 demo as releasable until the manual accessibility gate passes. For SC-001 and SC-002, recruit at least ten first-time intended-audience visitors and record completion plus elapsed time. Until these studies and hosted performance checks run, mark those success criteria unverified rather than inferred from automated tests.
