# Feature Specification: Civic Directory Discovery

**Feature Branch**: `develop` (current branch; no feature-branch hook configured)

**Created**: 2026-11-01

**Status**: Draft

**Input**: Public organization directory and homepage sentence search for organizations
and events, preserving the visual foundations of the existing coming-soon page.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Browse organizations and open a profile (Priority: P1)

As a local resident, I can browse organizations without an account and open a dedicated
profile to understand what an organization does, where it operates, and how to contact it.

**Why this priority**: A useful public directory and shareable profiles are the smallest
valuable slice of the portal.

**Independent Test**: With pre-populated organizations, begin on the homepage, browse the
organization results, open a profile, and open its address directly in a fresh session.

**Acceptance Scenarios**:

1. **Given** a visitor has not signed in, **When** they open the homepage with default
   criteria, **Then** organization results are available without a registration prompt.
2. **Given** an organization result, **When** the visitor opens it, **Then** its profile
   consistently presents name, mission or summary, areas of activity, locality, and
   available contact channels.
3. **Given** a profile address, **When** another visitor opens it directly, **Then** the
   same organization profile appears without requiring the homepage journey.
4. **Given** a profile lacks an optional detail, **When** it is displayed, **Then** the
   page omits an empty section or explains the missing detail without inventing content.

---

### User Story 2 - Express an organization search in one sentence (Priority: P1)

As a visitor, I can say what I am looking for through a coherent homepage sentence:
"Find [organizations or events] related to [topic] in [location]." I can search by name
or keywords and narrow organizations by their areas of activity without learning an
internal classification scheme.

**Why this priority**: The sentence search is the defining discovery interaction and
makes the directory useful beyond a list of names.

**Independent Test**: With organizations in more than one activity area, search by a
known name, enter a community-oriented topic, choose an activity area, and change one
criterion on the results view.

**Acceptance Scenarios**:

1. **Given** the homepage, **When** the visitor leaves all criteria at their defaults
   and starts exploring, **Then** organization results appear.
2. **Given** a known organization name or relevant keyword, **When** the visitor enters
   it as the topic, **Then** matching organizations appear and unrelated entries do not
   appear solely because of paid or undisclosed placement.
3. **Given** an activity area selected as the topic, **When** the visitor searches,
   **Then** only organizations associated with that area appear.
4. **Given** a results view, **When** the visitor changes only the topic or location,
   **Then** the selected content type and other criteria remain visible and unchanged.
5. **Given** no matching organizations, **When** results are shown, **Then** the visitor
   sees a clear no-results message and ways to broaden or change the criteria.
6. **Given** matching results, **When** the visitor inspects the result order explanation,
   **Then** the ordering rule is understandable and no result is promoted without disclosure.
7. **Given** a retrieval failure, **When** results are shown, **Then** the visitor sees an
   error and retry action rather than a no-results message, with criteria preserved.

---

### User Story 3 - Discover events by topic and location (Priority: P2)

As a visitor, I can change the sentence from organizations to events, explore
pre-populated event entries that match a topic and geographic scope, and open a
shareable event profile. I can do this without signing in or granting location access.

**Why this priority**: The content-type choice must lead to a working discovery journey,
while event publishing stays outside this initial feature.

**Independent Test**: With pre-populated events in different topics and locations, switch
the content type, apply topic and location criteria, open an event profile directly in a
fresh session, and return to organizations by changing only the content type.

**Acceptance Scenarios**:

1. **Given** organization results, **When** the visitor selects events, **Then** results
   contain events rather than organizations and retain applicable topic and location choices.
2. **Given** event entries in different topics and locations, **When** the visitor chooses
   a topic and location from suggestions, **Then** only matching events at that location appear.
3. **Given** no location permission, **When** the visitor selects a listed location or anywhere,
   **Then** the event search works without asking for location permission.
4. **Given** a visitor selects "near me", **When** location access is unavailable or
   denied, **Then** they can choose a listed location or anywhere and continue searching.
5. **Given** an event result, **When** the visitor reads it, **Then** it identifies the
   event, its date, location or online status, and organizing organization.
6. **Given** the visitor grants current-location access, **When** they search near me,
   **Then** the displayed distance is applied to both organization and event results.
7. **Given** an event result, **When** the visitor opens its profile or shares its
   address, **Then** the event name, date, topic, location or online status, and
   organizer are available directly without registration.
8. **Given** past and future events, **When** the visitor switches to events with
   default criteria, **Then** only events dated today or later appear; a past event
   remains available from its direct address and its organizer's profile.

---

### User Story 4 - Use discovery with alternative input (Priority: P2)

