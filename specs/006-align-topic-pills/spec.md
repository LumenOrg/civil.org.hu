# Feature Specification: Align Topic Pills

**Feature Branch**: `develop` (no branch-creation hook configured)

**Created**: 2026-12-11

**Status**: Draft

**Input**: User description: Topic labels are visually misaligned in the supplied screenshot. Reuse the standard shared pill presentation where available; if the issue is how it is used, correct that use consistently.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read aligned labels on profiles (Priority: P1)

As a visitor reading an event or organization profile, I see its topics or activity areas as a tidy group of pills aligned with one another and with the section content.

**Why this priority**: The screenshot shows pills in the same row at different vertical positions, making a single group appear broken.

**Independent Test**: Open event and organization profiles with at least two labels. Compare the first and later pills on a wide viewport and at 320 CSS pixels; confirm the group starts at the same left content edge as its section heading and the pills in each row share a vertical alignment.

**Acceptance Scenarios**:

1. **Given** a profile with multiple topic or activity labels, **when** the labels appear in one row, **then** each pill has the same vertical alignment and no later pill receives an extra offset.
2. **Given** a profile section with a heading and a label group, **when** the group is displayed, **then** its first pill starts at the section's content edge without unintended list indentation.
3. **Given** labels that wrap to another row, **when** the viewport narrows, **then** each row remains evenly spaced and its pills remain aligned without overlap or clipping.

---

### User Story 2 - Recognize one label pattern across public pages (Priority: P2)

As a visitor moving between search results and profiles, I recognize topic and activity labels as the same visual element wherever they appear.

**Why this priority**: Consistent pill use makes labels easier to scan and avoids page-specific corrections that drift apart.

**Independent Test**: Compare event and organization result cards with their profile pages, including one-label and multiple-label examples; confirm a consistent pill appearance and grouping while other lists retain their normal presentation.

**Acceptance Scenarios**:

1. **Given** topic or activity labels on a result card and profile, **when** the same label appears in both places, **then** it uses the established pill appearance and does not gain a page-specific offset.
2. **Given** a non-pill list elsewhere in a profile, **when** pill alignment is corrected, **then** that list keeps its intended indentation and item spacing.
3. **Given** a topic or activity label that is descriptive rather than actionable, **when** a visitor uses a keyboard or assistive technology, **then** it is read as content and is not presented as a control.

### Edge Cases

- A group with one pill has no stray offset or indentation.
- Longer Hungarian labels remain readable when they wrap, without covering an adjacent pill.
- A label group with several rows remains within the available width at 320 CSS pixels.
- Empty label groups, if present, do not leave a misleading pill or an empty visual row.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The portal MUST present topic and activity-area labels with one established pill pattern across public event profiles, organization profiles, and their result cards.
- **FR-002**: Pills within a row MUST share the same vertical alignment, regardless of their position in the group.
- **FR-003**: A profile label group MUST align with the section's content edge and MUST NOT inherit indentation intended for ordinary lists.
- **FR-004**: A label group MUST wrap within the available width while preserving consistent spacing between pills and rows.
- **FR-005**: The presentation MUST keep each full label readable at viewport widths down to 320 CSS pixels.
- **FR-006**: Descriptive pills MUST retain list semantics and MUST NOT acquire interactive behavior or misleading control roles.
- **FR-007**: Correcting pill alignment MUST preserve the intended spacing and indentation of non-pill profile lists.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In visual checks of event and organization profiles at desktop and 320 CSS pixels, 100% of adjacent pills in each row share a top alignment, and the first pill aligns with the section content edge.
- **SC-002**: Across event profiles, organization profiles, event result cards, and organization result cards, 100% of topic and activity labels use the same recognizable pill presentation.
- **SC-003**: At 320 CSS pixels, all tested long and multi-row label groups remain fully readable with no overlap, clipping, or horizontal page overflow.
- **SC-004**: In a side-by-side review of profile content, ordinary lists retain their existing indentation and item spacing, and descriptive pills remain identifiable as content rather than controls.

## Assumptions

- The screenshot depicts an event or organization profile's descriptive topic labels; the same treatment is expected for activity-area labels.
- The current shared pill appearance is acceptable. The problem is inconsistent alignment and spacing, so a new visual style is unnecessary.
- This change affects presentation only; label wording, topic data, navigation, and filtering behavior stay within their current scope.
