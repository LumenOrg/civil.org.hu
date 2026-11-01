# Implementation Plan: Civic Hub Homepage

**Branch**: `develop` (actual Git branch; Spec Kit feature identifier: `002-civic-hub-homepage`) | **Date**: 2026-11-01 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/002-civic-hub-homepage/spec.md`

## Summary

Turn the existing public discovery prototype into a civic hub. The homepage keeps the current search card near the top, then shows curated organizations, upcoming events, and manual news/grant items. Submitting search opens `/search`; that page uses the same card and updates results live as criteria change. Organization profiles gain upcoming and past events for both host and explicit co-host roles. The shared portal header adopts the exact mark from the temporary coming-soon page. Implement this within `apps/portal` using its existing catalog, search functions, Carbon components, and tests; no backend or new dependency is needed.

## Technical Context

**Language/Version**: TypeScript 7, React 19, Node.js 22.12 or newer per `apps/portal/README.md`.

**Primary Dependencies**: `react-router` 8, `@carbon/react` 1, Vite 8; use already installed packages.

**Storage**: Local TypeScript catalog fixtures and static editorial selections/items. News/grant items contain source names but no external destination URLs. Browser URL carries shareable search criteria; precise geolocation remains transient. No production database or RSS store.

**Testing**: `tsc --noEmit`, Vitest, Vite build, Playwright with Chromium and axe. Manual keyboard and representative assistive-technology journeys remain necessary.

**Target Platform**: Public browser app at local/preview routes, including direct `/search`, `/o/:slug`, and `/e/:slug` loads. Hosted deployment requires the same route fallback already needed by existing profiles.

**Project Type**: Single public web application in a pnpm workspace; no new service.

**Performance Goals**: Preserve spec SC-008: 95% of searches give results or clear failure feedback within three seconds with at least 100 organizations and 100 events under normal pilot conditions. Local timing is preliminary evidence, not hosted-pilot proof.

**Constraints**: Hungarian-first copy and date boundaries; keyboard and assistive-technology access; Carbon-first components and design tokens; no precise coordinates in URLs; curated content separate from search relevance; fictional fixtures clearly identified.

**Scale/Scope**: Homepage, one new results route, two existing public profile routes, up to three items per editorial section, and focused extensions to event role data. No CMS, RSS integration, auth, or public API.

## Constitution Check

*GATE: Checked before Phase 0 research and again after Phase 1 design.*

| Principle or constraint | Pre-research gate | Post-design check |
| --- | --- | --- |
| I. Accessible Civic Utility | Pass: anonymous discovery remains central; search, hub, and profile journeys require semantic controls, focus, and perceivable updates. | Pass only as a design: [public UI contract](contracts/public-ui.md) specifies route focus, live status, keyboard access, 320-pixel layout, and manual assistive-technology validation. Release remains gated on that validation. |
| II. Server-Owned Trust Boundaries | Pass: no admin or organization-scoped capability is introduced. | Pass: no client-side publication or authorization claim; future public projection must be filtered upstream. |
| III. Private Evidence and Safe Publication | Pass for organization/event fixtures: no private records or verification files are accessed. | Public catalog inputs are assumed prefiltered; missing references are dropped. News/grant items contain attributed text and no new external URLs. Production unpublication and future news links require separate server-side validation work. |
| IV. Narrow, Sustainable Architecture | Pass: public Organization/Event discovery stays central. User-requested news is a manual informational block, not a post system. | Pass: local references and fixtures, existing search, and one route avoid new services. Explicit co-host IDs preserve the contributor distinction. RSS/CMS remain outside scope. |
| V. Reproducible, Evidence-Led Delivery | Pass: focused validation can use existing pnpm, Vitest, Playwright, and accessibility checks. | Pass: [quickstart](quickstart.md) separates automated checks, manual journeys, and outcome measures; no production-like platform claim is made. |
| VI. Carbon-First UI Implementation | Pass: existing Carbon form, Tiles, Grid/Column, and cards can be composed. | Pass: the product-specific SVG brand mark is the documented exception; other controls and surfaces use Carbon or existing composition with project/Carbon tokens. |
| Product and architecture constraints | Pass: default event results remain upcoming and old events remain directly reachable. No commitment to candidate backend/search vendors. | Pass: date-aware featured and profile views use the same Hungarian day rule. Browser UI contract changes the old homepage-results contract explicitly. |

**Gate result**: The fixture-only public catalog and unlinked editorial news design pass for this prototype slice. A full feature release still requires the manual assistive-technology checks. Before real organization/event content, upstream publication filtering and editorial verification remain required; prototype fixtures do not prove those behaviors. Outbound news links require a separate compliant design.

## Project Structure

### Documentation (this feature)

```text
specs/002-civic-hub-homepage/
├── spec.md
├── checklists/requirements.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/public-ui.md
├── quickstart.md
└── tasks.md                 # Created by a later speckit-tasks run
```

### Source Code (repository root)

```text
public/index.html               # Source of the reference inline SVG only
apps/portal/
├── src/
│   ├── App.tsx                 # Shared brand header and /search route
│   ├── pages/
│   │   ├── HomePage.tsx        # Hero, search draft, curated hub sections
│   │   ├── SearchPage.tsx      # URL criteria, live results, near-state handling
│   │   ├── OrganizationPage.tsx # Host/co-host event groups
│   │   └── EventPage.tsx       # Explicit co-host wording
│   ├── components/
│   │   ├── SearchSentence.tsx  # Shared card with visible initial criteria
│   │   ├── SearchResults.tsx   # Existing result/state rendering
│   │   ├── BrandMark.tsx       # One portal copy of reference SVG mark
│   │   └── *ResultCard.tsx     # Reuse for featured entities
│   ├── catalog/               # Existing public catalog and new manual curation
│   ├── domain/event.ts        # Explicit co-host relationship
│   ├── search/                # Existing filters plus URL criteria handling
│   └── styles/                # Existing Carbon theme and portal tokens
└── tests/                     # Route/search/hub/profile/accessibility browser checks
```

**Structure Decision**: Keep the current one-app public prototype. `SearchPage` owns only the moved results journey; shared controls and filtering remain reusable. Curated content is data, not a new content platform. `BrandMark` is product identity, not a replacement for Carbon controls. Exact file splits within `catalog/` and `search/` can stay small and follow current conventions during task generation.

## Phase 0: Research Decisions

The decisions and alternatives are recorded in [research.md](research.md): route/URL state, nearby privacy, editorial references, co-host semantics, static news, and Carbon-first branding. No `NEEDS CLARIFICATION` remains.

## Phase 1: Design and Interface Contract

- [data-model.md](data-model.md) defines public entity relationships, featured and news validation, date-sensitive views, and transient nearby state.
- [contracts/public-ui.md](contracts/public-ui.md) defines routes, query parameters, card/section states, focus, and visible behavior. No public data API is introduced.
- [quickstart.md](quickstart.md) defines runnable checks and manual acceptance journeys without claiming unrun results.

**Post-design gate**: Conditional on implementation and accessibility verification. The existing `specs/001-civic-directory-discovery/contracts/public-ui.md` describes live homepage results; this feature's contract supersedes that route behavior while retaining its underlying search and profile rules.
