# Data Model: Event Calendar Export

## Existing Event

The existing event remains the canonical source record. Its current fields and route identity are unchanged; two optional fields extend it:

| Field | Type | Meaning and validation |
|-------|------|------------------------|
| `start` | `string` | Required. For a timed event, an ISO-8601 timestamp with an explicit offset/UTC marker. For an all-day event, an ISO calendar date in `YYYY-MM-DD` form. Must represent a valid date/time. |
| `allDay` | `boolean \| undefined` | Optional. `true` means date-only all-day semantics. Missing or `false` means timed semantics, preserving current records. |
| `end` | `string \| undefined` | Optional. For timed events, an ISO-8601 timestamp later than `start`. For all-day events, an ISO calendar date on or after `start`; it is the final included calendar day. When omitted, timed export uses the documented one-hour duration and all-day export is one day. |

Other existing fields used when preparing the export:

| Field | Export use |
|-------|------------|
| `name` | Calendar title; required and non-empty. |
| `description` | Optional factual event description; omitted when unavailable. |
| `locationId` | Resolve the visitor-facing physical location label when present. |
| `online` | For online-only events, add an “Online esemény” fact to the description instead of sending “Online” as a package location. |
| `organizerId` | Resolve the organizer's public organization name and include it in description metadata. Do not invent an email address. |

### Event validity and date eligibility

- Timed `start` and `end` values must parse as timestamps; if an optional end is invalid or not later than the start, do not produce a calendar entry.
- All-day dates must match `YYYY-MM-DD` and form a valid calendar date. A supplied end must not precede the start.
- Invalid/missing starts and invalid ends do not expose a broken control or generate an entry.
- Eligibility compares the event's local Hungarian calendar date with today's `Europe/Budapest` date. The event is eligible when its start date is today or later; event time-of-day does not affect eligibility.
- All-day date values remain dates and must not be converted into clock times.

## Prepared Calendar Entry

This is a transient view of an event, not a stored entity.

| Property | Timed event | All-day event |
|----------|-------------|---------------|
| Title | Required event name | Required event name |
| Start | Hungarian local date and time | Start calendar date only |
| End | Existing end, or start plus one hour; converted to Hungarian local date and time | Optional final included date; no clock time |
| Time zone | `Europe/Budapest` | Omitted |
| Location | Known physical location label, if any | Known physical location label, if any |
| Description | Existing description and available factual metadata | Existing description and available factual metadata |
| Organizer | Known organization name in description metadata | Known organization name in description metadata |

Unavailable optional details are omitted. The organizer's email is not fabricated; organizer name is represented as description metadata to avoid the package's invitation-style organizer behavior.
