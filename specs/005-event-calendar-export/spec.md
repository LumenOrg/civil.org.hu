# Feature Specification: Event Calendar Export

**Feature Branch**: `develop`

**Created**: 2026-12-10

**Status**: Draft

**Input**: Add a universal "add to calendar" button to event detail pages. Prepare for one-time and all-day events. Only show it for future events.

## Clarifications

### Session 2026-12-10

- Q: Should adopting `add-to-calendar-button` remain blocked until its Elastic License 2.0 compatibility is approved for the portal's deployment and source distribution? → A: Proceed with the requested package and treat its license as acceptable for this use.
- Q: How should the organizer appear in exported calendar entries? → A: Include the organizer's known name as description text only; do not use the organizer field.
- Q: How many representative visitors should participate in checking whether at least 90% can export an event within one minute? → A: Test 10 visitors and require at least 9 to finish within one minute.
- Q: For a multi-day all-day event, should its configured end date be the last included date or the first date not included? → A: Treat the end date as the last included day.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Save a future timed event (Priority: P1)

As a visitor viewing a future one-time event, I can add it to my calendar with the name, date, start time, end time or duration, location or online status, organizer, and description.

**Why this priority**: Timed event export is the primary benefit and the most common event type.

**Independent Test**: Open a future timed event, choose a supported calendar provider or download format, open the result, and verify that the event title, Hungarian-local date/time, and location or online status match the profile.

**Acceptance Scenarios**:

1. **Given** a future timed event with a start and optional end time, **When** the visitor uses the calendar control, **Then** the control offers calendar choices and a downloadable calendar file.
2. **Given** an event with no configured end time, **When** it is exported, **Then** it uses the available start time and a clearly documented standard duration.
3. **Given** a timed event, **When** the calendar entry is opened in the selected calendar, **Then** it preserves the Hungarian time zone, event name, description, organizer, and physical or online location.
4. **Given** a future event lacking an optional description or location, **When** it is exported, **Then** the entry omits unavailable details without fabricated text.

---

### User Story 2 - Save a future all-day event (Priority: P1)

As a visitor viewing a future all-day event, I can add the correct date span without any clock time.

**Why this priority**: All-day events must remain all-day in recipient calendars instead of appearing as midnight or timed appointments.

**Independent Test**: Open a future all-day event, export it, and verify the recipient calendar shows the configured date or date range without a time component.

**Acceptance Scenarios**:

1. **Given** a future single-day all-day event, **When** the visitor exports it, **Then** the resulting entry occupies that calendar date only.
2. **Given** a future multi-day all-day event, **When** it is exported, **Then** the resulting entry occupies every configured calendar date in the selected calendar.
3. **Given** an all-day event, **When** it is exported, **Then** no start or end clock time is assigned.
4. **Given** an all-day event with a physical location or online status, **When** it is exported, **Then** that availability information is included as the event location or description.

---

### User Story 3 - Hide calendar export for past events (Priority: P1)

As a visitor viewing an event, I see calendar export only when the event is still upcoming or occurring today.

**Why this priority**: Past events should not offer a misleading action for events that can no longer be attended.

**Independent Test**: Compare one past event, one current-day event, and one future event at the Hungarian date boundary.

**Acceptance Scenarios**:

1. **Given** an event whose local Hungarian date is before today, **When** the event page loads, **Then** no calendar export control is shown.
2. **Given** an event whose local Hungarian date is today, **When** the event page loads, **Then** the calendar export control is shown for that timed or all-day event.
3. **Given** an event dated in the future, **When** the event page loads, **Then** the calendar export control is shown.
4. **Given** the visitor keeps an event page open across the Hungarian midnight boundary, **When** the event becomes past, **Then** the calendar export control is removed without a page reload.

---

### User Story 4 - Use calendar export accessibly (Priority: P2)

As a keyboard or assistive-technology user, I can discover, open, choose, and complete the calendar action without relying on pointer interaction.

**Why this priority**: Calendar export is an action on a public civic service and must meet the same accessibility standards as other controls.

**Independent Test**: Operate the control entirely by keyboard and representative assistive technology at desktop and 320 CSS pixel widths.

**Acceptance Scenarios**:

1. **Given** a future event, **When** keyboard focus reaches the control, **Then** its purpose and state are clear and visible.
2. **Given** the calendar choices open, **When** a visitor navigates them, **Then** choices have understandable names, logical focus order, and no keyboard trap.
3. **Given** a calendar file is generated or the visitor selects a provider, **When** the action completes, **Then** success or download behavior is perceivable and does not unexpectedly move focus.
4. **Given** JavaScript is unavailable or delayed, **When** the event page renders, **Then** primary event details remain available and calendar export is omitted rather than presenting a broken control.