As a visitor using a keyboard, screen reader, or small screen, I can complete the same
search and profile journeys and understand changes to results and errors.

**Why this priority**: Equal access is part of the portal's purpose, including its
distinctive sentence search.

**Independent Test**: Complete Stories 1-3 using keyboard only and representative
assistive technology, then repeat on a narrow mobile viewport.

**Acceptance Scenarios**:

1. **Given** keyboard-only use, **When** the visitor moves through the sentence controls,
   results, and a profile, **Then** focus order is logical, focus remains visible, and
   every action is available without a pointer.
2. **Given** assistive technology, **When** a control is reached, **Then** its purpose,
   current value, and available choices are understandable without relying on the
   surrounding sentence alone.
3. **Given** a changed search, empty result, or retrieval failure, **When** the view
   updates, **Then** the new state is perceivable and distinguishable to assistive
   technology users.
4. **Given** a narrow mobile viewport, **When** the sentence search wraps, **Then**
   controls remain readable, operable, and in a sensible reading order.
5. **Given** the new directory beside the existing landing-page design, **When** a
   reviewer compares them, **Then** the principal colors, spacing, rounded surfaces,
   and orange focus treatment remain recognizable and readable.

### Edge Cases

- An empty directory or an empty event collection gives a useful empty state rather
  than a blank page or a misleading "no matches" message.
- A search that succeeds with zero matches is distinguished from a failure to retrieve
  results; a failure offers a retry without erasing the criteria.
- An entry outside the predefined location list is identified before search; a listed
  location with no matches follows the normal no-results flow.
- Denied or unavailable current-location access never blocks a listed location or anywhere
  searches and never causes repeated permission prompts.
- Missing optional profile fields do not create empty headings; a missing required
  contact channel is identified for content correction rather than fabricated.
- An unknown or removed profile address shows a clear not-found state and a route back
  to discovery.
- Changing between organizations and events preserves a topic or location only when it
  remains meaningful; otherwise the changed value is visibly reset.
- An event dated before today remains directly accessible and appears under its
  organizer's past events even though it is absent from default event results.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The public homepage, organization results, event results, and organization
  profiles MUST be available without registration or authentication.
- **FR-002**: The homepage MUST make a coherent, readable sentence the primary search
  interaction, with separately operable content type, topic, and geographic-scope controls.
- **FR-003**: The default sentence MUST select organizations, all topics, and anywhere;
  visitors MUST be able to explore results without filling a field.
- **FR-004**: Visitors MUST be able to select organizations or events, and results MUST
  contain only the selected content type.
- **FR-005**: Visitors MUST be able to select an understandable topic or enter free text.
  Organization matches MUST consider name, summary or mission, and areas of activity;
  event matches MUST consider event name and topic.
- **FR-006**: Visitors MUST be able to narrow organization results by area of activity
  through community-oriented labels rather than internal codes.
- **FR-007**: Visitors MUST be able to search anywhere, at a selected location, or near
  their current location. Manual location selection MUST use an autocomplete over a
  predefined flat list that can represent smaller cities and districts of larger cities.
  A selected location MUST match its stable location ID. A nearby choice MUST show its
  approximate distance, include only entries whose representative location points fall
  within that distance, and explain that these points are not exact organization or
  event coordinates.
- **FR-008**: Current-location permission MUST be requested only after the visitor
  chooses "near me". Listed locations and anywhere MUST remain usable when permission
  is denied or location is unavailable.
- **FR-009**: Search criteria MUST remain visible and editable on results; changing one
  criterion MUST preserve the others when they remain applicable.
- **FR-010**: Result entries MUST show enough context to judge relevance: organizations
  show name, short description, locality, and activity areas; events show name, date,
  location or online status, and organizer.
- **FR-011**: Each organization MUST have a stable, directly accessible, shareable
  profile address. Profiles MUST use a consistent structure for name, mission or
  summary, activities, locality, and available contact channels.
- **FR-012**: Missing optional profile details MUST be omitted or explained clearly.
  Public content MUST NOT imply that an organization has been independently verified
  unless that claim has been established.
- **FR-013**: Empty collections, no matching results, invalid profile addresses, and
  retrieval failures MUST have distinct, understandable feedback and a useful next step.
- **FR-014**: Primary discovery and profile journeys MUST be usable on mobile and desktop,
  with keyboard only, and with supported assistive technologies. Controls MUST have
  understandable names and states, visible focus, logical reading order, and perceivable
  result updates.
- **FR-015**: The initial public experience MUST preserve the existing landing page's
  visual foundations: warm cream and pale surfaces, dark green text and actions, muted
  sage accents, orange focus treatment, spacious layout, and rounded cards. Any
  adaptation MUST retain readable contrast and visible focus.
