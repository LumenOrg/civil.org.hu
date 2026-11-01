# Public UI Contract: Civic Hub Homepage

This feature exposes browser routes and editorial links, not a public data API. This contract supersedes the homepage-results portions of `specs/001-civic-directory-discovery/contracts/public-ui.md`.

## Routes

| Route | Visible purpose | Direct-load behavior |
| --- | --- | --- |
| `/` | Hero, search card, featured organizations, upcoming events, attributed news/grants | No live result list; all sections have content or truthful empty/error states |
| `/search` | Same search card followed by live results | Defaults to organizations, empty topic, Anywhere |
| `/search?type=events&topic=...&place=...` | Search with shareable criteria | Restores visible controls and matching results after refresh |
| `/o/:slug` | Existing organization profile plus host/co-host event groups | Direct load works; upcoming and past event links are stable |
| `/e/:slug` | Existing event profile with organizer and optional co-hosts/contributors clearly distinguished | Direct load works for upcoming and past events |
| Unknown route or slug | Not found | Clear recovery link to homepage or search |

The development, preview, and eventual host must resolve direct `/search` and profile addresses through the same application fallback.

## Search URL and card

- Query keys are `type`, `topic`, and `place`. `type` is `organizations` or `events`; absent means organizations. `topic` is trimmed free text or the visitor-facing topic label; absent means all topics. `place` is a stable listed location ID or `near`; absent means Anywhere. Canonical addresses omit default values. Query values are encoded as ordinary URL parameters, not interpolated into path segments.
- Unknown `type` or location IDs use their safe defaults and a visible correction message. Empty topic is the default. An invalid typed place in the card is identified before homepage submission; it does not navigate.
- The search card has the same visible heading, sentence, labels, controls, hint, validation, and action treatment on both routes. Homepage submit with button or Enter navigates to `/search` and carries valid criteria. Results-page edits immediately update the result view and current URL without requiring another submit; they do not create one browser-history entry per keystroke. Submitting on the results page brings the visitor to the results heading without navigating again.
- The visible topic and place controls must hydrate from URL criteria and stay synchronized with URL changes, including Back/Forward, direct opening, reset/broaden actions, and refresh. Changing content type preserves topic/place when meaningful; otherwise any reset is visible.
- `place=near` carries no coordinates. A fresh direct visit or refresh with that marker shows a pending-choice state, not purported nearby results, with a separate “A helyzetem használata” action to request location again; this action remains operable even while the place control already displays Near me. The visitor can instead choose a listed place or Anywhere. A position obtained during a homepage journey may cross to results only in transient navigation state; a refresh must disregard any restored navigation state position. Permission denial/unavailability preserves other criteria and offers manual fallback. No repeated permission prompt occurs without a new visitor action.

## Hub sections and links

- Reading order is header, hero, search card, featured organizations, upcoming featured events, and news/grants. Search has the strongest action emphasis.
- Featured organization cards identify an editorial selection and include name, summary, locality, and profile link. Up to three valid references from the already-public catalog appear; a reference missing from that catalog cannot produce a card. Selection does not affect search ordering. Production unpublication must be enforced before the public catalog is created.
- Featured event cards identify an editorial selection and include title, date, place/online status, organizer, and profile link. Up to three eligible events appear soonest first. At the Hungarian day boundary, an event that became past leaves this section without a reload.
- News/grant cards show title, type, source name, publication date, and summary as attributed text, with no outbound link in this prototype. A grant card does not promise eligibility, funding, or an open deadline. Fictional examples are explicitly marked. Outbound news links require a later server-side URL validation/rendering decision.
- Missing content has a truthful section state. A catalog retrieval error is distinct from no curated matches and offers retry. If the public catalog is empty, the search card remains available.

## Results and profiles

- The existing result cards, matching rules, result-count announcement, ordering disclosure, empty states, and retry behavior apply on `/search`. No results render on `/`.
- An organization profile shows upcoming hosted/co-hosted events ascending by date and past hosted/co-hosted events descending by date, using Hungarian local day. Each item has title, date, explicit role, and event link. A record appears once even if both relationships are present; organizer takes precedence. Empty groups do not create empty headings.
- An event profile distinguishes its primary organizer, optional co-hosts, and optional contributors. Contributor status alone never implies co-hosting.
- The shared header uses the coming-soon SVG mark on all public routes. The brand link has a clear home destination name; decorative mark geometry is not redundantly announced.

## Accessibility and quality

- Use semantic landmarks and heading order. Search controls retain distinct accessible names and visible focus. Keyboard submission and result-card links work without pointer input.
- Home-to-search navigation updates the page title and moves focus to an appropriate main/heading target. Live criteria edits do not move focus; result count and loading/empty/error states are announced politely or as alerts as appropriate.
- The search card and hub sections remain usable at 320 CSS pixels without horizontal scrolling. Color contrast and focus are checked after theming. Carbon components are composed before any custom control is considered.
- Never describe fictional fixtures or editorial selections as verified real opportunities. No paid placement exists; introducing one requires explicit disclosure.
