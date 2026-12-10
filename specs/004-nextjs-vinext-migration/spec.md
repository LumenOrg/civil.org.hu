# Feature Specification: Next.js Vinext Migration

**Feature Branch**: `develop`

**Created**: 2026-12-10

**Status**: Draft

**Input**: Pivot from the current implementation and rewrite the app with exactly the same functionality in Next.js using Vinext for maximum Cloudflare Worker compatibility.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Preserve public discovery journeys (Priority: P1)

As a visitor, I can open the homepage, search organizations and events, refine the search, and open organization or event profiles exactly as in the existing public portal.

**Why this priority**: Public discovery is the portal's core value and must remain usable throughout the migration.

**Independent Test**: In a fresh browser session, complete the homepage, search, organization-profile, and event-profile journeys and compare them with the existing public contract.

**Acceptance Scenarios**:

1. **Given** the homepage, **When** a visitor submits default or edited criteria, **Then** the dedicated results view shows matching organizations or events and preserves applicable criteria.
2. **Given** a shareable results address, **When** it is opened directly or refreshed, **Then** the same criteria and matching results are restored.
3. **Given** an organization or event profile address, **When** it is opened directly or refreshed, **Then** the public profile content appears without requiring the homepage journey.
4. **Given** an unknown organization, event, or application route, **When** it is opened, **Then** the visitor receives a useful not-found state with a route back to discovery.

---

### User Story 2 - Preserve the civic hub and profile content (Priority: P1)

As a visitor, I can discover featured organizations, upcoming events, attributed news or grant items, and an organization's upcoming and past events through the familiar Hungarian-first interface.

**Why this priority**: Replacing the implementation must not remove the curated hub or organization history.

**Independent Test**: Inspect the homepage and representative organization profiles in a fresh and a direct-load session, including empty and populated fixture states.

**Acceptance Scenarios**:

1. **Given** populated hub data, **When** the homepage loads, **Then** its header, hero, search entry, featured organizations, upcoming featured events, and attributed news or grant items remain in the established reading order.
2. **Given** an organization profile, **When** it is opened, **Then** its name, summary or mission, activity areas, locality, contact channels, and hosted or co-hosted events appear with missing optional details omitted rather than fabricated.
3. **Given** hosted or co-hosted future and past events, **When** the organization profile loads, **Then** each event appears exactly once in the correct time group and links to a stable event profile.
4. **Given** missing, empty, or ineligible featured content, **When** the homepage loads, **Then** the relevant section gives a truthful empty or unavailable state.

---

### User Story 3 - Preserve search behavior and privacy (Priority: P1)

As a visitor, I can search without registration, change content type, topic, and listed place, use the homepage search card consistently, and choose to disclose my location only when selecting nearby search.

**Why this priority**: Search semantics, URL sharing, location privacy, and state recovery are established functionality.

**Independent Test**: Run direct queries, live refinements, browser history navigation, denied geolocation, failed retrieval, no matches, and empty-catalog scenarios.

**Acceptance Scenarios**:

1. **Given** default criteria, **When** a visitor opens or submits the search, **Then** organization results are shown without account or location permission.
2. **Given** organization or event criteria, **When** a visitor changes one applicable criterion, **Then** the results update and other applicable criteria remain visible and unchanged.
3. **Given** a listed place or "anywhere", **When** the visitor searches, **Then** results do not require location permission.
4. **Given** "near me", **When** location access is unavailable or denied, **Then** the visitor can continue with a listed location or anywhere and is not prompted repeatedly.
5. **Given** nearby search, **When** position is obtained, **Then** the precise position is not added to the shared address or persistent browser storage.
6. **Given** loading, no matches, empty catalog, invalid criteria, or retrieval failure, **When** the view updates, **Then** each state is distinct and actionable.

---

### User Story 4 - Preserve accessible, Hungarian-first use (Priority: P1)

