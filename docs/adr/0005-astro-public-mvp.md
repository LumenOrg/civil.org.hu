# 0005 — Astro public mock MVP

- Date: 2026-11-01
- Status: Provisional mock migration
- Supersedes the framework choice in [0001](0001-public-portal-prototype.md)

Context: The React prototype proves the public discovery journey, but its client-only routes cannot deliver profile content or metadata in initial HTML. The accepted SEO note calls for Astro public pages, while the production data and hosting path still needs proof.

Decision: Use static Astro routes for the fictional public hub and profiles, with small React and Carbon islands for search and date-sensitive behavior. Keep the build `noindex` and preserve `/o/` and `/e/` links. This changes the mock implementation only.

Reason and tradeoff: Static HTML gives direct, accessible profile content with a small client surface. Fixture dates become a build snapshot, and query results still require JavaScript. A production decision remains gated on a public site origin, Astro SSR through a Worker to publication-filtered Supabase reads, a runtime publication-aware sitemap and robots policy, deployment behavior, private-data isolation, and a production-like proof of concept. These gates must pass before this ADR can become final.
