# Feature Specification: Static-First Rendering and Persistent Regeneration

**Feature Branch**: `feature/isr`

**Created**: 2026-12-15

**Status**: Draft

**Input**: Adapt the existing fixture-backed Civil Portal to static-first public rendering and persistent response reuse under Constitution Principle VIII, while preserving the verified pre-ISR behavior and identifying unresolved production publication gates.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Reuse public pages without repeated generation (Priority: P1)

As a visitor, I can open a public page, follow another link, and return to it with the same accessible content and metadata while the service avoids repeating work for content that is still fresh.

**Why this priority**: Reusing public responses is the main way this directory can serve a large audience within a small nonprofit's operating budget.

**Independent Test**: Request each existing public route twice within its freshness window in a production-equivalent environment. Compare status, HTML, metadata, navigation data, and measured page generation and data-loading counts.

**Acceptance Scenarios**:

1. **Given** a previously generated public response is still fresh, **when** another visitor requests the same page, **then** the existing response is served with zero additional page renders and zero additional page-level data loads under normal supported cache operation.
2. **Given** a regional edge copy is absent but a valid persisted response exists, **when** the page is requested, **then** the persisted response is reused without regeneration wherever the selected native integration supports that behavior.
3. **Given** a static search page with different search query parameters, **when** visitors open it, **then** they receive the same public shell and their search criteria are handled privately in the browser without unnecessary equivalent response entries wherever supported.
4. **Given** the Worker instance that first generated a page has been replaced, **when** that page is requested while still fresh, **then** an available persisted response is reused in an environment that supports this verification.

---

### User Story 2 - Open an entity that was not generated at build time (Priority: P1)

As a visitor, I can follow a direct link to a published organization or event that was not prebuilt and receive its full public profile.

**Why this priority**: Exhaustively building every entity route would become impractical for a national directory.

**Independent Test**: Build with a bounded or empty initial detail-route set, request an eligible organization and event for the first time, then repeat both requests and inspect the generated responses and work counts.

**Acceptance Scenarios**:

1. **Given** an eligible organization profile was not generated at build time, **when** its URL is first requested, **then** its public profile is generated with correct HTML, metadata, HTTP status, and navigation data and is subsequently reusable.
2. **Given** an eligible event profile was not generated at build time, **when** its URL is first requested, **then** its public profile is generated with the same public contracts and is subsequently reusable.
3. **Given** an unknown or unpublished entity slug, **when** its URL is requested, **then** it returns HTTP 404 with the established recovery content; a cached negative result cannot block a later publication indefinitely.
4. **Given** concurrent first requests for the same eligible profile, **when** generation occurs, **then** visitors receive a correct response and avoidable duplicate generation is minimized, with any native coordination limit recorded.

---

### User Story 3 - Receive fresh content safely (Priority: P1)

As a visitor, I see updated public information within a documented period and do not continue to see suspended, unpublished, deleted, or private information beyond the future production publication guarantee.

**Why this priority**: Freshness affects trust and safety as much as performance.

**Independent Test**: Change controlled fixtures and exercise expiration, regeneration success and failure, negative results, and available invalidation mechanisms. Separate what the proof of concept demonstrates from what future production publishing still requires.

**Acceptance Scenarios**:

1. **Given** a cached page has reached its freshness limit, **when** a visitor requests it, **then** the documented stale and regeneration policy applies and successful regeneration eventually replaces its HTML and navigation data consistently.
2. **Given** a transient regeneration failure, **when** a stale public response exists, **then** the platform's supported stale or error behavior is exercised and documented without exposing partial or private content.
3. **Given** an organization or event is published, updated, unpublished, deleted, or suspended, **when** content-driven invalidation is supported, **then** affected detail and dependent public content are refreshed or removed without unrelated invalidation.
4. **Given** a required publication-safety action cannot be proven through the selected native cache and Pages Router integration, **when** readiness is assessed, **then** that action remains an explicit production publication gate; the fixture proof of concept uses a bounded, justified freshness policy.

---

### User Story 4 - Preserve existing access and interaction (Priority: P1)

As a visitor using a browser, keyboard, assistive technology, or no JavaScript, I can still discover and read the same public content and use existing interactive features when JavaScript is available.

**Why this priority**: Caching is an infrastructure change and must not regress the portal's public utility.

**Independent Test**: Repeat the established native and local Worker route, browser, accessibility, date-boundary, metadata, search, geolocation, calendar, and artifact-boundary checks against the pre-ISR baseline.

**Acceptance Scenarios**:

