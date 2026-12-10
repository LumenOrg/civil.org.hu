# Public Route and Search Contracts

## `/`

**Contract**:
- HTTP 200 in the production build and Workers preview.
- Renders a Hungarian page with the primary navigation, homepage search entry, featured organizations, upcoming featured events, attributed news/grants, and browse links.
- Does not render live results.
- Default metadata includes `noindex, nofollow` while the fixture catalog is fictional.

**Search handoff**:
- Submitting the search navigates to `/search` with only applicable `type`, `topic`, and `place` parameters.

## `/search`

**Contract**:
- HTTP 200 for valid and invalid query variants.
- Restores `type`, `topic`, and `place` from the URL.
- Defaults invalid values to organizations/empty topic/anywhere and explains correction.
- Preserves applicable criteria on in-place updates.
- Uses no repeated history entries for each live refinement.
- Supports browser Back and Forward.
- Never adds precise coordinates to the URL or browser storage.
- Distinguishes loading, no matches, empty catalog, invalid criteria, and retrieval failure.
- Metadata is `noindex, nofollow`.

**Query parameters**:

| Parameter | Allowed values | Default |
| --- | --- | --- |
| `type` | `organizations`, `events` | `organizations` |
| `topic` | Free text or visitor-facing topic | empty |
| `place` | `anywhere`, `near`, known location ID | `anywhere` |

## `/o/[slug]`

**Contract**:
- A known fixture slug renders organization name, summary, mission when present, activities, location, contact channels, and host/co-host event history.
- A known slug opens successfully on direct load and refresh.
- An unknown slug renders useful not-found content and a route back to discovery.
- Metadata and primary content appear in initial HTML.
- The route is `noindex, nofollow` while fixture-backed.

## `/e/[slug]`

**Contract**:
- A known fixture slug renders event name, date, topic, location or online status, organizer, co-hosts, and contributors when present.
- A known slug opens successfully on direct load and refresh.
- An unknown slug renders useful not-found content and a route back to discovery.
- Metadata and primary content appear in initial HTML.
- The route is `noindex, nofollow` while fixture-backed.

## Unknown routes

**Contract**:
- Unknown application routes use a useful Hungarian not-found view.
- A recovery link returns to `/`.