As a keyboard, screen-reader, or narrow-screen visitor, I can recognize the portal and complete every primary journey with visible focus, understandable labels, and perceivable updates.

**Why this priority**: Accessibility and Hungarian presentation are constitutional requirements, not optional presentation details.

**Independent Test**: Complete primary journeys with keyboard-only input, representative assistive-technology setups, and a 320 CSS pixel viewport.

**Acceptance Scenarios**:

1. **Given** keyboard navigation, **When** a visitor moves through navigation, search, cards, and profiles, **Then** focus order is logical and every action is operable without a pointer.
2. **Given** assistive technology, **When** navigation or search updates occur, **Then** headings, labels, result counts, loading, no-result, and error states are perceivable.
3. **Given** a narrow or desktop viewport, **When** pages are viewed, **Then** content remains readable and operable without horizontal scrolling.
4. **Given** public pages, **When** JavaScript is unavailable or delayed, **Then** primary content and navigation remain available as established by the existing public contract.

---

### Edge Cases

- Past events remain available by direct address and in organization history but are excluded from default upcoming results.
- Event classification continues to use Hungarian local date boundaries even when a page remains open across midnight.
- Invalid or removed profile addresses produce a useful not-found state rather than stale or fabricated content.
- Removed or unpublished organizations and events never remain in featured sections or public discovery results.
- An empty catalog is distinguished from a search with zero matches and from a retrieval failure.
- Denied or unavailable location access does not block listed-place or anywhere searches.
- Missing optional profile fields omit empty sections and do not invent contact or verification claims.
- Switching content types preserves only criteria that remain meaningful.
- A published or rebuilt artifact must not expose fixture-only entries as real, indexed records.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The rebuilt app MUST preserve the public homepage, organization and event search, organization profile, event profile, browse, and not-found journeys.
- **FR-002**: Public discovery MUST require no registration or authentication.
- **FR-003**: The homepage and dedicated results page MUST retain organization-first defaults, the organization/event content type, topic or keyword search, and anywhere/listed-place/nearby geographic choices.
- **FR-004**: Organization matches MUST consider name, summary or mission, and activity areas; event matches MUST consider name and topic.
- **FR-005**: Search criteria MUST remain visible and editable on results, survive direct loads and refreshes when shareable, preserve applicable selections during refinement, and support browser Back and Forward behavior.
- **FR-006**: Listed-place and nearby values MUST use stable location identifiers for matching; nearby search MUST explain that representative locations are approximate.
- **FR-007**: Nearby position permission MUST be requested only after an explicit nearby choice. Precise coordinates MUST never appear in a shared address or browser persistence.
- **FR-008**: Loading, no-match, empty-catalog, invalid-query, and retrieval-failure states MUST remain distinct and provide an appropriate next action.
- **FR-009**: Homepage featured organizations and events MUST retain editorial selection, public-visibility filtering, result limits, and truthful empty states.
- **FR-010**: Upcoming events MUST be dated today or later in Hungarian local time and ordered by soonest start; past events must remain accessible through direct addresses and organization history.
- **FR-011**: Organization profiles MUST present required public facts and may omit optional facts; they MUST link hosted and co-hosted upcoming and past events once each.
- **FR-012**: Event profiles MUST present name, date, topic, location or online status, and organizing organization while omitting unavailable optional details.
- **FR-013**: Public result order MUST be explainable and MUST contain no paid or undisclosed promotion.
- **FR-014**: The rebuilt interface MUST retain recognizable Hungarian-first visual foundations, semantic landmarks, keyboard behavior, visible focus, and narrow-screen readability.
- **FR-015**: Public routes MUST deliver primary content and navigation to the browser before optional interactive behavior runs.
- **FR-016**: The existing fictional-example labeling and search/browse surface MUST remain until real, approved content exists.
- **FR-017**: The rebuilt application MUST preserve existing URL contracts for the homepage, search, organization profiles, event profiles, and not-found behavior unless a separately approved migration decision changes them.
- **FR-018**: The migration MUST preserve the workspace's ability to validate, test, build, preview, and deploy the application through documented project workflows.
- **FR-019**: The production-like target MUST support the existing public functionality while remaining compatible with the intended Worker runtime and must not introduce Node-only request-time behavior.
- **FR-020**: Migration work MUST proceed in reviewable slices, retain or add route and journey verification at each slice, and remove obsolete framework shell code only after verification.
- **FR-021**: The rewrite MUST retain existing domain types or migrate them with behavior-preserving equivalence, including filtering, URL serialization, catalog validation, editorial selection, and Hungarian date classification.
- **FR-022**: The architectural pivot MUST receive a brief, dated architecture decision record linked to the earlier public-portal architecture record.