1. **Given** a cached page generated on an earlier Budapest calendar day, **when** it loads and hydrates, **then** initial content remains consistent and date-sensitive UI reconciles using the existing calendar-day behavior.
2. **Given** JavaScript is unavailable, **when** a visitor opens a public route, **then** primary content and navigation remain usable as established by the baseline.
3. **Given** a visitor searches, shares a query URL, uses geolocation, or exports an event, **when** the page is cached, **then** existing behavior remains intact and personal or request-specific information does not enter a shared response.
4. **Given** a new or changed public route, **when** automated route verification runs, **then** it detects an undocumented or accidental per-request rendering strategy.

---

### User Story 5 - Verify the operating model (Priority: P2)

As a maintainer, I can tell which responses were served as static assets, from a regional edge copy, from persistent storage, or by regeneration, and can assess the remaining operating and publication risks.

**Why this priority**: Cache claims affect budget and release decisions and need evidence from the intended runtime.

**Independent Test**: Run controlled cache-lifecycle checks in local workerd and any available deployed production-equivalent environment; produce a report that distinguishes observed behavior from remote assumptions.

**Acceptance Scenarios**:

1. **Given** a cache lifecycle test, **when** results are inspected, **then** Worker invocation, page rendering, page-level data loading, edge reuse, persistent reuse, static asset delivery, revalidation requests, and regeneration outcomes are distinguished where the environment exposes them.
2. **Given** local workerd cannot prove distributed persistence, regional behavior, eviction, or deployment behavior, **when** results are reported, **then** those checks are listed as remote verification requirements.
3. **Given** the feature is ready for implementation review, **when** the maintainer reads the documentation, **then** route policy, cache limitations, invalidation capability, costs and tradeoffs, a brief architecture decision, and comparison with the pre-ISR baseline are available.

### Edge Cases

