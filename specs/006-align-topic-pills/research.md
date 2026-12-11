# Research: Align Topic Pills

## Decision 1: Keep the established pill component

**Decision**: Continue using the existing Carbon `Tag` configured as a descriptive list item for topic and activity-area labels on event profiles, organization profiles, and both result-card types.

**Rationale**: All four surfaces already use the same component, variant, size, and `.topic-list` group. The screenshot reflects conflicting surrounding styles, not a missing shared pill component. Keeping the current component preserves the Carbon-first rule and avoids another UI abstraction.

**Alternatives considered**: A custom pill or shared wrapper component would duplicate an existing Carbon element without fixing the CSS cascade. Page-specific overrides would leave future profile lists vulnerable to the same conflict.

## Decision 2: Separate ordinary list styling from pill-group styling

**Decision**: Restrict the profile section's ordinary-list indentation, later-item top margin, and list-item line height to lists other than `.topic-list`. Preserve `.topic-list` as the single group presentation used by profiles and cards.

**Rationale**: Current `.profile-section ul` has greater specificity than `.topic-list` and adds left padding. `.profile-section li + li` adds top margin to the second pill. `.profile-section li` imposes a line height that can alter pill height relative to cards. These three rules explain the left, vertical, and cross-surface inconsistencies. Narrowing their scope protects all current and future topic groups without changing unrelated list spacing.

**Alternatives considered**: Adding stronger `.topic-list` overrides would counter the current symptoms but keep conflicting generic rules in place. Replacing list markup would weaken semantic grouping and is unnecessary.

## Decision 3: Verify rendered geometry and semantics

**Decision**: Use focused browser checks for pill alignment, first-pill left edge, wrapping at 320 CSS pixels, and consistency between profiles and result cards. Inspect ordinary profile lists and list semantics after the CSS change.

**Rationale**: A visual CSS collision is best caught in rendered layout; unit tests of selectors would merely restate the implementation. The existing Playwright setup and profile fixtures cover the affected surfaces without a new dependency.

**Alternatives considered**: Snapshot-only checks are sensitive to unrelated rendering changes and provide less direct evidence of the alignment contract. Manual inspection alone would not guard against a later selector regression.

## Open questions

None. The feature adds no data, backend behavior, or architectural dependency.
