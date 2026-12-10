# Phase 1 Data Model

This feature adds no persistent entities. It reuses the existing fixture-backed domain model and keeps all records rebuildable from catalog files.

## Organization

- `id`: stable internal identifier
- `slug`: public direct-link identifier
- `name`: public Hungarian name
- `summary`: required public summary
- `mission`: optional public mission
- `activityAreaIds`: topic identifiers
- `locationId`: stable location identifier
- `contact`: public email, phone, or website channels

**Validation**:
- Slug is unique and URL-safe.
- Name and summary are present.
- Location exists in the predefined location catalog.
- Activity areas exist in the topic catalog.
- Contact channels are public and valid for their channel type.

## Event

- `id`: stable internal identifier
- `slug`: public direct-link identifier
- `name`: public Hungarian name
- `description`: optional public description
- `topicIds`: topic identifiers
- `start`: ISO timestamp
- `locationId`: optional stable location identifier
- `online`: true when no physical location claim is intended
- `organizerId`: organization identifier
- `coHostIds`: optional organization identifiers
- `contributorIds`: optional organization identifiers

**Validation**:
- Slug is unique and URL-safe.
- Name and start timestamp are present.
- Organizer exists.
- Each co-host/contributor exists when present.
- If `online` is false and no location is present, the record is invalid or requires correction.

## Location

- `id`: stable national or district identifier
- `label`: visitor-facing name
- `representative coordinates`: approximate point for nearby filtering

The precise organization or event coordinates are not exposed or persisted.

## Topic

- `id`: stable activity/topic identifier
- `label`: Hungarian visitor-facing label

## Search Criteria

- `type`: `organizations` or `events`
- `topic`: free text or topic label
- `place`: `anywhere`, `near`, or a stable location ID

**State rules**:
- Default: organizations, empty topic, anywhere.
- Invalid content type or place is corrected to an allowed default.
- Criteria that remain meaningful are preserved when content type changes.
- A nearby choice has transient position state only; coordinates do not enter URL or browser storage.

## Featured Selection

- `organizationIds`: curated public organization identifiers
- `eventIds`: curated public event identifiers
- `news`: attributed news/grant records

Missing or ineligible selections resolve to omitted or empty section states.

## News or Grant Item

- `kind`: news or grant
- `title`: public title
- `source`: attribution
- `publishedAt`: publication date
- `summary`: brief public summary
- `fictional-example label`: retained in presentation