- **FR-016**: Result order MUST be explained in plain language. Paid placement and
  undisclosed promotion MUST NOT affect organization ordering.
- **FR-017**: Visitors MUST NOT need to understand internal category names, location
  identifiers, or data structures to use the sentence search.
- **FR-018**: Each event result MUST link to a stable, directly accessible event
  profile showing its name, date, topic, location or online status, and organizer.
  Missing optional event details MUST not create empty sections.
- **FR-019**: Default event results MUST show events dated today or later using the
  portal's Hungarian local date. Past events MUST remain accessible at their stable
  profile addresses and through a past-events section on the organizing organization's
  profile; an organization without past events MUST NOT show an empty section.

### Key Entities *(include if feature involves data)*

- **Organization**: Public name, mission or summary, areas of activity, locality,
  available contact channels, and stable profile address. At least one contact channel
  is required for a published profile.
- **Event**: Public name, topic, date, place or online status, organizing organization,
  and stable profile address. Event information is pre-populated; publishing is outside
  this feature's scope.
- **Activity area/topic**: A visitor-friendly subject used to browse or narrow relevant
  organizations and events.
- **Location**: A predefined, flat list entry with a stable location ID and a
  human-readable label, representing a smaller city or a district of a larger city.
- **Search criteria**: The visible content type, topic, and geographic scope governing
  the current results.

### Scope Boundaries

This feature includes public organization browsing, keyword and activity-area discovery,
stable organization profiles, and homepage search across organizations and pre-populated
events with stable event profile pages. Organization profiles link to their past events.
Event profiles present essential facts and identify the organizer; they do not enable
publishing or editing.

This feature excludes registration, authentication, organization self-service,
administrative content management, event or news publishing, donations and payments,
social features, messaging, and comments.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At least 90% of representative first-time visitors can find a seeded
  organization and open its profile in under two minutes, without registration or help.
- **SC-002**: At least 90% of representative visitors can find a seeded organization
  by name, and at least 90% can find one by activity area, each in under one minute
  using the homepage search.
- **SC-003**: In acceptance testing, 100% of seeded organization profiles open from
  their direct addresses in a fresh browsing session.
- **SC-004**: In keyboard-only testing, every primary task in Stories 1-3 can be
  completed without a pointer or keyboard trap.
- **SC-005**: In testing with at least two representative assistive-technology setups,
  all primary tasks are completable and search result, no-result, and failure states
  are correctly distinguishable.
- **SC-006**: At mobile widths down to 320 CSS pixels and at desktop widths, primary
  search and profile content remains readable and operable without horizontal scrolling.
- **SC-007**: In acceptance scenarios, every zero-match search shows a distinct
  no-results state with at least one actionable way to revise the criteria; retrieval
  failures never appear as zero matches.
- **SC-008**: At least 90% of representative visitors can switch to event discovery,
  choose a topic and listed location, and identify a matching pre-populated event in under two
  minutes without granting location permission.
- **SC-009**: With a representative test catalog of at least 100 organizations and 100
  events, at least 95% of searches show results or clear failure feedback within three
  seconds under normal pilot access conditions.
- **SC-010**: In acceptance testing, 100% of seeded event profiles open from their
  direct addresses in a fresh browsing session.

For SC-001, each part of SC-002, and SC-008, test at least ten intended-audience
visitors who have not used the prototype or seen the fixture catalog. Give each an
unassisted task with a seeded target; vary targets across at least two topics and two
listed locations. Run SC-001 as each participant's first task. Record the task, target,
completion, elapsed time, and successful/total counts separately for each measure.
If visitor testing has not occurred, report those criteria as unverified.

## Assumptions

- The public interface is Hungarian-first, matching the current landing page and
  intended local pilot; the specification is written in English for project planning.
- Organization and event information can be pre-populated for this feature. Ongoing
  editorial, approval, and self-service workflows belong to later work.
- "Events" in the homepage sentence means working discovery of pre-populated event
  results and direct event profile pages. Event publishing and administration remain
  outside this initial slice.
- "Near me" uses a displayed approximate distance chosen during product design; the
  exact distance is not fixed here. Listed-location and anywhere searches require no
  location permission.
- For geographically narrowed results, an online-only event without an associated
  locality appears under "anywhere" but does not claim a physical local presence.
- Search relevance is based on public content and stated visitor criteria. Any
  tie-breaking order is documented to visitors and contains no paid preference.
- Representative success testing uses seeded examples across multiple topics and
  locations, including empty and failed-search states.
