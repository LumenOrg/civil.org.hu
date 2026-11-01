# Data Model: Civic Hub Homepage

This design describes the local public projection and browser state for this feature. It does not introduce a production database schema.

## Existing public entities

### Organization

`Organization` retains its current ID, slug, name, summary, mission, activity area IDs, location ID, and public contact channels. IDs and slugs remain unique. A public organization may be referenced by an editorial featured selection and by events as organizer, co-host, or contributor. The fixture-only catalog is treated as an already-public input. It has no publication status field and cannot prove unpublication; a production server must filter before creating the public projection.

### Event

`Event` retains its ID, slug, name, topic IDs, start instant, location/online status, and `organizerId`. Add optional `coHostIds` while retaining optional `contributorIds` with its broader meaning. All referenced IDs must identify public organizations; co-host IDs must be unique and should exclude the organizer ID. Profile grouping still deduplicates defensively and gives organizer precedence if malformed or legacy data repeats the ID. Physical events require a valid location; online-only events may have none.

An event is **upcoming** when its start's Hungarian local calendar date is today or later, matching existing default search behavior. It becomes **past** after the Hungarian date changes. Upcoming profile events sort by ascending start, past by descending start. Featured events use the same upcoming rule and sort by ascending start. Direct event profiles remain accessible when past.

## New editorial entities

### Featured selection

Two ordered editorial ID lists identify up to three organizations and up to three events. Selections are references, not a property of an organization/event and not a search ranking signal. Resolution rules:

1. Look up each ID in the already-public catalog and ignore missing or repeated IDs; removing a record from that catalog removes its featured card even if the editorial ID remains.
2. For events, include only events upcoming under the Hungarian local date.
3. Cap each section at three; order eligible events by soonest start.
4. Distinguish catalog-load error from a successfully loaded but empty eligible section.

### News or grant item

| Field | Validation and meaning |
| --- | --- |
| `id` | Unique stable editorial identifier |
| `kind` | `news` or `grant`; controls the visible item label |
| `title` | Required, non-empty public headline |
| `source` | Required, non-empty publisher/issuing source name |
| `publishedAt` | Valid publication date; displayed in Hungarian format |
| `summary` | Required, concise editorial explanation |

Show up to three manually selected items as attributed text. These records have no destination URL in this feature. A grant item is informational content; it does not assert current eligibility, an open deadline, application status, or award. Invented prototype items must say they are examples. Missing content produces a truthful section state. Outbound links, RSS feed metadata, and ingestion state are outside this model.

## Search state

`SearchCriteria` contains `type` (`organizations` or `events`), `topic` (free text or a suggested visitor-facing label), and `place` (`anywhere`, a known location ID, or `near`). Defaults are organizations, empty topic, and Anywhere. The result-page URL carries these values except precise position. Topic is trimmed for navigation; existing search normalization determines matching. Unknown type/place values are corrected to defaults with visible feedback. The search card's displayed values must always agree with criteria used for results.

`nearPosition` is optional transient browser state, never persisted in a shareable address. `place=near` without a position is an unresolved state: show a fresh explicit location action or a manual fallback, not a nearby result list. The current permission state and stale-request guard remain local to the journey. A successful home submission may carry the position to results through transient navigation state.

## Relationships and derived views

- An organization hosts an event when `event.organizerId` equals its ID.
- An organization co-hosts an event when its ID appears in `event.coHostIds`.
- An organization merely contributing to an event is not listed as a host unless one of those two relationships also exists.
- The organization event view joins public events on those two relationships, deduplicates by event ID, assigns host/co-host role, then groups and sorts by Hungarian local date.
- A featured organization/event card links to the same stable profile as a search result; news/grant items display source attribution without a link.
