# Civil Portal discovery prototype

This private workspace app demonstrates a civic hub and public discovery of fictional civil organizations and events. It runs entirely from local TypeScript fixtures. The repository root still contains the separate temporary coming-soon page.

## Run locally

Use Node.js 22.23.4 or newer on a supported even-numbered release, and pnpm. From the repository root:

```sh
pnpm install
pnpm dev
```

Open the address printed by Next.js/vinext. No account, API key, database, or environment file is needed.

## Verify

```sh
pnpm --filter @civilportal/portal typecheck
pnpm --filter @civilportal/portal test
pnpm --filter @civilportal/portal build
pnpm --filter @civilportal/portal preview
pnpm --filter @civilportal/portal test:e2e
pnpm exec changeset status
```

The browser suite builds the Next.js production app and uses local Next.js preview with Chromium. Install it with `pnpm --filter @civilportal/portal exec playwright install chromium` if Playwright requests it. The home page has a search card and curated examples. Submitting opens `/search`; results there refine as criteria change. The URL holds type, topic, and place, never coordinates. Choosing Near me at home sends only a marker; location permission is requested by a separate results-page action. A direct or refreshed nearby URL requires a fresh location action.

For the production Worker runtime, use `pnpm --filter @civilportal/portal build:vinext` followed by `pnpm --filter @civilportal/portal start:vinext`. This starts a local workerd preview at `http://127.0.0.1:4173`. Stop that preview before running `PORTAL_PREVIEW=worker pnpm --filter @civilportal/portal test:e2e`, which builds and starts its own Worker preview. `pnpm deploy:dry-run` builds and validates the portal's Cloudflare package without uploading it. See the [migration validation record](../../specs/004-nextjs-vinext-migration/quickstart.md) for actual results and limits.

Search fixtures live in `src/catalog/`; they are invented examples. A stable fixture reference timestamp keeps organization and event dates aligned across server and browser builds. Rebuild when fixture content or dates change. Featured organization and event IDs plus manual news/grant examples live in `src/catalog/homeContent.ts`; `src/catalog/selectHomeContent.ts` resolves them against the validated fixture catalog. News/grant examples show source names without outbound links. There is no RSS feed or CMS. `src/search/` contains local filtering and approximate nearby distance logic. The predefined place list includes smaller cities and a Budapest district.

Next.js Pages Router statically renders the hub and search shell and serves organization/event profile routes with public fixture data. The home browse section links every fixture profile, including past events. Profiles and metadata work without JavaScript; query-specific results and Carbon search controls require it. A static snapshot can show stale no-JavaScript event grouping after a date change. The mock build is `noindex` and emits no sitemap or Event structured data for fictional entries. Absolute canonical metadata waits for a confirmed public site origin.

## Versions and changes

Changesets records app version and changelog changes manually:

```sh
pnpm exec changeset add
pnpm exec changeset status
pnpm exec changeset version
```

`version` updates package versions and changelogs in the workspace. There is no publishing or release automation.

## Current limits

Organization and event records are pre-populated. There is no sign-in, editing, administration, event publishing, or payment flow. The Next.js/vinext production build and a Worker-compatible deployment path use Cloudflare configuration; see [ADR 0006](../../docs/adr/0006-nextjs-vinext-migration.md). Publication-filtered Supabase data, runtime sitemap and robots policy, origin/canonical metadata, and Algolia indexing remain separate proof-of-concept gates.

The UI targets WCAG 2.2 AA. Automated tests cover several keyboard, small-screen, and accessibility checks; two manual screen-reader/browser journeys and user outcome studies are still required before making a conformance or success claim. See `specs/004-nextjs-vinext-migration/quickstart.md` from the repository root.
