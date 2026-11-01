# 0002 — Search route state

- Date: 2026-11-01
- Status: Accepted

Context: Results move from home to a shareable `/search` route, including nearby search.

Decision: Store validated type, topic, and place criteria in the URL. Keep precise nearby position transient and require an explicit location action after a fresh visit or refresh.

Reason: URLs restore the visible query without leaking coordinates. Nearby results cannot be shown honestly until a position is granted.