### Key Entities *(include if feature involves data)*

- **Organization**: Public name, mission or summary, activity areas, locality, contact channels, and stable profile address.
- **Event**: Public name, topic, date, place or online status, host, optional co-hosts, and stable profile address.
- **Location**: Predefined stable identifier and visitor-facing label, with representative position for approximate nearby matching.
- **Search criteria**: Content type, topic or keyword, and geographic scope used for discovery and shareable results.
- **Featured selection**: Editorial reference to a publicly visible organization or event, separate from search relevance.
- **News or grant item**: Attributed title, source, publication date, and summary; fictional in the current MVP and without a real outbound destination.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In route-by-route acceptance testing, 100% of existing public routes and direct links open correctly and unknown routes produce a useful not-found response.
- **SC-002**: In acceptance testing, 100% of seeded organization and event profiles open from their direct addresses in a fresh browser session.
- **SC-003**: In acceptance testing, every shareable search restores content type, topic, and listed place after refresh or direct opening, while nearby coordinates remain absent from the address.
- **SC-004**: In catalog acceptance tests of at least 100 organizations and 100 events, at least 95% of searches show results or clear feedback within three seconds under normal pilot access conditions.
- **SC-005**: Automated domain, route, accessibility, and browser checks pass with no known primary journey dropped.
- **SC-006**: Every primary journey is completable by keyboard and by at least two representative assistive-technology setups.
- **SC-007**: All primary search and profile content remains readable and operable without horizontal scrolling at 320 CSS pixels and at desktop widths.
- **SC-008**: 100% of hosted and co-hosted fixture events appear exactly once in the correct organization time group.
- **SC-009**: 100% of events shown by default as upcoming are dated today or later in Hungarian local time.
- **SC-010**: A production-like build and local Worker-compatible preview can serve all public journeys, and obsolete framework shell code is absent after migration.
- **SC-011**: The migration passes type checks and automated tests and preserves successful build, preview, test, and deployment command outcomes documented in the repository.
- **SC-012**: Manual visitor task metrics remain 90% first-attempt completion for the seeded organization and event discovery journeys. These criteria remain unverified until representative user testing occurs.

## Assumptions

- The existing public behavior defined by the directory, hub, and Astro public-MVP specifications remains the behavioral baseline.
- The current mock catalog and editorial data remain available for this migration; live Supabase, Algolia, authentication, and administration are outside this feature.
- The interface remains Hungarian-first for users and English for planning documentation.
- Static and primarily static public content may remain reusable, but date-sensitive event classification must remain correct in the deployed experience.
- The public origin and fixture indexing policy are not part of this feature; fictional profiles must not be presented or indexed as real published records.
- A production-like proof of concept is required before this migration is considered complete, covering public routes, direct links, search, location permission, accessibility, build output, and runtime deployment compatibility.
- Existing Carbon component conventions and visual design tokens should be preserved where applicable; custom UI is acceptable only where a documented interaction or accessibility need justifies it.

## Scope Boundaries

This feature replaces the current application shell and framework integration while preserving the complete public organization and event discovery MVP described by existing specifications. It does not add registration, organization self-service, event publishing, administration, payments, social features, live editorial management, Supabase, Algolia, or production data publication.
