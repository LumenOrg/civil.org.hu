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

From `apps/portal` after vinext initialization:

```bash
npx vinext check
pnpm run build:vinext
npx @vinext/cloudflare deploy --dry-run
```

Expected:
- Compatibility review reports no unresolved high-impact API or module issue.
- The vinext build completes.
- A Worker-compatible preview serves `/`, `/search`, organization/event profiles, and not-found routes.
- Build output contains no Node-only request-time dependency.
- Wrangler deploy validation succeeds before real deployment.

## HTTP and Metadata Validation

For a running preview:

- Confirm HTTP 200 for `/`, `/search`, and every fixture profile.
- Confirm unknown organization/event slugs and unknown routes return useful 404 responses.
- Confirm every public route contains `noindex, nofollow`.
- Confirm no JavaScript or delayed hydration removes primary profile content and navigation.
- Confirm every organization and event profile is reachable from the HTML browse surface.
