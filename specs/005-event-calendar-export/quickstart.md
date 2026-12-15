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

Run the browser suite against the local Cloudflare Worker preview with `PORTAL_PREVIEW=worker pnpm --filter @civilportal/portal test:e2e`. The default command uses the native Next.js production preview. These local checks do not constitute a live deployment or manual assistive-technology validation.

## Validation record (2026-12-10)

- `pnpm --filter @civilportal/portal test`: 44 tests passed in 13 files. The added all-day fixture exposed two organization-role tests that selected records by array position; those tests now select fixtures by ID.
- `pnpm --filter @civilportal/portal typecheck`: passed.
- `pnpm --filter @civilportal/portal exec vinext check`: 100% compatible, 10 supported checks, no reported issues.
- `pnpm --filter @civilportal/portal test:e2e`: 29 browser tests passed against a local Next.js production preview built with `next build --webpack`. This includes timed and all-day `.ics` content, eligibility at Hungarian midnight, keyboard operation, axe audits, and 320 CSS pixel layout.
- `pnpm --filter @civilportal/portal build`: blocked during its default Turbopack step. The Sass CSS loader could not bind a local port (`Operation not permitted`, `theme.scss.css`). The same error occurred when Playwright tried to start its default Turbopack build, including an elevated retry. `pnpm --filter @civilportal/portal exec next build --webpack` passed with Sass deprecation warnings from Carbon dependencies. `pnpm --filter @civilportal/portal build:vinext` also passed.
- `pnpm --filter @civilportal/portal start:vinext -- --port 4174`: Worker preview failed at Miniflare startup with `Module not found: file:///bundle/__vinext_action_owner_manifest.js`, matching the previously documented vinext blocker. Worker HTTP routes could not be checked.
- `pnpm --filter @civilportal/portal exec vinext-cloudflare deploy --dry-run`: passed; the command reported that no build or deployment was performed. No live deployment was attempted.
- No lint script or lint configuration is present in `apps/portal/package.json`.

### Manual acceptance still required

- **T018 / SC-005**: Recruit 10 representative visitors. Give each a future event page and ask them to export it to a calendar without coaching. Time each attempt from page open to completed export; record device, success, elapsed seconds, and any obstacle. The target is at least 9 successful exports in under 60 seconds. Also record the screen reader/browser used, and the observed keyboard and spoken-label behavior at desktop and 320 CSS pixels. No participant or screen-reader result has been supplied yet.
- **T019 / SC-008**: Import a downloaded timed and all-day `.ics` into Google Calendar. Record the calendar used, observed title, Budapest time or exact all-day span, location or online status, description, and any discrepancy. Automated `.ics` assertions passed, but no real Google Calendar import result has been supplied yet.

## Calendar accessibility follow-up (2026-12-15)

- The installed `add-to-calendar-button` date style does not render the `.atcb-icon-trigger` selector used by the earlier test. Visual inspection and semantic browser checks found the trigger and menu visible, within a 320 CSS pixel viewport, with no horizontal overflow. The updated test also verifies 44 CSS pixel minimum control heights, Hungarian labels, keyboard operation, and axe audits.
- Removing the focus workaround exposed a real defect: focus fell back to the page body after a keyboard-initiated iCalendar download. The scoped workaround now observes the component's [documented `atcb-last-event` attribute](https://add-to-calendar-button.com/advanced-use) and focuses its host after keyboard-driven close or export; the test verifies focus after Escape and after download.
- `pnpm --filter @civilportal/portal test:e2e`: 40 browser tests passed against the native Next.js production preview. `PORTAL_PREVIEW=worker pnpm --filter @civilportal/portal test:e2e`: 40 passed against the local Cloudflare Worker preview. Both commands built their respective production bundles before testing.
- `pnpm --filter @civilportal/portal typecheck`: passed. `pnpm --filter @civilportal/portal test`: 49 tests passed in 15 files. Live deployment, manual screen-reader testing, and real calendar import remain unverified.
