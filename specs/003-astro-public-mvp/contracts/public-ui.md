# Public UI Contract: Astro Public MVP

This migration exposes browser routes, not a new API. The user-facing search, hub, and profile rules in `specs/002-civic-hub-homepage/contracts/public-ui.md` remain the baseline except for the static fixture loading and nearby-navigation changes specified here. This mock build is noindex and is not the later published-content SSR/Worker/Supabase surface.

## Route delivery

| Route | Astro responsibility | Direct-load expectation |
| --- | --- | --- |
| `/` | Prerender shared layout, hub, editorial sections, and a basic browse section linking every fixture profile. | Useful HTML and all profile links before hydration; no homepage result list. |
| `/search` and `/search?...` | Prerender layout, heading, and one server-rendered React search island with controls and a pending state. | The island restores query-specific criteria/results after hydration. Without JS, the visitor has an explanatory message and a link to HTML browse content. Always noindex. |
| `/o/:slug` | Generate mock organization pages from validated slugs. | Primary details and host/co-host groups appear in initial HTML, on direct load and refresh. |
| `/e/:slug` | Generate mock event pages from validated slugs, including past events. | Primary details and organizer/co-host/contributor distinctions appear in initial HTML. |
| Unknown route or slug | Serve a useful not-found page and recovery link. | Local preview returns HTTP 404, not a successful empty page. Non-public real records need a later server-read test. |

Astro owns route resolution. Cards, browse links, and search results use `/o/` and `/e/` profile paths. Native links and document navigation replace React Router links. The shared layout keeps the skip link, named home brand link, header, main landmark, footer, `lang="hu"`, unique descriptive titles/descriptions, appropriate Open Graph metadata, and fictional-example notice. Fixture-backed pages emit `noindex`; no sitemap or Event structured data is generated from fictional fixtures. The confirmed public site origin is required before absolute canonical tags are emitted. On document navigation, browser focus starts at the new document; the first Tab reaches the skip link. No client router focus workaround is retained.

## Search interaction and URL

- Keep query keys and defaults: `type=organizations|events`, trimmed `topic`, and `place=near|<known location ID>`; omitted keys mean organizations, all topics, and Anywhere. Invalid type/place fall back visibly. The existing pure parser and serializer remain authoritative.
- The home search card changes pending criteria only. Button or Enter submits to `/search`; there is no homepage result list. A minimal `/search` entry route exists before the full search island is migrated so the first Astro hub slice has a working destination. The completed results-page card hydrates from the URL, refines results live, and replaces the current history entry for edits instead of creating one entry per keystroke. `popstate` restores visible controls and results.
- The same Carbon search controls, names, help, validation, and focus treatment apply on both routes. Search results keep count/ordering disclosure, organization/event-only results, no-match revision, empty-catalog feedback, and error/retry feedback. Live changes announce the new result state without moving focus; submitting on results moves focus to the results heading.
- A static `/search` build cannot render arbitrary query-specific results. The search island is server-rendered once and owns its controls and pending-results message; the Astro shell must not render duplicate controls or live regions. It avoids presenting default results as if they matched a nondefault URL until hydration applies the query. This is an accepted mock-MVP JavaScript dependency, not a server-rendering claim. The route and every query variant remain noindex; later published filter URLs need a separate indexing policy.

## Nearby privacy

- `place=near` is only a marker. Coordinates never appear in a path, query, browser history URL, cookie, localStorage, or sessionStorage. The distance explanation still states that points are approximate locality representatives.
- Selecting Near me on the homepage sets the marker but does not request or transfer coordinates. The results page shows a separate “A helyzetem használata” action before requesting geolocation or showing nearby results. Refresh and direct opening show the same explicit near-choice state. A granted position remains only in the active results island's memory.
- Denied or unavailable permission never blocks Anywhere or a listed place. Preserve topic/type and do not repeat a permission prompt without another action.

## Event time and editorial content

- Use `Europe/Budapest` calendar day for featured upcoming events, default event search, and upcoming/past profile groups. A page open at midnight updates the affected section without reload. A past event keeps its direct profile URL and organization past association.
- The static build freezes one fixture reference date for both Astro generation and the browser's compiled catalog import. A new build is needed when mock content or its relative dates change. Until then, date enhancement must remove expired upcoming claims in JavaScript-enabled views; old static HTML without JavaScript can have stale event categorization and remains noindex.
- Featured references must still resolve to public catalog entries and remain editorial, not search ranking. News/grant examples retain source attribution and no outbound link.
- Static hub/profile fixture data does not have a client retrieval lifecycle. Invalid fixture data fails the build. Interactive search still distinguishes client loading/error from no matches where its data load can fail.

## Accessibility and verification contract

- Keep semantic landmarks, heading hierarchy, accessible names, visible focus, keyboard-operable Carbon controls, error/status announcements, and 320 CSS pixel layout. Hydrated content must not duplicate static landmarks or create competing live regions.
- Verify raw HTTP HTML and JavaScript-disabled detail/browse navigation, unique metadata, noindex, actual HTTP 404 for unknown routes, `/o/` and `/e/` result links, refresh, Back/Forward, valid/invalid query values, nearby permission without storage, Hungarian midnight, empty/error cases, keyboard paths, and two representative assistive-technology setups. Adapt tests tied to Vite module URLs to deterministic fixture/state checks.
- No accessibility conformance, indexability, or production architecture claim follows from automated checks alone. Published detail pages, real non-public 404 behavior, absolute canonical metadata, and a publication-aware runtime sitemap are separate acceptance gates. The user-facing fiction label and absence of undisclosed paid ranking remain required.
