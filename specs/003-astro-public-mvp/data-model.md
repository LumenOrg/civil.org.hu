# Data and State Model: Astro Public MVP

The migration keeps the existing domain model in `apps/portal/src/domain/`, catalog and editorial fixtures in `apps/portal/src/catalog/`, and pure search rules in `apps/portal/src/search/`. It introduces no database or new public entity.

## Public catalog snapshot

| Entity | Existing fields | Relationships and validation | Migration use |
| --- | --- | --- | --- |
| Organization | `id`, `slug`, `name`, `summary`, optional `mission`, `activityAreaIds`, `locationId`, `contact[]` | Unique ID/slug; nonempty text, activity areas, valid location, at least one valid contact. | Build the existing `/o/[slug]` route and cards; an organizer/co-host target. |
| Event | `id`, `slug`, `name`, optional `description`, `topicIds`, ISO `start`, optional `locationId`, `online`, `organizerId`, optional `coHostIds[]` and `contributorIds[]` | Unique ID/slug; valid name/date/topic; physical events need a location; organization references must resolve; co-host IDs cannot repeat or equal organizer. | Build the existing `/e/[slug]` route, profile groups, results, and featured events. |
| Topic | Stable `id`, visitor-facing `label` | Search and entity topic IDs resolve to known entries. | Preserve sentence suggestions and result labels. |
| Location | Stable `id`, `label`, representative latitude/longitude | Public query uses ID only; point is approximate and used for near-distance calculation. | Preserve listed-place autocomplete and approximate near filtering. |
| News/grant item | `id`, `kind`, `title`, `source`, `publishedAt`, `summary` | Complete attributed text and valid calendar date; examples are fictional and have no outbound link. | Build homepage editorial section. |
| Featured selection | Organization/event ID arrays | Resolve against the validated public catalog, drop missing IDs and past featured events, cap at three. | Editorial homepage cards remain separate from search order. |

`validateCatalog` remains the catalog gate. Static route generation must stop with a useful error if invalid fixtures would create inconsistent pages. Freeze one ISO fixture reference date during the build and use it in both Astro route generation and the browser's asynchronous catalog import so separately bundled copies have identical event values. Do not evaluate `createEvents(new Date())` independently in browser and build processes. The catalog is public mock data, never private evidence. Every profile gets a basic HTML link from the hub browse section.

## Search and browser state

| State | Representation | Lifecycle and invariant |
| --- | --- | --- |
| Shareable criteria | `SearchCriteria`: `type` (`organizations`/`events`), trimmed `topic`, `place` (`anywhere`, stable location ID, or `near`) | `parseSearchCriteria` and `serializeSearchCriteria` remain authoritative. Defaults are omitted from the serialized URL. Invalid type/place fall back with a visible correction message. |
| Results | Filtered organizations or events from the snapshot | Changing one criterion recalculates matching items and preserves other applicable values. No paid ordering. Upcoming default events use Hungarian local day. |
| Nearby position | Finite latitude/longitude pair, held only by the active results island | A home Near me choice carries only `place=near`. Request permission after a separate results-page action; never add coordinates to URL, cookie, localStorage, or sessionStorage. Direct load/refresh has no usable position and shows explicit reactivation. Denial clears position and retains other criteria. |
| Catalog status | Build-time validated snapshot; search island `loading`/`ready`/`error` only if its client load can fail | Build errors stop publication. A client retrieval failure shows retry, distinct from zero matches. Static homepage/profile sections do not simulate an impossible client retrieval failure. |
| Hungarian day | `hungarianDateKey(now)` and next-boundary timer from `domain/event.ts` | Featured/search default events and organization profile groups update when the day changes; direct route HTML is a build snapshot and must be refreshed by a new build when fixture content changes. |

## State transitions

- **Home search**: default or edited criteria → submit → `/search` with serialized query → matching results. A Near me choice submits `place=near` and waits for a results-page location action; no position crosses the document navigation.
- **Results refinement**: current criteria → edit one control → update URL via replace semantics → recompute results and announce state; Back/Forward re-parses the URL and resynchronizes controls.
- **Near selection**: manual/anywhere → near marker → explicit results-page location action → pending permission → active near results or denied/unavailable fallback. A direct or refreshed `place=near` address starts unresolved and requires another explicit action.
- **Date transition**: upcoming today → past after the next Hungarian midnight. Remove it from default event results and featured upcoming section; retain direct event URL and organization past group.
- **Catalog error**: invalid build data → fail build, with no published partial snapshot. A client load failure → visible search error → retry without losing criteria.

## Static-build limit

A static artifact cannot derive a visitor's query at build time and cannot refresh fixture dates by itself. The `/search` island supplies query-specific content after hydration; a basic HTML browse section supplies links without it. A narrow date enhancement keeps open browser views current, while any fixture or prerendered date change requires a rebuild. Fixture pages remain noindex; no fictional sitemap or Event structured data is emitted. Published-content SEO, absolute canonical metadata, and runtime sitemap freshness require a separate source and deployment decision.
