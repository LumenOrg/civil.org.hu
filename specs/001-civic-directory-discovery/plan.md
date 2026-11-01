# Implementation Plan: Civic Directory Discovery

**Branch**: `develop` | **Date**: 2026-11-01 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-civic-directory-discovery/spec.md`

**Note**: This plan covers an initial public discovery slice. It does not claim that the
wider Civil Portal MVP, including administration, is complete.

## Summary

Build the first runnable slice as a local React and TypeScript app: a Hungarian-first
homepage sentence search, organization results, and stable organization profile pages
using fictional data. Use IBM Carbon components and a small but extensible theme
override to retain the existing coming-soon page's visual character. Add pre-populated
event results, direct event profiles, and near-me filtering in a second local-data increment.
No backend, database, external search service, credentials, or cloud deployment is needed.
Initialize Changesets with the pnpm workspace so package versions and changelogs can
be managed manually from the first implementation, without publishing automation.

Keep catalog loading and pure filtering in small app-local modules so a later thin API
can replace the fixture source. Do not create API or shared packages until there is an
actual second consumer. The public UI contract and data model are in
[contracts/public-ui.md](contracts/public-ui.md) and [data-model.md](data-model.md).

## Technical Context

**Language/Version**: TypeScript with React; Node.js 22.12+ for local tooling.

**Primary Dependencies**: React, IBM Carbon React, React Router declarative mode.
Vite for local development/build; Sass for the supported Carbon theme override.
Add @changesets/cli as a root development dependency for workspace versioning.
No Supabase or Algolia package in this feature.

**Storage**: Typed local fixture modules. No database, browser persistence, or remote
service. A single app-local loader supplies public catalog data; search is a pure function.

**Testing**: Typecheck and build; Vitest for search rules; a small Playwright suite with
automated accessibility checks for primary journeys; manual keyboard, mobile, and
screen-reader review. Test only implemented behavior at each milestone.

**Target Platform**: Modern desktop and mobile browsers through local dev and preview
servers. Hosted deployment is outside this plan.

**Project Type**: One private public-facing web app inside a lightweight pnpm
workspace. Changesets versions the app and maintains its changelog.

**Performance Goals**: A local check with at least 100 organization and 100 event test
entries provides an early timing measure. It does not establish SC-009, which requires
95% of searches to show results or clear failure feedback within three seconds under
normal hosted-pilot access conditions. Measure that release gate before launch.

**Constraints**: No credentials or external services; WCAG 2.2 AA target; direct
shareable organization paths; no auth, administration, event management, or editorial
workflows. Preserve the current root landing page as a visual reference during local
prototyping. Do not claim accessibility conformance from component choice alone.

**Scale/Scope**: One homepage, organization result and profile views, event result and
profile views in the second increment, and a small fictional catalog across several
topics and listed locations. Only Organization and Event public data shapes are needed.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle or constraint | Pre-research gate | Post-design check |
| --- | --- | --- |
| I. Accessible Civic Utility | Pass: anonymous, Hungarian-first discovery and profile journeys are in scope. | Pass: Carbon composition, explicit labels, result announcements, keyboard and screen-reader validation are specified. |
| II. Server-Owned Trust Boundaries | Not exercised: this slice has no users, organization-scoped writes, or private routes. | Not exercised: local public fixtures only; future API work must enforce these boundaries and must not treat client filters as authorization. |
| III. Private Evidence and Safe Publication | Not exercised: no application, upload, verification, or publishing workflow. | Not exercised: fictional public data only; no private files or verification claims. |
| IV. Narrow, Sustainable Architecture | Pass as a partial discovery slice; a full MVP still needs later admin workflows. | Pass: one app, no unused API/packages, derived local results, stable `locationId` values for settlements and Budapest districts, Kistelek visual/pilot context. Past-event direct access and organizer-profile links preserve the constitution's public event behavior; the wider MVP remains separate. |
| V. Reproducible, Evidence-Led Delivery | Pass: production technology choices are deferred pending proof of concept. | Pass: local run, typecheck, build, targeted tests, accessibility checks, manual Changesets version/changelog management, and unverified release gates are documented. |
| VI. Carbon-First UI Implementation | Added in constitution v1.1.0 after the original planning gate; requires a source-level correction. | Carbon Form, Select, ComboBox, Button, InlineLoading, InlineNotification, Tile, Tag, Grid, and Column are used where applicable. The sentence arrangement remains a documented product-specific composition of Carbon controls. |

No constitutional exception is requested. The user explicitly asks for a prototype-first
slice; this plan must not be described as a complete production MVP.

## Project Structure

### Documentation (this feature)

```text
specs/001-civic-directory-discovery/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── public-ui.md
└── tasks.md                 # Produced later by $speckit-tasks
```

### Source Code (repository root)

```text
package.json                  # Existing root; add minimal workspace scripts
pnpm-workspace.yaml           # Include apps/*
pnpm-lock.yaml                # Track root CLI and app dependencies
.changeset/
├── config.json               # Private app versioning; no release automation
└── README.md                 # Generated usage note
public/index.html             # Existing coming-soon reference; leave in place
wrangler.jsonc                # Existing deployment config; leave in place
apps/
└── portal/
    ├── package.json          # @civilportal/portal; private, versioned
    ├── index.html
    ├── src/
    │   ├── main.tsx
    │   ├── App.tsx
    │   ├── domain/            # Public types and fixture validation
    │   ├── catalog/           # Fictional fixtures and one loader
    │   ├── search/            # Pure local filtering and ordering
    │   ├── components/        # Sentence controls and result presentation
    │   ├── pages/             # Homepage, organization/event profiles, not-found
    │   └── styles/            # Carbon theme override and app tokens
    └── tests/                # Targeted journey and accessibility tests