- Unknown top-level and nested URLs keep native 404 handling. Its lightweight generic page may render on each request as an approved Principle VIII exception; invalid entity slugs return HTTP 404 and use a documented negative retry policy.
- A previously missing slug can become available after fixture publication without waiting indefinitely for a cached 404 to expire.
- Regeneration can fail after a successful response has become stale; supported stale behavior and recovery must be explicit.
- Simultaneous initial misses or expired-page requests can race; correctness is required, exactly-once regeneration is not.
- HTML and Pages Router navigation-data requests for the same route must not disagree about published content or status after regeneration.
- Query variations and harmless URL parameters should not create avoidable copies of identical public content.
- A deployment or build-version change can invalidate, preserve, or namespace prior entries; the observed behavior and risk of stale cross-version content must be documented.
- A page generated before the Budapest midnight boundary remains hydration-safe when served the next day, including daylight-saving transitions.
- Edge eviction, Worker restart, instance replacement, and transient cache-storage failure must not be mistaken for page-level cache hits.
- Suspended, unpublished, or deleted content must not be treated as safe to expose for an unbounded interval in a future production publication workflow.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Every existing public route MUST have one documented rendering strategy, initial generation policy, and freshness policy, with any per-request rendering explicitly justified.
- **FR-002**: The route policy MUST cover the homepage, search shell, organization details, event details, native not-found page, and invalid entity slugs. Informational and legal pages, listings, sitemap, administration, and user-specific pages MUST be recorded only as future policy until such routes exist.
- **FR-003**: The homepage MUST use incremental static generation with a documented freshness policy. The search shell MUST use static generation with persistent reuse; first-request generation is approved where writable vinext ISR cannot serve build-time HTML. The general not-found page MUST retain native 404 handling and correct status; lightweight request-time rendering is an approved, documented exception where required by the framework.
- **FR-004**: Eligible organization and event details MUST support first-request generation without exhaustive build-time enumeration and MUST be incrementally regenerated according to documented policy.
- **FR-005**: An existing public route MUST NOT require per-request page rendering without an explicit functional exception and recorded approval. Native generic 404 rendering is the sole approved exception in the current route tree; it MUST NOT trigger special caching or custom routing work solely to remove its negligible overhead.
- **FR-006**: Automated verification MUST detect an undocumented or accidental per-request rendering strategy in the public route tree.
- **FR-007**: Generated public responses MUST persist beyond one Worker instance and be reused while valid in the supported target environment.
- **FR-008**: A fresh cache hit MUST execute zero page renders and zero page-level data loads under normal supported cache operation; Worker invocation and cache access MUST be measured separately.
- **FR-009**: The selected native integration MUST be evaluated for reuse of valid persistent responses after regional edge misses, with unsupported behavior documented rather than claimed.
- **FR-010**: Static assets MUST use direct delivery wherever the existing platform supports it and MUST be distinguishable from Worker-rendered responses in verification.
- **FR-011**: Publicly shared responses MUST exclude personal, private, and request-specific data; client-side search and geolocation MUST retain their established privacy behavior.
- **FR-012**: Public page generation MUST be deterministic for a defined content and calendar-day snapshot, including after a cached page crosses a local day boundary.
- **FR-013**: Existing public URLs, HTTP status, HTML content, metadata, navigation data, no-JavaScript content, accessibility, search, calendar export, and keyboard behavior MUST be preserved.
- **FR-014**: Page-specific data-loading boundaries, minimal serializable profile props, and the absence of the complete catalog from profile client bundles MUST be preserved in emitted production artifacts.
- **FR-015**: The cache policy MUST define initial misses, first success, fresh hits, revalidation eligibility versus backing-store expiry, stale delivery, regeneration, replacement, failure, concurrent requests, instance replacement, deployment changes, negative results, query variations, and HTML/navigation-data consistency.
- **FR-016**: Where the platform supports it, a stale response SHOULD remain available during regeneration or transient regeneration failure; actual support and failure semantics MUST be verified and documented.
- **FR-017**: Concurrent requests SHOULD avoid unnecessary duplicate rendering wherever the native platform coordinates generation; correctness MUST hold even when duplicate work occurs.
- **FR-018**: Unknown or unpublished organization and event slugs MUST return HTTP 404. Any negative caching MUST have a finite retry eligibility interval or reliable invalidation path that permits later publication; the interval MUST NOT be presented as a hard maximum stale-404 duration.
- **FR-019**: Equivalent query-string variations MUST avoid unnecessary duplicate public-response entries wherever the native platform allows it.
- **FR-020**: The ability to invalidate an affected entity route and dependent homepage, listing, search, or sitemap content MUST be evaluated for publish, update, unpublish, delete, and suspend actions; only currently existing dependent routes require implementation in this feature.
- **FR-021**: The installed vinext version's support for Pages Router on-demand invalidation, including `res.revalidate()` with the selected persistent response cache, MUST be checked against official documentation and demonstrated where supported. App Router invalidation MUST NOT be assumed to apply.
- **FR-022**: Where native invalidation cannot meet production publication, suspension, deletion, or privacy guarantees, the limitation MUST remain an unresolved production publication gate; the fixture-backed proof of concept MUST use finite, justified revalidation intervals and MUST NOT claim they bound maximum stale visibility or establish production publication readiness.
- **FR-023**: The implementation MUST retain the current fixture-backed catalog, Next.js Pages Router, vinext and Cloudflare Worker delivery, Carbon interface, calendar-day snapshots, and separate coming-soon website.
- **FR-024**: No production database, publishing workflow, webhook, authentication, new user-facing feature, custom cache gateway, distributed lock, custom adapter, or extra infrastructure MAY be added solely for this feature. A verified native shortfall requiring architectural deviation MUST receive explicit justification and maintainer approval before implementation.
- **FR-025**: Verification MUST exercise short controlled freshness intervals and controlled content changes without waiting for production-length intervals.
- **FR-026**: Verification MUST distinguish Worker invocation, page rendering, page-level loading, persistent storage reuse, static delivery, revalidation, and regeneration attempts and results, using supported diagnostics or narrow test instrumentation. Regional cache behavior MUST be reported where observable and otherwise labeled unverified; zero Worker invocations is not an independent goal.
- **FR-027**: Local workerd and native Next.js checks MUST be retained, and claims about deployed or distributed behavior MUST be limited to what was actually verified in a production-equivalent environment.
- **FR-028**: Clean installation, native and Worker builds, deployment packaging without upload, route/browser/accessibility regressions, and production artifact boundary checks MUST be compared with the final pre-ISR baseline.
- **FR-029**: The delivered documentation MUST include the route policy matrix with rationale, cache lifecycle and native limitations, invalidation and future publication requirements, a brief dated ADR, and a concise verification report separating demonstrated behavior from remaining remote checks.

### Route Rendering Policy

| Route category | Current route | Target policy | Freshness and initial-generation decision |
|---|---|---|---|
| Homepage | `/` | Incremental static regeneration | Define the interval and rationale during planning; preserve the existing public browse snapshot. |
| Search | `/search` | Static shell with client-side filtering and persistent reuse | Build-time HTML where compatible; approved first-request generation under writable ISR. Equivalent query variations should reuse the public shell where natively supported. |
| Organization detail | `/o/[slug]` | On-demand static generation and incremental regeneration | Define initial generation, interval, and negative-cache behavior during planning. |
| Event detail | `/e/[slug]` | On-demand static generation and incremental regeneration | Define initial generation, interval, and negative-cache behavior during planning. |
| General not-found | `/404` and unmatched URLs | Native 404, documented dynamic exception if needed | Preserve 404 status and recovery content. Lightweight per-request rendering is approved; no custom cache or routing optimization. |
| Invalid entity slug | `/o/[slug]`, `/e/[slug]` | Entity-specific 404 outcome | Evaluate bounded or disabled negative caching and subsequent publication. |
| Informational or legal page | None currently | Build-time static generation if introduced | Future policy only. |
| Organization or event listing; sitemap | None currently | Incremental static regeneration where freshness requires it, otherwise static | Future policy only; reassess dependent invalidation when introduced. |
| Administration or user-specific page | None currently | Isolated client application or justified dynamic rendering | Future policy only; never share private output through public cache. |

