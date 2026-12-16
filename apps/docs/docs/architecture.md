# Architecture

The established public shell uses Next.js Pages Router and vinext on Cloudflare Workers. The current catalog and search use fictional TypeScript fixtures, not a live database. Static and ISR responses use the native KV adapter; search criteria are processed in the browser. The portal README describes route policies and local verification.

Production publication is blocked on proof of timely cross-region refresh or removal, including negative entries, dependent routes, and recovery after invalidation failure. Local tests do not establish remote behavior. Authentication, private evidence, administration, publishing and real data integrations remain future work subject to proof of concept.

[An early decision](decision) is rendered directly from its canonical file. It is historical: ADR-0006 supersedes the earlier Astro shell decision. Read all records in `docs/adr` in the repository for their current status and relationships.
