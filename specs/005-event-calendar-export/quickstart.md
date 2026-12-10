# Quickstart: Event Calendar Export

## Prerequisites

- Node.js and pnpm versions configured for this repository.
- A browser with JavaScript enabled for the calendar control.
- The accepted package and Elastic License 2.0 decision recorded in `docs/adr/0007-event-calendar-export.md`.

## Run and validate

From the repository root:

```sh
pnpm install
pnpm dev
```

Open an event route such as `http://127.0.0.1:3001/e/kozossegi-kertnap`. On an eligible event, confirm the Hungarian calendar action opens the provider choices and that the iCalendar/download choice is available.

Run focused checks:

```sh
pnpm --filter @civilportal/portal test
pnpm --filter @civilportal/portal test:e2e
pnpm --filter @civilportal/portal typecheck
pnpm --filter @civilportal/portal build
```

## Acceptance scenarios

1. **Timed export**: Export a future timed event with an end. Verify the title, Budapest local date/time, zone, physical location or online status, description, and organizer name. Repeat with no end and verify the one-hour fallback.
2. **All-day export**: Export a single-day all-day event and a multi-day event. Inspect the downloaded `.ics` and confirm `VALUE=DATE` semantics with no clock fields. Verify the imported calendar covers the configured inclusive dates; the iCalendar `DTEND` value for an all-day span is exclusive and should be the day after the final included date.
3. **Eligibility boundary**: Verify past events have no action, while an event dated today remains eligible after its start time. Advance the browser clock across Budapest midnight and verify the action disappears within one minute.
4. **Unavailable data**: Verify missing descriptions/locations do not create fabricated details and malformed start/end values cannot produce a calendar entry.
5. **Keyboard/mobile**: Operate the control and calendar choices without a pointer, verify visible focus and sensible focus return, and check layout at 320 CSS pixels.
6. **No JavaScript**: Disable JavaScript and verify the event page's core details remain available with no broken calendar control.

The Cloudflare Worker preview should also be attempted using the repository's existing preview procedure. If the known vinext action-owner manifest failure still blocks Miniflare startup, record it as an environment/framework blocker rather than treating a passing local Next.js test as Worker validation.
