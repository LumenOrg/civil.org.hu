# 0006: Next.js and vinext Public Application Migration

**Status**: Accepted

**Date**: 2026-12-10

**Context**: The Civil Portal public MVP was implemented with Astro and React islands for static and interactive regions. The project now requires a Next.js application deployed through vinext for maximum Cloudflare Worker compatibility.

**Decision**: Replace the Astro application shell with Next.js Pages Router under `apps/portal/pages`, retain the existing TypeScript domain/catalog/search modules, and run the production application through vinext/Vite on Cloudflare Workers. Preserve existing `/`, `/search`, `/o/:slug`, `/e/:slug`, not-found, search, and metadata contracts.

**Main reason or tradeoff**: Pages Router provides the requested Next.js and vinext compatibility without requiring App Router RSC runtime dependencies for this migration. It preserves static generation and direct profile rendering while keeping the existing in-browser search behavior. The tradeoff is framework-specific route and rendering APIs replacing Astro APIs, plus a production-like Worker preview gate that is stricter than a framework-only build.

This record supersedes the implementation shell decision in [0005-astro-public-mvp.md](./0005-astro-public-mvp.md); it does not supersede the public portal or event modeling decisions.
