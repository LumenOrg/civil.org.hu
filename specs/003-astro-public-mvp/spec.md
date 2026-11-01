# Feature Specification: Astro Public MVP Migration

**Feature Branch**: `develop` (current Git branch; Spec Kit feature identifier: `003-astro-public-mvp`)
**Created**: 2026-11-01
**Status**: Draft
**Input**: Migrate the existing React/React Router public proof of concept to an Astro-based MVP while retaining React and Carbon where their interaction or component behavior warrants it.

## User Scenarios and Testing

### User Story 1 - Browse the public hub and profiles (Priority: P1)

As a visitor, I can open the homepage and follow featured organization and event links to directly accessible profiles, with the same useful content and Hungarian presentation as the current prototype.

**Independent Test**: Open `/`, `/o/:slug`, and `/e/:slug` in fresh sessions; inspect raw HTML and unknown-route status, then navigate by keyboard from the hub to profiles and back.

**Acceptance Scenarios**:

1. The homepage retains its hero, search entry, featured organizations, eligible upcoming events, and attributed news/grant examples in their existing reading order.
2. Organization and event URLs render their public details in the initial HTML on direct load and refresh. Unknown slugs and routes return a useful page with HTTP 404.
3. Organization profiles still group hosted and co-hosted events into upcoming and past sections, without duplicates or empty sections.
4. Upcoming content and search results use the Hungarian day boundary, including when a page stays open across midnight.
5. Every mock profile has a link from a simple Astro-rendered browse surface, so search JavaScript is not the only discovery path.

### User Story 2 - Search and refine (Priority: P1)

As a visitor, I can submit a homepage search, refine it on `/search`, share its address, and use nearby search only after choosing to disclose my current location.

**Independent Test**: Search from home, refine each criterion, use Back/Forward, refresh and directly open query URLs, then test allowed and denied geolocation.

**Acceptance Scenarios**:

1. Homepage criteria submit to `/search`; default criteria show organization results without an account or location permission.
2. The results page updates after criteria changes, preserves other applicable criteria, and keeps type, topic, and listed place in the URL without per-keystroke history entries.
3. Direct and refreshed query URLs restore shareable criteria. Selecting Near me on the homepage carries only `place=near`; the results page requests an explicit location action before nearby results. Precise coordinates never enter a URL or browser storage.
4. Loading, no matches, empty catalog, invalid query, and retrieval failure remain distinct and actionable.

### User Story 3 - Use the migrated interface accessibly (Priority: P1)

As a visitor using a keyboard, assistive technology, or narrow screen, I can complete the same hub, search, and profile journeys.

**Independent Test**: Repeat primary flows by keyboard and representative assistive technology and at 320 CSS pixels; inspect server-rendered HTML and hydrated controls.

**Acceptance Scenarios**:

1. Navigation, search controls, results, errors, and profiles have meaningful labels, landmarks, headings, visible focus, and perceivable updates.
2. The existing Carbon components and visual tokens remain recognizable where applicable, without hydrating an entire page merely to display static content.
3. Astro owns public routes and delivers useful HTML for each route before optional client behavior runs. Profile names and descriptions remain available with JavaScript disabled.

## Requirements

