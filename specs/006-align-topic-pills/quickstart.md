# Quickstart: Align Topic Pills

## Prerequisites

Use the repository's configured Node.js and pnpm versions. Install existing dependencies with `pnpm install` if needed. No new package, account, or service is required.

## Run the portal

From the repository root:

```sh
pnpm dev
```

Open these existing examples:

- Event profile with two labels: `http://127.0.0.1:3001/e/online-tanulokor`
- Organization profile with two labels: `http://127.0.0.1:3001/o/nyitott-tanulas-muhely`
- Organization profile with ordinary contact and event lists: `http://127.0.0.1:3001/o/kisteleki-kertbarat-kor`
- Event and organization result cards: `http://127.0.0.1:3001/search` (switch the content type to inspect each kind)

## Acceptance checks

1. At desktop width, compare the topic and activity pills on both profile types. The first pill starts at the same left content edge as the section heading; adjacent pills share a top alignment and height.
2. Repeat at 320 CSS pixels. Long labels may wrap into additional rows, but remain readable, evenly spaced, and within the page width.
3. Compare profile pills with the corresponding result-card pills. Their small green presentation and text treatment match.
4. Check a single-label example such as `/o/angyalfoldi-kulturter` and an ordinary contact or participant list. The pill has no stray offset; ordinary lists retain their expected indentation and item spacing.
5. Inspect the accessibility tree or DOM. Label groups remain lists with list items, and descriptive pills do not appear in the tab order as controls.

## Project checks

```sh
pnpm --filter @civilportal/portal test
pnpm --filter @civilportal/portal test:e2e
pnpm --filter @civilportal/portal typecheck
pnpm --filter @civilportal/portal build
```

The browser suite should include focused geometry assertions for the reported offset and run against a production preview. Record any environment or framework build blocker separately from the rendered-layout result. No lint script is currently defined for the portal.
