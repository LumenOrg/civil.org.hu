# 0009: Static public not-found page

**Status**: Accepted

**Date**: 2026-12-15

**Context**: The Pages Router catch-all used `getServerSideProps` only to set a 404 status, while `pages/404.tsx` already supplied a static not-found page. Invalid organization and event slugs separately rendered duplicate 404 markup. [ADR-0006](./0006-nextjs-vinext-migration.md) requires preserving public not-found behavior in Next.js and vinext.

**Decision**: Let the Pages Router serve `pages/404.tsx` for unknown routes and return `{ notFound: true }` from the existing organization and event `getServerSideProps` functions for unknown slugs. Remove the catch-all route. Keep valid detail routes on their current rendering path.

**Main reason or tradeoff**: Native routing reuses one accessible, statically generated 404 presentation without a request-time catch-all page. Next.js and the local vinext/Cloudflare Worker preview both returned HTTP 404 with the expected title, recovery link, and `noindex, nofollow` metadata for unknown top-level and nested routes and invalid entity slugs. This local check does not establish behavior on a deployed Worker.
