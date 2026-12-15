# Data Model: Public Rendering and Cache Lifecycle

This feature adds **no canonical data collection or migration**. Organization, Event, and curated homepage data remain the validated TypeScript fixtures selected through existing domain functions. The following are conceptual records used to design policy and tests; they are not a proposed database schema or custom cache implementation.

## Public route policy

| Field | Meaning | Validation |
|---|---|---|
| `routeFamily` | `/`, `/search`, `/o/[slug]`, `/e/[slug]`, native 404, or future policy category | Every current public page has exactly one policy. |
| `generation` | Build snapshot, first-request blocking static generation, ISR, or justified dynamic exception | Current public routes have no implicit SSR. |
| `freshnessSeconds` | Positive ISR interval, or build-version lifetime | Finite on ISR routes; never inferred from browser `Cache-Control`. |
| `initialPaths` | Bounded set generated before requests | Empty for detail routes in the proposed design. |
| `negativeFreshnessSeconds` | Retry bound for an unknown/unpublished slug | Proposed 60 seconds; needs runtime proof. |
| `dependencies` | Routes affected by content changes | Identifies detail, homepage, related organization, and future listing/search/sitemap projections. |
| `invalidationStatus` | Demonstrated, unsupported, or unverified | Must not be presented as production-ready on unsupported Pages Router Response Store. |

The full proposed policy is in `plan.md`. Current future-only categories do not create application routes.

## Public response snapshot

A generated response derives from a fixture/catalog version, one route and slug, and a serializable Budapest reference day where the page is date-sensitive. It contains HTML, metadata, HTTP status, and corresponding Pages Router navigation data. Page props retain only the existing page-specific public fields. A profile response must not serialize the complete catalog, search coordinates, private verification evidence, a user identity, request headers, or cookies.

The date snapshot is shared between server HTML and initial client render. Later in-browser date reconciliation follows ADR-0008. Cached HTML can retain the generation day's grouping until hydration; this does not authorize mismatched initial rendering.

## Cache entry and state

A platform-owned cached response has a key derived from request route and representation (HTML or navigation JSON), a Worker build version, creation/freshness times, status, response body, and revision/validation metadata. The candidate Response Store keeps hot copies in regional Workers Cache and durable bodies in R2; the SQLite Durable Object coordinates metadata and regeneration. This is a description of installed platform behavior, **not an application-owned model**.

| State | Entry behavior | Transition trigger |
|---|---|---|
| Absent | Generate eligible content on demand or return 404. | First request or version-scoped cold start. |
| Fresh | Serve existing response; zero page render and page-level load. | Successful generation or replacement. |
| Stale | Serve old content where supported while claiming regeneration. | Freshness interval elapsed or supported invalidation. |
| Regenerating | Attempt replacement; concurrent requests may receive stale or wait. | Claimed stale/expired read. |
| Replaced | New response becomes authoritative; HTML and JSON must converge within documented bounds. | Successful regeneration. |
| Failure | Keep last good response where supported, or return a defined error on hard expiry; retry later. | Loader/render/store failure. |
| Negative | Return 404 until its short bound/invalidation; later eligible slug must become visible. | Unknown or unpublished slug. |
| Version-retired | Old version's entries remain for rollback until separately cleaned. | New Worker deployment/version. |

The candidate adapter uses separate outer keys for HTML and navigation JSON. Pages Router query strings remain in those keys. An equivalent query can therefore have a separate cache entry even when page content is identical; this limitation must be measured and disclosed. A new Worker version starts a cold backing namespace, so a deployment is not an in-place cache update.

## Publication dependency graph for future production

- Organization update/unpublish/delete/suspend affects `/o/{slug}`, the homepage if featured, and event pages that show its name/link where applicable.
- Event update/unpublish/delete/suspend affects `/e/{slug}`, related organization archives, and the homepage if featured.
- Publish of a formerly unknown slug must clear or outlive a negative 404 entry and refresh dependent browse/search projections.
- Future listings and sitemap inherit these dependencies when implemented. Current `/search` is a client-side fixture bundle and changes only with a new build.

The fixture demonstration has no publication transition API. The installed Pages Router/Response Store combination lacks demonstrated `res.revalidate()` support for stored page responses. Thus this dependency graph is a **future production requirement**, not an implemented invalidation mechanism.