- **FR-001**: Astro MUST own `/`, `/search`, `/o/:slug`, `/e/:slug`, and not-found behavior. React Router MUST no longer own navigation after migration. Cards and search results MUST keep linking to the existing profile paths.
- **FR-002**: The existing homepage, search, organization, event, and not-found journeys defined by `specs/001-civic-directory-discovery/spec.md` and `specs/002-civic-hub-homepage/spec.md` MUST retain their user-visible behavior except for two explicit mock-MVP changes: static hub/profile fixtures are validated at build time instead of offering client loading/retry, and a homepage Near me choice navigates to an unresolved results state where the visitor explicitly activates location. Interactive search still distinguishes client load failure from no matches.
- **FR-003**: Static or mostly static page regions MUST be Astro-rendered. React hydration MUST be limited to interactions that need client state, such as Carbon search controls, live refinement, nearby permission, or time-sensitive updates. A React component rendered to HTML without hydration is acceptable where Carbon provides the applicable UI.
- **FR-004**: Applicable Carbon components and existing design tokens MUST be reused. A custom replacement MUST be justified by a documented product interaction or a demonstrated Carbon/Astro incompatibility and meet equivalent accessibility requirements.
- **FR-005**: Existing TypeScript domain types, pure filtering, criteria serialization, catalog validation, mock data, and editorial selection logic SHOULD be reused with only the changes needed for Astro routing and rendering.
- **FR-006**: The pnpm TypeScript workspace and Changesets configuration MUST remain functional. Remove React Router and any Vite-only application dependencies or entrypoints once no longer referenced; retain test tooling actually used.
- **FR-007**: The MVP MUST keep local mock catalog and editorial data. Supabase, Algolia, authentication, admin workflows, and deployment infrastructure are outside this migration.
- **FR-008**: The migration MUST proceed in reviewable slices with a working route and journey verification gate before deleting the old app shell. Each slice MUST avoid unnecessary new layers or packages.
- **FR-009**: Direct route loads, query URL behavior, browser history, transient nearby position, Hungarian midnight behavior, empty/failure states, keyboard access, responsive layout, and representative assistive-technology use MUST be verified against the existing public contract. Tests coupled to Vite module URLs MUST be adapted to the new data boundary.
- **FR-010**: The architectural pivot MUST receive a short ADR in `docs/adr/`, linked to the prior public-portal architecture record, as part of implementation.
- **FR-011**: Each fixture-backed profile MUST expose its primary content, unique Hungarian title and description, language metadata, and appropriate Open Graph information in the initial HTML. The mock build MUST use `noindex`; it MUST NOT emit a sitemap of fictional entries or Event structured data that could imply a real published event. Absolute canonical tags require a confirmed site origin.
- **FR-012**: A simple Astro-rendered browse surface MUST link to every mock organization and event profile without relying on search JavaScript. `/search` and filter query variants MUST remain `noindex`; future published pages require a separate index/canonical/sitemap policy before public indexing.
- **FR-013**: Unknown profile slugs and routes MUST return HTTP 404 with a useful recovery link in local Astro preview. Non-public record filtering and 404 behavior for real data remain a later server-read acceptance gate.

## Key Data and State

No new domain entity is introduced. Existing `Organization`, `Event`, `Location`, topic, `SearchCriteria`, featured references, and news/grant examples remain. Migration-specific state comprises the shareable criteria URL, an ephemeral nearby position for the current journey, catalog load/error status, and the current Hungarian day used to classify events.

## Scope Boundaries

This is a mock-data public-portal framework and routing migration within `apps/portal`, not a change to the root temporary coming-soon site or its Wrangler deployment. No live data store, public API, authentication, admin SPA, search service, runtime sitemap, or deployment adapter is chosen here. The accepted SEO architecture's Astro SSR → public read Worker → Supabase detail path, publication filtering, runtime sitemap, browser Algolia, and caching remain separate proof-of-concept and implementation slices. This feature does not establish production indexability or trust boundaries.

## Success Criteria

- **SC-001**: All current public routes and direct links work after an Astro production build and local preview; an unknown URL has a useful not-found response.
- **SC-002**: Existing automated domain, route, search, accessibility, and performance checks pass after updating framework-coupled test setup; no known primary journey is silently dropped.
- **SC-003**: Automated and manual checks confirm URL criteria restoration, history behavior, nearby permission privacy, and event eligibility at the Hungarian day boundary.
- **SC-004**: Every public route has meaningful prerendered HTML, and hydration is confined to documented interactive regions.
- **SC-005**: Keyboard journeys, 320 CSS pixel layout, and two representative assistive-technology journeys are checked before claiming accessibility parity. If the manual checks have not run, report them as unverified.
- **SC-006**: Root workspace scripts/Changesets and portal typecheck, tests, build, and browser suite remain runnable with the documented pnpm commands.
- **SC-007**: Raw HTTP and JavaScript-disabled checks find primary profile content and metadata at every `/o/:slug` and `/e/:slug` route; every mock profile URL is reachable from HTML links; `/search` and fixture-backed pages declare `noindex`.
- **SC-008**: Unknown organization or event slugs and unknown paths return HTTP 404 in local preview; all newly generated card and result links keep the existing `/o/` and `/e/` paths.

## Assumptions

- The migration preserves the current fictional-example labeling and existing Hungarian-first copy.
- Static generation is preferred for this mock-data iteration. Date-sensitive behavior needs an explicit client-time strategy and a documented fixture rebuild policy; an old static artifact cannot guarantee fresh no-JavaScript event categorization after a day change.
- The public site origin has not been selected. This mock build stays `noindex`, and absolute canonical tags wait for a confirmed origin.
- Existing `002` public UI contract remains the behavioral baseline; this migration may change implementation and test seams, not the established journey semantics.
