# Research: Astro Public MVP Migration

## Static Astro routing and the public route map

**Decision**: Use Astro's default static output for this mock-data iteration. Create `/`, `/search`, the existing `/o/[slug]` and `/e/[slug]` profile routes, and a not-found page. Enumerate valid slugs from the validated fixture catalog with `getStaticPaths`. Cards and results keep linking to `/o/` and `/e/`. Keep normal document navigation.

**Rationale**: The public catalog is local and finite, and no request-time data or authenticated state exists. Static routes produce initial profile HTML and avoid selecting a server adapter or host during this migration. Existing profile addresses remain stable. Astro owns routing without a React root.

**Alternatives considered**: An on-demand `/search` route would render query-specific HTML but requires a server adapter and hosting decision. A React Router catch-all would retain the existing full SPA. Astro's `ClientRouter` would add client navigation behavior without solving a mock-MVP need.

**References**: [Astro routing](https://docs.astro.build/en/reference/routing-reference/), [view transitions](https://docs.astro.build/en/guides/view-transitions/).

## SEO boundary and crawler-independent discovery

**Decision**: Treat this as a noindex mock-data migration, not the published-content SEO vertical slice. Render full profile content, unique Hungarian titles/descriptions, language and appropriate Open Graph metadata in initial HTML. A small Astro browse section links every fixture profile without search JavaScript. Keep `/search` and all fixture-backed pages noindex; do not emit a sitemap or Event structured data for fictional records. Emit absolute canonical tags only after the public site origin is confirmed. Check raw HTTP HTML, JavaScript-disabled navigation, and HTTP 404 for unknown routes. Defer production Astro SSR → public read Worker → Supabase, publication-aware statuses, runtime sitemap freshness, browser Algolia, and caching to their separate proof of concept.

**Rationale**: The accepted November 2026 SEO architecture note distinguishes published public content from browser search and requires an independent HTML discovery path. Static fixtures can prove Astro rendering and navigation, but cannot prove real publication filtering, sitemap freshness, or Cloudflare delivery. A fictional sitemap or indexable event markup would imply records are real.

**Alternatives considered**: Adding Worker/Supabase/Algolia here exceeds the user's mock-data migration scope. Keeping only featured links leaves unfeatured profiles dependent on JavaScript search. Generating every filtered search URL as a landing page creates unbounded duplicate URLs.

## React and Carbon boundary

**Decision**: Keep React 19 and `@carbon/react`. Render applicable noninteractive Carbon components to HTML without hydration when they fit. Use `@astrojs/react` hydration only for the search sentence, live results/criteria state, geolocation, and any date-sensitive region that truly requires client updates. Prefer `.astro` for layout, landmarks, static content, and profile structure. Verify representative Carbon controls during Astro build and browser checks before relying on server rendering.

**Rationale**: Astro supports React components as static HTML by default; `client:*` is explicit. This preserves Carbon's controls and current tokens while reducing the hydrated surface. React components cannot import `.astro` children, so islands should remain leaf-like and take serializable props.

**Alternatives considered**: Hydrating every page would carry the old SPA cost. Recreating Carbon controls in Astro would violate the Carbon-first rule and add accessibility work. `client:only` should be a documented exception only if a specific component fails Astro server rendering.

**References**: [React integration](https://docs.astro.build/en/guides/integrations-guide/react/), [hydration directives](https://docs.astro.build/en/reference/directives-reference/), [framework components](https://docs.astro.build/en/guides/framework-components/), [Carbon React](https://github.com/carbon-design-system/carbon/blob/main/packages/react/README.md).

## Search URL and client enhancement

**Decision**: Keep `/search` a static noindex Astro route with a prerendered heading and one server-rendered React island owning the Carbon controls and pending-results state. The island reuses `parseSearchCriteria`, `serializeSearchCriteria`, filters, and results semantics. It reads `location.search` on startup and `popstate`, updates the URL with `replaceState` for refinements, and uses a normal navigation from home. Query-specific results become correct when the island runs; the static HTML cannot know a visitor's query at build time. Provide a no-JavaScript link to the HTML browse surface, document the JavaScript dependency, and test direct query loads after hydration.

**Rationale**: Current search already needs client state for Carbon comboboxes, live refinement, and geolocation. A static shell keeps hosting undecided and confines the query limitation to the interactive search journey.

**Alternatives considered**: On-demand Astro rendering would give query-specific initial HTML but introduce an adapter/runtime now. Generating every query combination is impossible for free text. A large top-level React app would erase the intended migration boundary.

**Reference**: [Astro pages and rendering](https://docs.astro.build/en/reference/routing-reference/).

## Nearby position across document navigation

**Decision**: Keep precise coordinates out of query strings, cookies, and all browser storage. A home Near me choice carries only `place=near` to `/search`; the results page shows an explicit action to request location before displaying nearby results. Hold a granted position only in that active island's memory. A direct visit or refresh requires another explicit action. Tests assert no coordinates in URL, cookies, localStorage, or sessionStorage. This is an explicit mock-MVP change to the prior home-to-results transient-position behavior.

**Rationale**: A full Astro document navigation loses React Router's in-memory route state. Requesting location on results avoids a storage handoff, keeps coordinates transient, and preserves a normal document navigation. The added visitor action is visible and accessible.

**Alternatives considered**: Persisting coordinates even briefly in session storage creates an abandoned-navigation cleanup risk. Retaining React Router only for state transfer undermines Astro route ownership. Automatic geolocation on arrival would request permission without the new explicit results-page action.

## Mock catalog and Hungarian day boundary

**Decision**: Freeze one ISO reference date at build time and use it in both Astro route generation and the browser's existing `loadCatalog` fixture import; validate both against the same catalog rules. Preserve client loading/error/retry states because the search island still loads its bundled catalog asynchronously. Do not independently call `createEvents(new Date())` in browser code after pages have been generated. Keep date-sensitive upcoming/past classification responsive to the current `Europe/Budapest` day, including a midnight timer in the small sections that need it. Rebuild the static mock site when fixture dates or content change; document that an old artifact cannot guarantee fresh no-JavaScript event categorization. Use deterministic reference dates in tests.

**Rationale**: The current mock events are relative to module evaluation. A shared frozen build seed keeps separately bundled server/client fixture copies equivalent while retaining the current retryable client load. Static generation cannot change already-published HTML at midnight; a narrow client enhancement can remove expired upcoming claims for active browsers while the fixture/build cadence is explicit.

**Alternatives considered**: A request-time server would keep dates fresh but adds a runtime. Rebuilding implicitly on a schedule would introduce deployment infrastructure outside scope. Hydrating the whole page for a date check is unnecessary.

## Data structure, styling, and dependencies

**Decision**: Keep typed fixture modules and pure search/domain functions in their existing directories. Import existing Carbon Sass theme and token CSS from the Astro layout, with only targeted CSS fixes after visual comparison. Retain pnpm workspace and Changesets. Add `astro`, `@astrojs/react`, and the development-only `@astrojs/check` package for `.astro` type checking; verify TypeScript peer compatibility before pinning. Current Astro documentation requires Node.js 22.23.4+ or another supported even-numbered release, above the portal README's current 22.12 minimum. Remove `react-router`, `@vitejs/plugin-react`, the Vite app entry/config, and unused packages only after route and test migration. Keep Vitest, Playwright, Sass, TypeScript, React, and Carbon while used.

**Rationale**: Existing types and fixture logic already form a small, useful boundary. Content collections would add a second content model for local typed TS fixtures; they can be reconsidered for editorial authoring later. Astro uses Vite internally, so an explicit Vite application entry is not needed, although test configuration may still use Vite/Vitest.

**Alternatives considered**: Moving all fixtures into content collections or a new shared package offers no current benefit. Adopting Supabase, Algolia, authentication, or a deploy adapter would expand scope before their proof-of-concept gates.

**References**: [Astro install requirements](https://docs.astro.build/install-and-setup/), [Astro TypeScript and check](https://docs.astro.build/en/guides/typescript/), [Astro styling](https://docs.astro.build/en/guides/styling/), [content collections](https://docs.astro.build/en/guides/content-collections/), [React integration](https://docs.astro.build/en/guides/integrations-guide/react/).

## Test migration and architecture record

**Decision**: Preserve meaningful Vitest and Playwright behavior checks, run route checks against Astro preview, and replace Vite source-module interception tests with focused catalog/state tests. Move Vitest's jsdom/include/Sass settings to `vitest.config.ts` before deleting the Vite app config. Measure mock browser search separately from the 100/100 pure-filter benchmark; hosted-pilot timing remains unverified. Add a provisional ADR linked to `docs/adr/0001-public-portal-prototype.md`. Do not claim the constitution's production-like auth/publication/deployment gates have passed.

**Rationale**: Current tests cover useful user behavior, but module URL interception is coupled to Vite dev output. The constitution requires a dated record for adopted architecture and truthful verification.

**Alternatives considered**: Keeping the test interception pattern would make the suite pass only in one development mode. Rewriting all tests or adding an API solely for tests would be unnecessary scope.
