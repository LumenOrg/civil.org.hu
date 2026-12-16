# Data Model: Public Rendering and Cache Lifecycle

This feature adds **no canonical data collection or migration**. Organization, Event, and curated homepage data remain the validated TypeScript fixtures selected through existing domain functions. The following are conceptual records used to design policy and tests; they are not a proposed database schema or custom cache implementation.

## Public route policy

| Field | Meaning | Validation |
|---|---|---|
| `routeFamily` | `/`, `/search`, `/o/[slug]`, `/e/[slug]`, native 404, or future policy category | Every current public page has exactly one policy. |
| `generation` | Build snapshot, first-request static generation, ISR, or justified dynamic exception | Generic native 404 is the approved lightweight per-request exception; other public routes have no implicit SSR. |
| `freshnessSeconds` | Positive ISR retry eligibility interval, or build-version scope | Finite on ISR routes; never a maximum stale-visibility bound or inferred from browser `Cache-Control`. |
| `initialPaths` | Bounded set generated before requests | Empty for detail routes in the proposed design. |
| `negativeFreshnessSeconds` | Retry eligibility interval for an unknown/unpublished slug | Proposed 60 seconds; no hard 404 visibility bound. |
| `dependencies` | Routes affected by content changes | Identifies detail, homepage, related organization, and future listing/search/sitemap projections. |
| `invalidationStatus` | Demonstrated, unsupported, or unverified | Local KV `res.revalidate()` success does not establish cross-region production publication safety. |

The full proposed policy is in `plan.md`. Current future-only categories do not create application routes.

## Public response snapshot

A generated response derives from a fixture/catalog version, one route and slug, and a serializable Budapest reference day where the page is date-sensitive. It contains HTML, metadata, HTTP status, and corresponding Pages Router navigation data. Page props retain only the existing page-specific public fields. A profile response must not serialize the complete catalog, search coordinates, private verification evidence, a user identity, request headers, or cookies.

The date snapshot is shared between server HTML and initial client render. Later in-browser date reconciliation follows ADR-0008. Cached HTML can retain the generation day's grouping until hydration; this does not authorize mismatched initial rendering.

## Cache entry and state

A platform-owned cached response has a key derived from request route and representation (HTML or navigation JSON), a Worker build version, creation/freshness times, status, response body, and revision/validation metadata. The preferred native KV-only adapter stores Pages ISR entries in KV and uses its regional read caching; Cloudflare consistency is eventual. This is a description of installed platform behavior, **not an application-owned model**.

| State | Entry behavior | Transition trigger |
|---|---|---|
| Absent | Generate eligible content on demand or return 404. | First request or version-scoped cold start. |
| Fresh | Serve existing response; zero page render and page-level load. | Successful generation or replacement. |
| Stale | Serve old content where supported while claiming regeneration. | Freshness interval elapsed or supported invalidation. |
| Regenerating | Attempt replacement; concurrent requests may receive stale or wait. | Claimed stale/expired read. |
| Replaced | New response becomes authoritative; HTML and JSON must converge after successful replacement; record observed timing. | Successful regeneration. |
| Failure | Keep last good response where supported, or return a defined error on hard expiry; retry later. | Loader/render/store failure. |
| Negative | Return 404 until successful post-interval regeneration or supported invalidation; no hard visibility bound. | Unknown or unpublished slug. |
| Version-retired | Old build entries may remain in storage but must not be served as new-version content. | New Worker deployment/version. |

The preferred KV-only Pages entry yielded matching HTML and navigation-data revisions in the local probe and reused harmless query variations. An isolated actual-portal build-version test retained KV storage yet served new HTML from a new-build MISS. Verify the same behavior in implementation; do not infer global deployment consistency from local workerd. The generic native 404 is outside this shared Pages ISR entry model and may render on each request.

## Publication dependency graph for future production

- Organization publish/update/unpublish/delete/suspend affects `/o/{slug}`, the homepage's complete demonstration browse index (and featured section when applicable), and event pages that show its name/link where applicable.
- Event publish/update/unpublish/delete/suspend affects `/e/{slug}`, related organization archives, and the homepage's complete demonstration browse index (and featured section when applicable).
- Publish of a formerly unknown slug must clear or outlive a negative 404 entry and refresh dependent browse/search projections.
- Future listings and sitemap inherit these dependencies when implemented. Current `/search` is a client-side fixture bundle and changes only with a new build.

The fixture demonstration has no publication transition API. Local KV-only `res.revalidate()` changed the next visitor response, but KV eventual consistency leaves global targeted invalidation and stale-visibility safety unproven. Thus this dependency graph is a **future production requirement**, not an implemented invalidation mechanism.