### Key Entities *(include if feature involves data)*

- **Public route policy**: The documented route category, generation timing, freshness rule, invalidation dependencies, and any justified dynamic exception.
- **Public response**: HTML, metadata, status, and corresponding navigation data generated from a defined content and calendar-day snapshot.
- **Persisted response entry**: A reusable public response with a content identity, build version, freshness state, and optional negative-result status.
- **Catalog entity**: A fixture-backed organization or event whose published public fields may appear in generated pages.
- **Publication state**: The eligibility of an entity for public visibility; future production transitions include publish, update, unpublish, delete, and suspend.
- **Verification record**: Evidence for cache origin, page generation and loading, regeneration outcome, and environment-specific limits.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of existing public route families have a documented rendering and freshness policy; automated review flags every unapproved per-request route.
- **SC-002**: Repeating a successfully generated public page within its freshness interval causes zero additional page renders and zero page-level data loads in the supported cache environment.
- **SC-003**: At least one organization and one event omitted from the initial generated set load successfully by direct URL and are reused on a second request.
- **SC-004**: A valid persisted response remains reusable after Worker instance replacement wherever the test environment supports replacement; any untestable distributed behavior is listed as a remote verification requirement.
- **SC-005**: Controlled expiration and content-change tests show updated HTML and matching navigation data after successful regeneration, with no production-length test wait.
- **SC-006**: Controlled failure and concurrency tests return correct public statuses and content, and report observed stale behavior and duplicate generation without claiming exactly-once execution.
- **SC-007**: All tested invalid organization and event slugs return HTTP 404, and a controlled formerly missing entity becomes accessible after a post-interval request triggers successful regeneration or after supported invalidation; record observed staleness without claiming an interval-based maximum.
- **SC-008**: No tested shared public response contains personal or private data or browser-specific search or geolocation state.
- **SC-009**: All existing native and local Worker regression suites pass, including keyboard, automated accessibility, no-JavaScript, metadata, search, calendar, and calendar-day cases.
- **SC-010**: Production artifact inspection finds zero complete-catalog dependencies in organization and event profile client graphs, and records page-prop bytes plus initial JavaScript raw and compressed bytes for all four existing route families against the pre-ISR baseline.
- **SC-011**: A clean checkout installs, builds for both runtimes, and validates deployment packaging without a live deployment.
- **SC-012**: The verification report identifies, for every acceptance claim, whether it was demonstrated locally, demonstrated remotely, or remains unverified; unresolved production publication gates are explicit.
- **SC-013**: Maintainers can locate the route policy, native cache limitations, invalidation findings, baseline comparison, and brief ADR without reconstructing the test run.

## Assumptions

- The final pre-ISR verification in `specs/004-nextjs-vinext-migration/quickstart.md` is the regression and artifact comparison baseline, including its documented limitations.
- The fixture-backed catalog remains the only content source for this proof of concept. Controlled fixture changes can demonstrate regeneration mechanics but cannot establish a production publishing workflow.
- Exact intervals, initial detail-route generation, negative-cache handling, and replacement semantics depend on platform findings and will be decided with rationale during technical planning.
- Local workerd is production-equivalent for many runtime behaviors but may not establish remote persistence, regional edge behavior, multi-instance coordination, eviction, or deployed invalidation.
- The existing noindex policy remains until a separate product decision changes it; SEO readiness here means correct crawlable HTML and metadata, not enabling indexing.
- Cached HTML may show an older calendar-day grouping until hydration, as recorded in ADR-0008; initial hydration must remain consistent and no-JavaScript content must remain available.
- A native platform limitation may leave bounded periodic freshness as the fixture proof-of-concept behavior while production publication safety remains gated.

## Scope Boundaries

This feature changes public rendering and response reuse for existing routes and verifies the resulting cache lifecycle. It does not add new routes, content services, administration, search infrastructure, authentication, a production publication flow, or a live deployment. It does not claim that a fixture-backed cache demonstration satisfies future production publication, suspension, deletion, privacy, or distributed consistency requirements.
