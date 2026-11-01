# Data Model: Civic Directory Discovery

This is the public data shape for a local prototype. It is not a database schema.
The first increment needs organizations, topics, and locations; the event shape is added
only when event results are implemented.

## Organization

| Field | Meaning | Rule |
| --- | --- | --- |
| id | Stable fixture identity | Unique and unchanged across edits |
| slug | Public profile path segment | Unique, readable, stable, and URL-safe |
| name | Public organization name | Required and non-empty |
| summary | Short result-card description | Required and non-empty |
| mission | Longer profile description | Optional; do not show an empty section |
| activityAreaIds | Public areas of activity | At least one valid topic ID |
| locationId | Primary locality | Required and references a known predefined location |
| contact | Public email, phone, or website | At least one valid channel for a published profile |

Fixtures MUST be fictional or explicitly approved for public use. They MUST not contain
verification files, private contact details, or unproven claims of independent review.
Result cards use name, summary, activity labels, and locality; the profile adds mission
and available contact channels. Broken contact values are rejected during fixture
validation rather than shown as links.

## Event (second local-data increment)

| Field | Meaning | Rule |
| --- | --- | --- |
| id | Stable fixture identity | Unique |
| slug | Public event path segment | Unique, readable, stable, and URL-safe |
| name | Public event title | Required and non-empty |
| description | Additional event detail | Optional; do not show an empty section |
| topicIds | Public subject labels | At least one valid topic ID |
| start | Event date and time | Required, unambiguous display in Hungarian local time |
| locationId | Physical locality, if any | Required for place-bound events |
| online | Whether attendance is online | Distinguishes online-only results |
| organizerId | Organizing organization | References a known organization |
| contributorIds | Contributing organizations | Optional references to known organizations |

The initial feature displays event result entries and direct public event profiles; it
has no event mutation flow. Online-only events without a locality appear under Anywhere,
not under a selected location or Near me. The displayed event identifies its organizer, and optional
contributors link to their organization profiles when present.
Default event results include events whose Hungarian local calendar date is today or
later. Past events stay in the catalog for direct profile access and links from their
organizer's profile. Date-boundary tests use a fixed current date.

## Topic and Location

**Topic** has a stable ID and a Hungarian, community-oriented label. Selectable
suggestions use these labels; free-text input may match public names, summaries, missions,
and labels after case and accent normalization. Internal IDs are never shown as labels.

**Location** is one entry in a predefined flat list. Each entry has a stable
`locationId`, an unambiguous Hungarian display label, and a representative center
point. IDs can represent both smaller cities and districts of larger cities, including
Budapest districts, without a hierarchical location model. Manual selection uses
autocomplete suggestions and accepts only a listed location. A selected-location
search matches its exact `locationId`. Near me compares the visitor's transient
position to representative points within the displayed 25 km prototype distance.
This is approximate locality discovery, so the interface must explain the approximation
and must not claim address-level accuracy.

## Search Criteria and Derived States

**Search criteria** contain a content type (Organizations or Events), a topic value
(blank or All means no topic restriction), and one geographic scope: Anywhere, a selected
`locationId`, or Near me. Near me adds a transient granted position for the current search.
The position is not part of a public profile or shareable URL.

Search results are derived from the catalog and criteria. They are never edited or
stored as canonical content. Ordering is deterministic: exact name match first where
applicable, then Hungarian alphabetical order, with stable ID as a final tie-breaker.
The results view explains this ordering.

The user-facing loading outcome is one of:

| State | Trigger | Visitor feedback |
| --- | --- | --- |
| Ready | Matching entries exist | Count and result entries |
| Empty collection | Selected content type has no entries | Catalog-empty explanation |
| No matches | Catalog loaded but criteria match nothing | Suggestions to broaden criteria |
| Retrieval error | Catalog could not be loaded | Error and retry, criteria preserved |
| Not found | Profile slug is unknown | Not-found page and route to discovery |

Location permission has a separate transient state: not requested, granted, denied, or
unavailable. Denied and unavailable lead to a listed location or Anywhere. Permission
is requested only after an explicit Near me choice and is not repeatedly requested on
every search change.
