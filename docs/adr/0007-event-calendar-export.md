# 0007: Event Calendar Export Integration

**Status**: Accepted

**Date**: 2026-12-10

**Context**: Future event profiles need provider links and downloadable calendar files, including timed events in Europe/Budapest and date-only all-day events.

**Decision**: Use `add-to-calendar-button` 3.7.0 as a client-only control on event profiles. The user accepts its Elastic License 2.0 for this use. Keep Carbon as the default UI system, with this specialized calendar interaction as a documented exception. Put the organizer's known name in the event description rather than using the package's invitation-style organizer field.

**Main reason or tradeoff**: The package provides provider-specific calendar links and iCalendar generation without a bespoke serializer. The tradeoffs are a third-party component, a non-permissive package license, and browser-only behavior; keep event details server-rendered and verify keyboard, assistive-technology, and calendar-file behavior.
