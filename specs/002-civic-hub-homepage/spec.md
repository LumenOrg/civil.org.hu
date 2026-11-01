# Feature Specification: Civic Hub Homepage

**Feature Branch**: `develop` (current branch; no feature-branch hook configured)

**Created**: 2026-11-01

**Status**: Draft

**Input**: A civic hub homepage with search, featured organizations, upcoming events, and NGO or grant news; a dedicated search page with live refinement; hosted and co-hosted events on organization profiles; the existing coming-soon SVG as the main logo; a clean, accessible design.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Explore the civic hub (Priority: P1)

As a visitor, I can use the homepage to discover civic activity even before I know what to search for.

**Why this priority**: Search remains prominent, but the homepage also has immediate editorial value.

**Independent Test**: Open the homepage with populated content, follow an organization and event link, and read an attributed news or grant item.

**Acceptance Scenarios**:

1. **Given** a populated homepage, **When** a visitor reads from the top, **Then** the header and hero are followed by the search card, featured organizations, upcoming featured events, and NGO or grant news, in that order.
2. **Given** a featured organization or event, **When** the visitor opens its card, **Then** its public profile opens at a directly accessible address.
3. **Given** a news or grant item, **When** the visitor reads it, **Then** its title, source, publication date, and summary are clear without implying that an external source page is linked.
4. **Given** no eligible events or no curated news, **When** the homepage loads, **Then** the section explains the absence without an empty card or invented item.

---

### User Story 2 - Search and refine on a dedicated page (Priority: P1)

As a visitor, I can set organization or event search criteria on the homepage, submit them, and refine results on a dedicated page using the same search card.

**Why this priority**: It preserves the primary discovery journey while freeing homepage space for hub content.

**Independent Test**: Search from home by button and keyboard, change one criterion at a time on results, then refresh and directly open the results address.

**Acceptance Scenarios**:

1. **Given** the homepage, **When** a visitor edits search criteria without submitting, **Then** no live result list appears there and the hub sections remain available.
2. **Given** valid criteria, **When** the visitor submits, **Then** the dedicated results page opens with the same search card, selected values, and matching results below.
3. **Given** default criteria, **When** the visitor submits, **Then** organization results appear without requiring a topic, place, account, or location permission.
4. **Given** the results page, **When** the visitor changes content type, topic, or place, **Then** results update there without another submission and other applicable criteria stay visible and unchanged.
5. **Given** a direct results address or refresh, **When** the page opens, **Then** shareable criteria and matching results are restored; a current-position search shows an explicit action to use the visitor's location again before showing nearby results.
6. **Given** no matches or a retrieval failure, **When** results update, **Then** the page distinguishes those states, preserves criteria, and offers revision or retry.

---

### User Story 3 - See an organization's events (Priority: P2)

As a visitor on an organization profile, I can find its upcoming and past hosted or co-hosted events and open their profiles.

**Why this priority**: A profile should show current activity and collaborations as well as history.

**Independent Test**: Visit a host, co-host, and organization without events; inspect both time groups and event links.

**Acceptance Scenarios**:

1. **Given** a future event hosted or co-hosted by the organization, **When** its profile opens, **Then** an upcoming section shows the event title, date, role, and profile link.
2. **Given** a past hosted or co-hosted event, **When** its profile opens, **Then** a past section shows the same essential context.
3. **Given** an event lists one organization in both roles, **When** its profile opens, **Then** that event appears once with a clear role.
4. **Given** no events in a time group, **When** the profile opens, **Then** that group is omitted or given a brief useful message.

---

### User Story 4 - Use the hub accessibly (Priority: P2)

As a keyboard, screen reader, or small-screen visitor, I can recognize the portal and complete the same discovery journeys.

**Why this priority**: Accessible discovery is part of the portal's purpose.

**Independent Test**: Complete Stories 1-3 with keyboard only, representative assistive technology, and a narrow viewport.

**Acceptance Scenarios**:

1. **Given** any public page in this journey, **When** the visitor sees the header, **Then** the same recognizable coming-soon logo identifies Civil Portál and links home.
2. **Given** keyboard use, **When** the visitor navigates search, cards, and profiles, **Then** focus is logical and visible and no action requires a pointer.
3. **Given** assistive technology, **When** search navigation or live result updates occur, **Then** result counts, loading, empty, and error states are perceivable without unsolicited focus jumps.
4. **Given** a narrow viewport, **When** the visitor uses hub or search content, **Then** reading and control order remain meaningful without horizontal scrolling.

### Edge Cases