```

**Structure Decision**: The workspace has one app now. Domain types and search logic
stay inside that app; extract a package only when another implemented app needs to share
them. Do not create apps/api, apps/admin, database migrations, indexers, or environment
files for this feature. Keep the existing root public site and deployment settings intact
until a separate rollout decision.

Install @changesets/cli at the workspace root and initialize only its standard
.changeset directory. Set baseBranch to master (the current remote default),
privatePackages to { version: true, tag: false }, and commit to false. Keep the app
private with an initial 0.0.0 version. Use the default changelog generator and manual
pnpm exec changeset add/version commands. Do not add publishing scripts or release CI.
Changeset entries accompany user-visible increments; the changelog is generated when
a maintainer runs the version command.

## Delivery Sequence

1. **Runnable organization slice first**: create the workspace, initialize Changesets
   for the private portal app, map the landing page palette to supported Carbon tokens,
   add fictional organizations and topics, then deliver the homepage sentence with
   Organizations as the active type,
   local name/topic/location filtering, results, and direct profile paths. Include clear
   no-match and invalid-profile states, deterministic ordering disclosure, and keyboard
   access. The first task batch must end with a working local journey and build.
2. **Complete the current spec with local data**: add fictional event results and direct
   event profile pages, then enable the Events choice when both work. Show events dated
   today or later by default while retaining direct past-event profiles and links from
   their organizer's profile. Add the displayed
   25 km Near me option with permission-on-choice and listed-location/Anywhere fallback. Cover
   empty catalog, retrieval error, criterion preservation, and result announcements.
   No event publishing or management.
3. **Validate and refine**: run typecheck, pure-search tests, build, browser journey and
   automated accessibility checks. Review keyboard, mobile 320 CSS-pixel layout,
   screen-reader behavior, Carbon theme contrast/focus, and direct organization/event
   profile refresh.
   Use the visitor protocol in spec.md for SC-001, both parts of SC-002, and SC-008.
   Record user-task and local timing outcomes separately; leave SC-009 unverified until
   hosted-pilot measurement. Do not claim unrun checks.

## Carbon Component Adoption Correction

The homepage keeps its fill-in-the-blanks sentence layout because that interaction is a
defining product requirement. Compose it from Carbon Form, Select, ComboBox, Button, and
Tile instead of replacing it with a conventional search form. Topic entry needs both
suggestions and free text, while location entry must select a listed place; Carbon
ComboBox supports both behaviors through configuration. A standalone Carbon Search
input would lose the topic suggestions and listed-location choice.

Use Carbon Tile for result and state surfaces, Tag for read-only activity labels,
Grid and Column for result and profile layouts, Button for retry actions, and Carbon
loading and notification components for matching status feedback. Retain semantic
headings, profile sections, links, and the small public site shell as content structure.
The sentence wrapping, profile content hierarchy, and route-aware links are
product-specific composition; no additional component abstraction is needed. Check
actual JSX usage and primary journeys after the substitution, not just the dependency
list. Record the visible UI correction with a manual app patch changeset. This
correction does not add a service, package, or new feature.

## Integration Boundary and Future Considerations

The present flow is local public fixtures -> one catalog loader -> pure filter/order
function -> homepage cards and organization profile. This is enough separation to later
replace the loader and search function while keeping the user-facing sentence stable.
Do not add repository interfaces, dependency injection, or a generic service layer.

Supabase PostgreSQL, a thin API, Algolia, authentication, moderation, and cloud
infrastructure are deferred. A later feature must validate their security, cost,
accessibility, synchronization, migration, and restore behavior in a production-like
proof of concept. Before hosting this SPA, configure direct-route fallback and decide
how approved real organization content replaces fictional fixtures. See
[research.md](research.md) for alternatives and official documentation.

The predefined flat location list and stable `locationId` values are the public
prototype's location foundation. A future administration interface will use the same
autocomplete vocabulary. Future event database CRUD will store event geocoordinates
to support later geoquery search and a configurable radius. No database fields, admin
UI, or exact-coordinate search are part of this prototype.
