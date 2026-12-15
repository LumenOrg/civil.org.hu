# 0008: Calendar-day snapshots for public rendering

- Date: 2026-12-15
- Status: Accepted

Context: Public event sections depend on the Budapest calendar day. Reading the clock during both server rendering and hydration can produce different HTML, especially for cached pages.

Decision: Serialize a reference day with each date-sensitive page and use it for the initial server and client renders. After hydration, a small timezone-aware hook reconciles at the next local midnight and when a suspended page becomes active. Domain selectors continue to own event eligibility and ordering.

Reason and tradeoff: The snapshot makes cached HTML deterministic and keeps primary event content in server HTML. A stale cached page can briefly show its snapshot's event grouping until hydration; without JavaScript it remains the accessible build-time view. This does not change the current route rendering strategy or introduce ISR.
