# Implementation Plan: Event Calendar Export

**Branch**: `005-event-calendar-export` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/005-event-calendar-export/spec.md`

## Summary

Add a client-only `add-to-calendar-button` control to eligible event detail pages. Prepare a validated calendar entry from the existing event, organization, and location catalog; pass timed events in the `Europe/Budapest` zone and all-day events without clock values. Keep eligibility based on the Hungarian local date and remove the action at the next local midnight. Existing event URLs and server-rendered event details remain unchanged.

## Technical Context

**Language/Version**: TypeScript 6.0.3, React 19.3.1, Next.js 16.5.1 (Pages Router)

**Primary Dependencies**: `add-to-calendar-button` 3.7.0 (the user accepts its Elastic License 2.0 for this use), existing `@carbon/react`

**Storage**: N/A; use the in-memory static catalog and do not persist visitor or event changes.

**Testing**: Vitest for pure event/calendar mapping and date-boundary rules; Playwright for event-page visibility, calendar choices, download contents, keyboard interaction, and responsive behavior.

**Target Platform**: Client browsers on the Next.js Pages Router application; production build remains vinext/Cloudflare Workers.

**Project Type**: Web application

**Performance Goals**: Do not block or delay server-rendered event details; load the calendar web component only for eligible event pages in the browser.

**Constraints**: Preserve current timed event records and routes; date eligibility uses `Europe/Budapest`; today remains eligible regardless of start time; client-side control is absent when JavaScript is unavailable; no recurrence, account, or event persistence.

**Scale/Scope**: One event-detail action, optional event all-day/end fields, focused unit and browser tests, and a short ADR for the Carbon/package integration exception.

## Constitution Check

### Before Phase 0

- **MVP boundary — PASS**: This adds one export action to existing event profiles. It does not add accounts, recurring events, RSVP, editing, or a new backend.
- **Accessible civic utility — PASS WITH VERIFICATION**: Use the package's keyboard-capable choices and Hungarian labels; verify keyboard, focus, assistive-technology semantics, and narrow-screen behavior in browser tests rather than relying solely on vendor claims.
- **Narrow, sustainable architecture — PASS**: The requested package supplies provider links and calendar-file generation without maintaining format-specific integrations. The user accepts its Elastic License 2.0 for this use; record that decision in the required ADR.
- **Reproducible delivery — PASS WITH VERIFICATION**: Keep event conversion deterministic and test calendar-file contents, date-only behavior, and the production build. Attempt the existing Cloudflare Worker preview path and report its known vinext manifest blocker separately if still present.
- **Carbon-first UI — DOCUMENTED EXCEPTION REQUIRED**: Carbon remains the surrounding page and layout system, but its components do not provide calendar provider links or calendar-file generation. Use the explicitly requested package for this specialized control, avoid inventing a parallel custom chooser, and add an ADR explaining the product-specific exception before implementation is considered complete.

No backend contract or deployment resource is introduced. There are no unresolved product requirements from the feature specification.

## Design Decisions

1. **Keep the control client-only.** Load the package in a client-only component so the app does not import browser-only behavior during server rendering and the control is absent without JavaScript, as required.
2. **Preserve existing timed data.** Existing `start` values remain ISO timestamps. Add optional `allDay` and `end` fields. For timed events, `end` is an ISO timestamp; for all-day events, `start` and optional `end` are ISO calendar dates (`YYYY-MM-DD`). An absent `allDay` means timed.
3. **Use one-hour duration for timed events without an end.** Compute the fallback end instant one hour after the start, then format both instants in `Europe/Budapest` for the calendar component.
4. **Represent online status without triggering browser-time conversion.** The package documents special handling when its `location` is set to “Online”. Leave the physical `location` unset for online-only events and include the factual online status in the description instead.
5. **Represent organizer as description metadata.** The package's `organizer` option changes iCalendar handling to an invitation flow and expects name/email semantics. Put the organizer's known name in the description instead; do not invent or expose an email address.
6. **Use the package's provider choices and Hungarian localization.** Offer Apple, Google, Outlook.com, Microsoft 365, Yahoo, and iCalendar/download options. Prefer the package's Hungarian language support and customize labels only where its translation does not meet the UI contract.
7. **Re-evaluate eligibility at the Hungarian date boundary.** Compare the event's calendar date with the current Hungarian date; keep today eligible. Schedule a boundary update using the existing Hungarian-date helper rather than polling continuously.

## Project Structure

### Documentation (this feature)

```text
specs/005-event-calendar-export/
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   └── calendar-export.md
├── quickstart.md
└── tasks.md
```

### Source Code (repository root)

```text
apps/portal/
├── pages/e/[slug].tsx                 # Existing event detail route
├── src/
│   ├── components/                    # Client-only calendar export control
│   ├── domain/event.ts                # Event fields and Hungarian date helpers
│   ├── catalog/loadCatalog.ts         # Event date/end validation
│   └── ...                            # Existing catalog and styles
└── tests/                              # Existing Playwright event journey tests
```

Expected focused tests include pure mapping/date tests under `src/` and browser assertions in `tests/events.spec.ts` (or a closely related existing test file). The exact component/module names are implementation details.

**Structure Decision**: Extend the existing single `apps/portal` Next.js Pages Router application. Keep mapping logic in the domain layer and render the vendor web component through a small client-only component; no new application, server endpoint, or storage is needed.

## Post-Design Constitution Check

- The data model is additive and leaves existing timed catalog fixtures valid without migration.
- The UI contract keeps primary event details server-rendered and makes calendar export an optional client enhancement.
- Calendar semantics, unavailable metadata, and the vendor's invitation behavior are explicitly addressed in the data model and contract.
- The user's acceptance of the package's license and the Carbon exception must be recorded in a dated ADR in `docs/adr/` before implementation completion.
- No other constitution exception or complexity is introduced.

## Complexity Tracking

| Exception | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|--------------------------------------|
| Specialized calendar web component instead of a Carbon-only control | The requested feature needs provider-specific deep links and valid downloadable calendar files, which a Carbon button does not generate. | A Carbon button around a bespoke provider chooser and calendar serializer duplicates the exact complex functionality the user selected the package to supply. The component remains client-only and must be documented in an ADR. |
