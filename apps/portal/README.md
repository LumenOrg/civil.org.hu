# Civil Portal discovery prototype

This private workspace app demonstrates a civic hub and public discovery of fictional civil organizations and events. It runs entirely from local TypeScript fixtures. The repository root still contains the separate temporary coming-soon page.

## Run locally

Use Node.js 22.12 or newer and pnpm. From the repository root:

```sh
pnpm install
pnpm --filter @civilportal/portal dev
```

Open the address printed by Vite. No account, API key, database, or environment file is needed.

## Verify

```sh
pnpm --filter @civilportal/portal typecheck
pnpm --filter @civilportal/portal test
pnpm --filter @civilportal/portal build
pnpm --filter @civilportal/portal test:e2e
```

The browser suite uses local Chromium. Install it with `pnpm --filter @civilportal/portal exec playwright install chromium` if Playwright requests it. The home page has a shared search card and curated examples. Submitting opens `/search`; results there refine as criteria change. The URL holds type, topic, and place, never coordinates. A direct or refreshed nearby URL requires a fresh location action.

Search fixtures live in `src/catalog/`; they are invented examples, including dates relative to the demo clock. Featured organization and event IDs plus manual news/grant examples live in `src/catalog/homeContent.ts`; `src/catalog/selectHomeContent.ts` resolves them against the public fixture catalog. News/grant examples show source names without outbound links. There is no RSS feed or CMS. `src/search/` contains local filtering and approximate nearby distance logic. The predefined place list includes smaller cities and a Budapest district.

## Versions and changes

Changesets records app version and changelog changes manually:

```sh
pnpm exec changeset add
pnpm exec changeset status
pnpm exec changeset version
```

`version` updates package versions and changelogs in the workspace. There is no publishing or release automation.

## Current limits

Organization and event records are pre-populated. There is no sign-in, editing, administration, event publishing, or payment flow. A future Supabase/PostgreSQL store, thin API, and Algolia search can replace `src/catalog/` loading and `src/search/` filtering when the product experience warrants them. They are not needed to run this prototype.

The UI targets WCAG 2.2 AA. Automated tests cover several keyboard, small-screen, and accessibility checks; two manual screen-reader/browser journeys and user outcome studies are still required before making a conformance or success claim. See `specs/002-civic-hub-homepage/validation.md` from the repository root.
