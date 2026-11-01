# Quickstart and Validation: Civic Directory Discovery

This guide describes the commands and acceptance checks the implementation must make
available. The portal app has not been implemented by the planning workflow.

## Prerequisites and local run

- Node.js 22.12 or newer and pnpm.
- No Supabase project, Algolia account, credentials, or cloud configuration.
- Run from the repository root after the portal app is implemented:

```sh
pnpm install
pnpm --filter @civilportal/portal dev
```

Open the local address printed by the dev server. The existing root coming-soon page
and its deploy configuration remain separate from this local prototype.

## Automated checks

The implementation must provide these scripts for the portal package:

```sh
pnpm --filter @civilportal/portal typecheck
pnpm --filter @civilportal/portal test
pnpm --filter @civilportal/portal build
pnpm --filter @civilportal/portal test:e2e
```

Unit tests cover the search rules and edge states in [data-model.md](data-model.md).
Browser tests cover the route and UI contract in [contracts/public-ui.md](contracts/public-ui.md),
including direct profile loads, criteria changes, and accessible result feedback.
The e2e suite includes automated accessibility checks; manual checks remain required.

## Milestone A: organization journey

1. On the homepage, confirm the sentence defaults to Organizations, All topics, Anywhere,
   and returns the fictional organizations without a login prompt. Confirm Near me is
   unavailable in this increment.
2. Search a known organization by name, then choose an activity suggestion and a
   listed location through autocomplete. Confirm the matches and the visible criteria
   change as expected. Check that a smaller city and a large-city district can be
   selected, and that text outside the list is identified before search.
3. Open an organization profile. Copy its address into a new session and refresh it;
   the same profile must appear. Try an unknown slug and confirm the not-found route.
4. Enter a topic with no matches; confirm the no-results state and revision guidance.
   Confirm an empty organization catalog has different guidance. The automated failure
   test must separately confirm an error and retry action.
5. Compare the prototype with public/index.html for palette, spacing, rounded surfaces,
   and focus treatment. Check contrast after the Carbon theme override.

Milestone A is demonstrable at this point. Events and Near me remain unavailable until
the next increment, and the full current feature specification is not yet complete.

## Milestone B: complete current discovery feature

1. Select Events and confirm only pre-populated events dated today or later appear by
   default. Confirm a seeded past event still opens at its direct address and appears
   in the Past events section of its organizer's profile.
2. Apply topic and listed-location choices and check the event name, date, locality or
   online status, and organizer. Open an event profile, copy its address into a new session,
   and refresh it; the same event must appear. Try an unknown event slug and confirm
   the not-found route. Switch back to Organizations while retaining valid criteria.
3. Choose Near me. Confirm the displayed approximate 25 km scope based on representative
   locations and that the permission prompt appears only after that choice. Deny
   permission; select a listed location or Anywhere and complete a search. Repeat with
   permission granted and verify nearby filtering.
4. Confirm an online-only event without a locality appears under Anywhere but not a
   geographically narrowed result.
5. Confirm an empty event catalog has guidance distinct from zero matches and a
   retrieval failure.

## Accessibility and outcome review

- Complete all primary journeys, including both profile types and location autocomplete,
  using only the keyboard. Inspect visible focus, logical order, no traps, and the
  sentence when it wraps at 320 CSS pixels.
- Repeat with two representative screen-reader/browser setups. Record their names and
  whether labels, choices, result counts, empty states, and errors were announced.
- Run automated accessibility checks and manually review the relevant WCAG 2.2 AA
  criteria. Do not claim conformance solely from Carbon components or automation.
- For SC-001, both name and activity-area parts of SC-002, and SC-008, use the visitor
  protocol in [spec.md](spec.md). Record tasks, targets, completion times, and
  successful/total counts; mark any unrun criterion unverified.
- Run the local timing check with at least 100 organization and 100 event test entries
  and record its conditions and results. Mark SC-009 unverified until response times
  are measured under normal hosted-pilot access conditions before launch.

Record actual results and any unmet criteria. This guide is a validation plan, not a
claim that implementation or testing has already occurred.
