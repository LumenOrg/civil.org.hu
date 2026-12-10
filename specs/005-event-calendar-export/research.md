# Research: Event Calendar Export

## Decisions

### Calendar integration

- **Decision**: Use the user-requested `add-to-calendar-button` web component, currently documented as version 3.7.0, in a small client-only component.
- **Rationale**: The official Next.js guide supports direct use with React 19 and documents that the control only works in the browser. The feature needs calendar-provider links and an iCalendar download, which would otherwise require custom calendar serialization and provider-specific integrations.
- **Alternatives considered**: A hand-built menu and ICS generator would reduce vendor coupling but increase format, time-zone, and provider maintenance. Server-rendering package-generated markup is not selected because the spec requires omitting the control when JavaScript is unavailable.
- **Source**: [Next.js integration guide](https://add-to-calendar-button.com/use-with-nextjs), [package homepage](https://add-to-calendar-button.com/).

### Timed and all-day representation

- **Decision**: Supply timed events as `YYYY-MM-DD` plus `HH:MM` fields in `Europe/Budapest`, with an explicit end time; omit all time and time-zone fields for all-day events. Supply an all-day end date only when the event has one.
- **Rationale**: The package's examples explicitly identify omitted time fields as the all-day form and recommend a time zone for timed events. Its configuration supports start/end dates and times, and documents that a missing end date defaults to the start date.
- **Alternatives considered**: Converting every event to a UTC-only date/time would lose the intended Budapest wall-clock time in recipient calendars. Using the visitor's time zone would make a civic event's displayed time differ by visitor.
- **Source**: [Examples](https://add-to-calendar-button.com/examples), [configuration](https://add-to-calendar-button.com/configuration#time-zone).

### Organizer and online-only details

- **Decision**: Include the organizer's known organization name and online-only status in the calendar description. Use the component's physical `location` only for a known physical place.
- **Rationale**: The package documentation says the `organizer` option changes iCalendar processing to an invitation-style event and uses a name/email value. Existing catalog records do not guarantee a public organizer email. The package also documents special behavior for location values such as “Online”, including time-zone conversion and hiding date information in one button type. Description metadata avoids both unwanted behaviors and fabricated contact/location data.
- **Alternatives considered**: Passing the `organizer` option may imply an invitation and requires carefully validated contact details. Setting “Online” as the location can trigger special behavior. Neither is appropriate for this save-only feature.
- **Source**: [Configuration](https://add-to-calendar-button.com/configuration), [advanced use: iCalendar properties](https://add-to-calendar-button.com/advanced-use#case-5).

### Localization, accessibility, and layout

- **Decision**: Use the package's Hungarian language support and built-in choice UI; use its modal/list variant when appropriate and retain the portal's Carbon-based page layout and visible focus conventions.
- **Rationale**: The package documents built-in keyboard/screen-reader support, localization, and custom labels. The portal's constitution requires verification of critical journeys, so these claims are test inputs, not substitutes for browser validation.
- **Alternatives considered**: A custom chooser would need separate focus management, labels, provider behavior, and download handling. It is not justified unless implementation testing finds a blocking accessibility issue in the package.
- **Source**: [Package homepage](https://add-to-calendar-button.com/), [examples](https://add-to-calendar-button.com/examples), [advanced use](https://add-to-calendar-button.com/advanced-use).

### Dependency license decision

- **Decision**: Use the requested package and record the user's acceptance of its Elastic License 2.0 for this use in the feature ADR.
- **Rationale**: The package homepage identifies Elastic License 2.0. Although the checkout has no root `LICENSE` file from which to infer distribution terms, the user explicitly accepted this package and license for the feature.
- **Alternatives considered**: Choosing another calendar package or writing a serializer would change the requested implementation direction; no alternative is needed under the accepted decision.
- **Source**: [Package homepage](https://add-to-calendar-button.com/).

## Implementation Notes

- Import the package only on the browser side; preserve server-rendered event details independently.
- Prefer the package's bundled Hungarian language module if needed by the chosen integration. The vendor guide instructs bundled frameworks to register non-default language/style modules before importing the component.
- Keep the one-hour missing-end fallback in application domain logic so it is deterministic and directly testable.
- Verify all-day end-date inclusivity against actual downloaded iCalendar output; iCalendar uses a distinct end-date representation, so do not infer correct date spans from visual button attributes alone.
- The main package documentation describes provider/download options but does not document an application-level completion callback. Keep iCalendar available as an alternative to provider links, and test that the alternatives remain discoverable and usable.