- Removed or unpublished organizations and events never remain in featured sections once they are absent from the public catalog. Production publication filtering belongs upstream of that catalog.
- A featured event dated before today in Hungary leaves the upcoming section but remains on its profile and applicable organization history.
- Empty catalogs keep the search entry point and show truthful section states.
- Expired or uncertain grant notices do not claim applications are open; they can be corrected or removed.
- Denied or unavailable current-location access does not block anywhere or listed-place searches.
- Invalid criteria in a direct results address resolve to a clear default or correction message.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The homepage MUST present header, hero, existing search card, featured organizations, upcoming featured events, and news or grant items in that reading order. Search MUST remain the most prominent action.
- **FR-002**: The homepage MUST NOT show live search results. Changing its criteria MUST affect the pending search only; submitting MUST open a dedicated results page.
- **FR-003**: The homepage and results page MUST use the same search card, including content-type, topic, and place controls, labels, help, validation, and recognizable appearance.
- **FR-004**: The results page MUST show submitted criteria and matching results. Changing criteria there MUST update results without another submission and preserve other applicable selections.
- **FR-005**: Results MUST support direct opening, refresh, and sharing of content-type, topic, and listed-place criteria. Current-position search MUST require a fresh visitor choice and MUST NOT expose precise position in a shareable address.
- **FR-006**: Search MUST retain existing matching, default organization results, listed-place and approximate nearby behavior, and exclusion of past events from default upcoming results.
- **FR-007**: Results MUST distinguish loading, no matches, empty catalog, and retrieval failure. Failure MUST allow retry without clearing criteria; no matches MUST offer a way to broaden search.
- **FR-008**: The hub MUST show up to three explicitly selected, publicly visible organization cards with name, summary, locality, and profile link. Featured selection MUST be labeled as editorial, not as search ranking.
- **FR-009**: The hub MUST show up to three explicitly selected, publicly visible events dated today or later in Hungarian local time, ordered by soonest start. Cards MUST show title, date, place or online status, organizer, and profile link.
- **FR-010**: The hub MUST show up to three manually selected NGO news or grant items when available. Each MUST show title, source name, publication date, and brief summary as attributed text without an outbound destination in this prototype. Grant copy MUST avoid unsupported eligibility, award, or open-deadline claims.
- **FR-011**: Featured selections MUST resolve only against the public catalog, so missing or ineligible entries produce a truthful section state and never appear as live opportunities. In production, publication and removal MUST be enforced upstream before entries reach that catalog; the fixture-only prototype does not establish that production behavior.
- **FR-012**: An organization profile MUST list publicly visible upcoming and past events for which it is host or co-host, grouped by time, with date, role, and event link. Each event MUST appear once per profile.
- **FR-013**: Public pages in this journey MUST use the existing coming-soon page logo as the main Civil Portál logo. The home link MUST have an accessible destination name.
- **FR-014**: The layout MUST be modern, clean, responsive, and consistent, retaining the established warm and green visual identity, readable contrast, and visible focus.
- **FR-015**: Hub, search, and profile journeys MUST work without registration, by keyboard, and with representative assistive technology. Headings, links, updates, and errors MUST be understandable in Hungarian.
- **FR-016**: Featured placement MUST be separate from search relevance. Paid or sponsored placement, if ever present, MUST be disclosed; no paid ranking is assumed for this feature.

### Key Entities *(include if feature involves data)*

- **Organization**: Existing public profile; may be featured and may host or co-host events.
- **Event**: Existing public profile, date, place or online status, host, and optional co-hosts; may be featured while upcoming.
- **News or grant item**: Manually selected title, source name, publication date, and summary; informational content rather than an award or application record. It has no external destination in this feature.
- **Search criteria**: Content type, topic, and geographic scope carried from home to results and reflected in shareable results where applicable.
- **Featured selection**: Editorial reference to a public organization or event, separate from search ordering.

### Scope Boundaries

This feature reorganizes the public discovery prototype and adds static, manually selected hub content and organization event lists. Outbound news/grant links, RSS ingestion, a news publishing system, organization self-service, grant applications, paid placement, personalization, and production data integration are outside this feature.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At least 90% of first-time test visitors can identify search, a featured organization, an upcoming event, and a news item on the homepage in under two minutes.
- **SC-002**: At least 90% of first-time test visitors can submit a homepage search and correctly identify the dedicated results page in under one minute.
- **SC-003**: In acceptance tests, 100% of valid searches retain selected content type, topic, and listed place on results; changing one criterion updates results while retaining other applicable values.
- **SC-004**: In prototype acceptance tests, 100% of featured events are dated today or later in Hungarian local time, and no entity absent from the public catalog appears in a featured section. Production unpublication requires a separate server-projection test before real content goes live.
- **SC-005**: In acceptance tests, 100% of hosted and co-hosted events appear exactly once in the appropriate time group of each linked organization profile.
- **SC-006**: Every primary journey in Stories 1-3 is completable by keyboard, and two representative assistive-technology setups can distinguish navigation, results, empty states, and errors.
- **SC-007**: At widths down to 320 CSS pixels, these pages remain readable and operable without horizontal scrolling.
- **SC-008**: With at least 100 organizations and 100 events, at least 95% of searches display results or clear failure feedback within three seconds under normal pilot access conditions.

For SC-001 and SC-002, test at least ten intended-audience visitors unfamiliar with the new layout and record task completion and elapsed time. Report these criteria as unverified until that study occurs.

## Assumptions

- The interface remains Hungarian-first; this specification is in English for planning.
- The reference logo is the inline SVG in `public/index.html`, rather than the current portal prototype's text symbol.
- “Featured” means manually chosen, not newly registered, endorsed, or objectively more relevant.
- News and grant items are manually curated now and display source names without external links. Future outbound links and RSS require a separate source, server-side URL validation/rendering, attribution, freshness, and editorial-review decision.
- Prototype organizations and events remain clearly labeled as fictional examples until approved real content exists. Invented news or grant examples require the same clear labeling.
- `specs/001-civic-directory-discovery/spec.md` still governs search and profile behavior except where this feature moves results off the homepage or expands organization event lists.
