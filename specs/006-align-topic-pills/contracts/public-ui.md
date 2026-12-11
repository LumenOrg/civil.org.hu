# Public UI Contract: Topic and Activity Pills

## Surfaces

- Event profiles at `/e/:slug` and event result cards.
- Organization profiles at `/o/:slug` and organization result cards.

No public route, API, or data contract changes.

## Presentation

- Each surface uses the existing small green Carbon pill presentation for topic or activity-area labels.
- Pills are grouped in source order. The group has no unintended leading indentation. Pills sharing a row align vertically; later pills receive no extra top margin or differing line height.
- The group wraps within the available content width, including at 320 CSS pixels. Long labels remain readable and do not overlap neighboring pills or create horizontal page overflow.
- A one-pill group follows the same alignment rule. An empty group renders no misleading pill or empty visual row.
- Ordinary profile lists, including contacts and event participants, retain their own indentation and item spacing.

## Semantics

- Descriptive pills remain list items in a list and do not become buttons or links.
- Existing Hungarian label text and accessible reading order stay intact.

## Verification

Compare visible pill geometry and computed spacing on both profile types and result cards at desktop and 320 CSS pixel widths. Check list semantics and ordinary-list spacing. See [quickstart.md](../quickstart.md) for routes and commands.
