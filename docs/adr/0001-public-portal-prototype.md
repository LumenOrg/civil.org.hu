# 0001 — Public portal prototype

- Date: 2026-11-01
- Status: Accepted for this feature

Context: The React portal already provides catalog loading, search, and profiles. The Civic Hub changes their layout and route flow.

Decision: Extend the existing React prototype for this slice without adding a service or dependency. Astro remains an open future platform choice.

Reason: This reuses working discovery behavior and keeps the pilot cheap. A later platform migration may still be justified by broader needs.