---

### Edge Cases

- Past events remain directly accessible but never show calendar export.
- Events occurring today remain eligible even if their timed start has already passed.
- All-day events are represented separately from timed events and never receive a clock time.
- A one-time event without a configured end time uses a defined standard duration.
- Invalid or missing event dates do not show a broken calendar control.
- Online-only events export online status without inventing a physical address.
- A physical event exports the visitor-facing location name and, if available, representative location details.
- Long event names or descriptions remain readable and do not corrupt the exported entry.
- Calendar provider or download failures provide a visible retry or alternative rather than a silent failure.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Every future event detail page MUST provide a calendar export control.
- **FR-002**: The control MUST support both a timed one-time event and a single- or multi-day all-day event.
- **FR-003**: The exported timed entry MUST include the event name, Hungarian-local start date and time, optional end date and time, description when present, the organizer's known name as description text, and physical location or online status.
- **FR-004**: The exported all-day entry MUST include date or date-span information, treat a configured end date as the last included day, and MUST exclude clock times.
- **FR-005**: Timed events with no configured end time MUST use a clearly documented standard duration.
- **FR-006**: The calendar control MUST offer a readable choice of common calendar providers and a downloadable calendar-file option.
- **FR-007**: The control MUST NOT render for events before the Hungarian local current date.
- **FR-008**: Events dated today MUST remain eligible for calendar export, including after their timed start may have passed.
- **FR-009**: The eligibility state MUST update while an open page crosses the Hungarian midnight boundary.
- **FR-010**: Invalid or missing event dates MUST omit the control and MUST NOT generate a calendar entry.
- **FR-011**: Calendar entries MUST omit unavailable optional details rather than inventing descriptions or locations.
- **FR-012**: A physical event MUST export its visitor-facing location; an online-only event MUST export the online status.
- **FR-013**: The control MUST be keyboard operable, have a visible focus state, and use understandable Hungarian labels and results.
- **FR-014**: The control MUST not displace or hide primary event details, and provider choice or download failure MUST remain recoverable.
- **FR-015**: The feature MUST preserve existing event profile routes and must not require account registration.
- **FR-016**: The event data model MUST support optional all-day and end-date information without changing existing timed-event behavior.

### Key Entities *(include if feature involves data)*

- **Event**: Existing public event entity, extended with optional all-day indication and optional end date/time.
- **Timed event**: Event with a defined start date/time and optional end date/time.
- **All-day event**: Event with a start date and optional inclusive end date, without clock times.
- **Calendar entry**: The generated recipient-ready representation of an event containing applicable title, timing, location, description, and organizer details.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In acceptance tests, 100% of future timed events generate an entry with the correct title, Hungarian-local date/time, and location or online status.
- **SC-002**: In acceptance tests, 100% of future single-day and multi-day all-day events remain all-day and retain the exact configured date span.
- **SC-003**: In acceptance tests, 100% of past events omit the calendar control, while every event dated today or later shows it.
- **SC-004**: An open event page removes the control within 60 seconds of the Hungarian midnight boundary when it becomes past.
- **SC-005**: In a usability check with 10 representative visitors, at least 9 can complete a calendar export in under one minute.
- **SC-006**: The control is operable by keyboard and representative assistive-technology setups at widths down to 320 CSS pixels.
- **SC-007**: Invalid dates, unavailable optional details, and provider/download failures never produce a misleading or corrupted calendar entry.
- **SC-008**: Exported entries are verifiable in at least one major calendar service and in the downloaded calendar-file format.

## Assumptions

- The default duration for a timed event without an end time is one hour.
- Existing future timed events remain the baseline and require no migration of event fixtures.
- All-day event support uses an explicit all-day indicator and optional inclusive end date; missing end date means a single-day all day event.
- Calendar export does not alter or persist the event, visitor account state, or source catalog.
- Calendar entries use Europe/Budapest for existing timed event dates.
- "Future" for eligibility means today or later in Hungarian local date, so today remains eligible even after a timed start.
- The requested `add-to-calendar-button` package and its Elastic License 2.0 are acceptable for this portal's intended use.

## Scope Boundaries

This feature adds export actions to future event detail pages. It does not add recurring events, attendee invitations, event editing, RSVP, notifications, subscriptions, synchronization back to the site, or visitor account storage.
