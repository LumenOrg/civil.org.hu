# Data Model: Align Topic Pills

This feature changes presentation only. It adds no entity, field, persistence, validation rule, or state transition.

## Existing entities and relationships

- **Topic**: Stable identifier and Hungarian display label from the existing topic catalog.
- **Event.topicIds**: Existing non-empty topic references. The public event profile and result card render the referenced labels.
- **Organization.activityAreaIds**: Existing non-empty activity-area references. The public organization profile and result card render the referenced labels.

The same catalog labels and relationships continue to drive all four surfaces. Pill grouping is a view of those values, not a stored record. Existing catalog validation remains unchanged.
