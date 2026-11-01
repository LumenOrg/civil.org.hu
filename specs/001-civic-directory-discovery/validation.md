# Discovery prototype validation

Checks here describe the local implementation only. Visitor studies, hosted-pilot
performance, and manual assistive-technology review remain separate gates.

## Milestone A, organization browse/profile

- T007 browser test first failed because the organization link was absent.
- After implementation, `pnpm --filter @civilportal/portal typecheck` passed.
- The two `browse.spec.ts` Playwright checks passed in local Chromium: anonymous browse,
  direct organization URL, missing optional mission, and unknown slug.
- The local app build passed during foundation setup. Carbon Sass emitted dependency
  deprecation warnings; the build completed.

## Milestone A, sentence search

- T014 unit tests first failed because the search module was absent. T015 browser test
  first failed because the search sentence was absent.
- Organization search tests now cover name/summary/mission/activity matching,
  case/accent handling, exact location ID, ordering, and no matches.
- Local Chromium checks now cover topic and location autocomplete, an unsupported
  location entry, preserved criteria, no matches, empty catalog, retryable load error,
  and ranking disclosure. Near me and Events remain unavailable at this milestone.
- `pnpm --filter @civilportal/portal test` passed (5 unit tests), local Playwright
  passed (7 browser tests), typecheck passed, and build passed. Retry was checked
  through an intercepted local catalog-module failure followed by a successful reload.

## Milestone B, events and nearby search

- T021 unit tests first failed because event filtering and distance modules were absent.
  T022 browser test first timed out on the still-disabled Events choice.
- Event fixtures are fictional and dated relative to the local demo clock. Search
  excludes past events by default; direct event URLs and organizer-profile links keep
  them available.
- `pnpm --filter @civilportal/portal test` passed (11 unit tests), and the seven event
  Playwright checks passed in local Chromium. They cover event criteria, direct and
  unknown event URLs, past events, online-only Anywhere behavior, empty and failed
  collections, and granted/denied Near me journeys. Typecheck passed.

## Complete local verification

- `pnpm install` completed for the two-workspace setup; a subsequent `pnpm install --offline`
  completed without downloads. `pnpm --filter @civilportal/portal dev` served the app through
  Playwright's local web-server fixture at `127.0.0.1:4173`.
- `pnpm --filter @civilportal/portal typecheck` passed; `test` passed 11 unit tests;
  `build` passed; `test:e2e` passed 22 Chromium tests. `pnpm exec changeset status`
  reports a patch version for the private app. `git diff --check` passed.
- Direct-load checks opened all six seeded organization profiles and all six seeded
  event profiles in separate fresh browser contexts (6/6 and 6/6). Tests also cover
  unknown slugs, editable search criteria, both content types, topic and listed-place
  autocomplete, permission denial/grant, nearby filtering, and distinct empty,
  no-match, and load-error states.
- Browser checks passed for skip-link focus, keyboard selection from the place list,
  visible result feedback, no horizontal overflow at 320 CSS pixels, and axe WCAG
  tag checks on the homepage and one profile of each type. The default desktop
  Chromium viewport was 1280 by 720 CSS pixels. Automated checks are a subset of
  accessibility review; no WCAG 2.2 AA conformance claim is made.
- The local timing test generated 100 organization and 100 future-event entries by
  repeating the six fictional fixture shapes with unique IDs. In one 50-run
  in-process Node.js run, organization filtering measured median 1.43 ms and p95
  4.22 ms; event filtering measured median 0.89 ms and p95 1.22 ms. This excludes
  rendering, network, and hosted pilot conditions.

## Success-criteria status

| Criterion | Evidence and status |
| --- | --- |
| SC-001 | Unverified visitor outcome. Protocol: 10 or more first-time intended-audience visitors, seeded organization/profile target, no help, under two minutes. Successful/total: 0/0; elapsed times: not recorded. |
| SC-002 name | Unverified visitor outcome. Protocol: 10 or more intended-audience visitors, seeded name target, under one minute. Successful/total: 0/0; elapsed times: not recorded. Automated name matching passed. |
| SC-002 activity | Unverified visitor outcome. Protocol: 10 or more intended-audience visitors, seeded activity target, under one minute. Successful/total: 0/0; elapsed times: not recorded. Automated topic filtering passed. |
| SC-003 | Verified locally: 6/6 seeded organization direct URLs opened in fresh Chromium contexts. |
| SC-004 | Partially verified by automated keyboard checks; the complete manual keyboard-only task run remains unverified. |
| SC-005 | Unverified. Two representative screen-reader/browser setups and their spoken announcements have not been run. |
| SC-006 | Automated 320 CSS-pixel and default desktop Chromium checks passed for homepage and both profile types; manual readability and operability review remains unverified. |
| SC-007 | Automated zero-match, empty-collection, load-error, retry, and revision-guidance checks passed; broader acceptance review remains open. |
| SC-008 | Unverified visitor outcome. Protocol: 10 or more intended-audience visitors, event/topic/listed-place target without location permission, under two minutes. Successful/total: 0/0; elapsed times: not recorded. Automated journey passed. |
| SC-009 | Unverified until normal hosted-pilot access is measured before launch. The local filter timings above do not establish the three-second user-facing threshold. |
| SC-010 | Verified locally: 6/6 seeded event direct URLs opened in fresh Chromium contexts. |

For SC-001, each SC-002 measure, and SC-008, vary targets across at least two
topics and two listed places as specified in `spec.md`; run SC-001 first for each
participant. Record each task, target, outcome, and elapsed time before computing
success rates.

## Scope and dependency review

- The root `package.json` retains the existing coming-soon deployment commands.
  `public/index.html` and `wrangler.jsonc` have no working-tree changes, so the
  current deployment still serves the temporary page. The prototype is local only.
- The app has one private workspace package. Its runtime dependencies are Carbon
  React, React, React DOM, and React Router. Sass, Vite, tests, axe, TypeScript,
  and Changesets are development tools. The unused direct `@carbon/styles`
  dependency was removed. No backend, search provider, credentials, release
  pipeline, or publishing command was added.
- Changesets is configured to version private packages without tagging them;
  `baseBranch` remains `master` per the planning artifact's remote-default decision.
  Two patch entries describe the organization and event increments.
- The build emits Sass deprecation warnings from Carbon dependencies. It succeeds;
  the generated stylesheet is about 1.22 MB before gzip. A later performance pass
  should examine component-level Carbon styles and actual browser loading before
  a hosted pilot. IBM Plex webfont emission is disabled so the local build does not
  retain unresolved font URLs; the app uses the coming-soon page's system-font stack.
- Manual keyboard and two screen-reader/browser journeys in `quickstart.md` are the
  remaining T035 gate. Record actual setups, announcements, focus behavior, and any
  WCAG 2.2 AA gaps before marking that task complete.
