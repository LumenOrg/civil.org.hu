# Research: Civic Directory Discovery

## 1. Delivery boundary

**Decision:** Build a runnable organization-only local prototype first. Complete the
current feature afterward with pre-populated event results, direct event profiles, and
the same search sentence. Do not expose an active Events choice before both work.

**Rationale:** The latest instruction explicitly prioritizes the homepage, organization
search, and profile journey without services or credentials. The current spec also requires
event discovery (Story 3, FR-004, FR-010). Two increments satisfy both directions without
building event publishing or administration.

**Alternatives considered:** Build event search in the first increment (more surface before
the core interaction is validated); leave Events as a nonfunctional option (fails the spec).

## 2. Local workspace and frontend

**Decision:** Use a pnpm workspace with one React and TypeScript app under apps/portal,
built with Vite. Keep the existing root coming-soon site and Wrangler configuration as
the visual reference; the prototype runs locally from the new app. Require Node 22.12 or
newer for the chosen development and test tooling.

**Rationale:** Vite has a React and TypeScript starting path and local build. One workspace
app establishes the monorepo layout without inventing backend or shared packages.

**Alternatives considered:** A full multi-app scaffold (unused configuration); converting
the current landing page in place (loses the reference before the prototype is evaluated).

**Sources:** [Vite getting started](https://vite.dev/guide/),
[Vitest getting started](https://vitest.dev/guide/).

## 2.1. Workspace versioning

**Decision:** Install @changesets/cli as a root pnpm development dependency during
initial scaffolding. Initialize .changeset/config.json with the standard changelog
generator, baseBranch set to master (the current remote default), and
privatePackages set to version private packages without tagging them. Give the
private @civilportal/portal app an initial 0.0.0 version. Add changesets and apply
version/changelog updates manually through pnpm exec changeset add and
pnpm exec changeset version; do not add publishing or release automation.

**Rationale:** Changesets otherwise skips versioning private packages. The app's
package.json needs name, private, and version fields; the pnpm workspace and one root
CLI dependency are sufficient. Manual versioning keeps the prototype workflow small.
If the integration branch changes from master, update baseBranch deliberately.
User-visible prototype increments receive changeset entries; changelogs are generated
only when a maintainer deliberately runs the version command.

**Alternatives considered:** Defer version records (contrary to the day-one decision);
enable private-package tags or publishing (unneeded now); add release CI (premature).

**Sources:** [Changesets configuration](https://changesets.dev/guide/config),
[private app versioning](https://changesets.dev/guide/beyond-npm),
[manual version and changelog command](https://changesets.dev/guide/versioning-and-publishing).

## 3. Carbon, visual continuity, and accessible controls

**Decision:** Use Carbon React components for the sentence's individual controls and
standard interface elements. Use one small Sass theme override plus app-level design
tokens to carry the existing cream, green, sage, and orange-focus palette. Compose
content-type select, free-text topic search with selectable topic suggestions, and
geographic-scope autocomplete into a sentence. Each control keeps its own accessible name;
the surrounding sentence is not its only label.

**Rationale:** Carbon supports token-based theme customization and provides component
keyboard foundations. Its Search component leaves result messaging to the application.
A composed form is simpler and more robust than a custom composite input.

**Alternatives considered:** Restyle each Carbon internal selector (fragile); create a
custom all-in-one widget (more accessibility work); omit Carbon (contrary to the stated
frontend preference).

**Sources:** [Carbon React package](https://github.com/carbon-design-system/carbon/blob/main/packages/react/README.md),
[Carbon themes](https://www.carbondesignsystem.com/building-blocks/foundations/themes/overview),
[Carbon Search accessibility](https://www.carbondesignsystem.com/building-blocks/core/components/search/accessibility).

## 4. Local catalog and search

**Decision:** Put fictional, typed public fixtures in the portal app. Use a small
catalog-loading function and a pure local search function. The first increment covers
organizations; the second adds event fixtures. Search is case- and accent-insensitive
for Hungarian names and labels, with exact-name matches first and then alphabetical
order. Explain the order on the results page. Use a flat predefined list with stable
`locationId` values for smaller cities and districts of larger cities, unambiguous
Hungarian labels, and representative center points in fixtures. Let visitors select a
listed location through autocomplete. For the prototype, "near me" uses representative
location points within a visibly stated approximate 25 km distance of the visitor's
granted location.

**Rationale:** This gives usable discovery without a database or external search service.
One catalog boundary permits a later thin API without a generic repository hierarchy.
The fixed radius resolves the spec's open product parameter for prototyping.
The same location vocabulary can serve a future admin autocomplete without building
the admin UI now. Exact event coordinates, geoqueries, and a configurable radius belong
to later database and search integration work.

**Alternatives considered:** Supabase and Algolia now (credentials and synchronization
before product validation); an index library (unneeded at mock scale); free-form geocoding
(external service and additional ambiguity).

## 5. Navigation and error states

**Decision:** Use standard client-side routing for the homepage and stable organization
and event profile paths. A direct profile load, browser Back, and invalid path must work
in local development and preview. The catalog-loading boundary can report success, empty data,
or failure, so the interface can distinguish empty collection, zero matches, and retrieval
error. Do not store precise visitor location in a shareable URL.

**Rationale:** Shareable profile addresses and truthful error states are explicit spec
requirements. A small routing dependency is clearer than reimplementing browser history.
Any future static host must serve the app entry for profile paths.

**Alternatives considered:** Hash URLs (weaker profile addresses); hand-written history
handling (unnecessary custom behavior); treating failure as zero matches (fails the spec).

**Sources:** [React Router declarative routing](https://reactrouter.com/start/declarative/routing),
[Vite production build](https://vite.dev/guide/build).

## 6. Validation and deferred infrastructure

**Decision:** Use TypeScript checking and a production build, Vitest for the pure search
rules, and a small Playwright journey suite with automated accessibility checks. Manually
check keyboard, focus, mobile layout, and two representative screen-reader setups before
claiming WCAG 2.2 AA conformance. Keep Supabase, Algolia, a thin API, authentication,
administration, and cloud deployment as future considerations, with no code or credentials
for them in this feature.

**Rationale:** Automated checks catch regressions but do not establish complete
accessibility conformance. The current prototype has no backend integration to test.

**Alternatives considered:** No journey testing (misses routing and accessibility);
full infrastructure and service-level tests now (cost without current user value).

**Sources:** [WCAG 2.2](https://www.w3.org/TR/WCAG22/),
[Playwright accessibility testing](https://playwright.dev/docs/accessibility-testing).

## Open decisions for a later release

- Confirm production hosting and direct-profile path fallback before deployment.
- Validate real organization content, consent, and contact publication before replacing
  fictional fixtures.
- Choose the eventual API, Supabase, and Algolia integration only after the prototype
  demonstrates the discovery journey and a production-like proof of concept passes.
- Decide how the full MVP's admin workflows belong to later features. The public
  discovery prototype alone must not be presented as a complete MVP launch.
- When event database CRUD is implemented, store event geocoordinates for future
  geoquery search; keep the prototype's `locationId` and representative points separate
  from that later precise event location data.
