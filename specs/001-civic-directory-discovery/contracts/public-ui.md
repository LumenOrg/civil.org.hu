# Public UI Contract: Civic Directory Discovery

This feature exposes browser journeys, not a public data API. The contract records the
visible routes, controls, and states that implementation and acceptance tests must keep.

## Routes

| Route | Purpose | Required behavior |
| --- | --- | --- |
| / | Homepage sentence search and results | Defaults to Organizations, All topics, Anywhere |
| /o/:slug | Organization profile | Direct load and refresh show the same public profile |
| /e/:slug | Event profile | Direct load and refresh show the same public event profile |
| Any unknown route or slug | Not found | Explain the missing page and link to discovery |

The local development and preview servers must resolve direct organization and event
profile paths. A future static host needs an equivalent application fallback before
deployment.

## Search sentence

The homepage's principal control reads as one Hungarian sentence equivalent to
"Find [organizations or events] related to [topic] in [location]." Its three choices
remain individually labeled for screen readers. The topic can be typed or filled by a
visitor-friendly suggestion. The location choice offers Anywhere, Near me, or a listed
location selected through keyboard-accessible autocomplete. The predefined, flat list
includes smaller cities and districts of larger cities with unambiguous labels; typed
text outside the list is identified before search.
The visitor can submit with the keyboard, and changing a criterion does not clear the
others unless that value no longer applies.

**Milestone A:** Only Organizations is actionable. No active Events choice or placeholder
event results are shown. A visitor can browse, search by name or topic, filter by a
listed location, and open an organization profile. Near me is unavailable until
Milestone B provides working permission and nearby filtering behavior.

**Milestone B:** Events becomes actionable and displays pre-populated event results
using the same sentence. Topic and listed-location choices apply to the selected content type.
Default event results show events dated today or later in Hungarian local time. Event
results show name, date, locality or online status, and organizer; they do not lead to
event editing or publishing. Each result links to a public event profile. Past events
remain available by direct profile address and in a Past events section on their
organizer's profile; that section is omitted when empty.

## Result and profile states

- A result card has a clear content type, accessible link or heading, and the essential
  public context described in data-model.md.
- The results view names the selected content type, announces the number of matches,
  and explains the deterministic ordering in plain language. No paid preference exists.
- An empty catalog, zero matches, and retrieval error use distinct text and actions.
  Retry preserves criteria; zero matches offers at least one way to broaden them.
- A profile shows name, summary or mission, activity areas, locality, and public contact
  channels in a consistent order. Optional missing information creates no empty heading.
- An event profile shows name, date, topic, locality or online status, and organizer,
  with optional description and contributors only when provided.
- Direct organization and event profile addresses are stable and usable without
  authentication or prior navigation.

## Accessibility and visual contract

- Target WCAG 2.2 AA. Use native form semantics and Carbon controls through normal
  composition. Each blank has a distinct accessible name and visible focus.
- Result count and state changes are announced without moving focus unexpectedly.
  The sentence remains readable and operable when it wraps on a 320 CSS-pixel viewport.
- Near me asks for location permission only after explicit selection. If permission is
  denied or unavailable, the visitor can select a listed location or Anywhere without
  losing topic and content type. The displayed approximate 25 km scope uses
  representative location points and does not claim exact organization or event distance.
- Carry the existing landing page's cream, pale, sage, dark green, and orange-focus
  design roles into Carbon tokens and surrounding layout. Validate contrast and focus
  after theming rather than assuming component defaults prove conformance.
