# 0010: Static-first response cache

**Status**: Accepted

**Date**: 2026-12-16

**Context**: The fixture portal needs reusable public responses without enumerating every profile at build time, while preserving Pages Router HTML, navigation data, and existing public behavior.

**Decision**: Adopt vinext's native KV-only data adapter and `VINEXT_KV_CACHE` for the fixture-backed public portal's Worker, with static search and blocking on-demand ISR profiles. The homepage, profiles, and negative detail results have separate regeneration eligibility intervals. Keep the framework's generic 404, including its approved per-request rendering exception. Native Next.js remains supported. This decision extends the Pages Router architecture in [ADR-0006](./0006-nextjs-vinext-migration.md) and preserves the native 404 handling in [ADR-0009](./0009-static-public-not-found.md).

**Reason and tradeoffs**: Local tests show fresh response reuse without page loads or renders, query-independent search shell reuse, regeneration and recovery, and retained simulated KV across preview replacement. The Response Store alternative adds R2 and a Durable Object and showed less suitable local query and invalidation behavior; per-request SSR repeats page work and build-time enumeration does not scale with the intended catalog. KV reads still incur Worker and storage costs, and local results do not prove remote behavior.

A build ID scopes cache identity; retained entries can expire or be evicted and old-version storage needs operational review. Search fixtures change with a build. Query reuse and direct static-asset behavior need remote verification. Revalidation intervals are not stale-visibility guarantees. A local `res.revalidate()` probe does not establish cross-region invalidation. Production publication remains blocked until positive and negative entries and dependent routes can be refreshed or removed within an agreed bound, including failure recovery and cross-region verification. See the [verification record](../../specs/007-static-first-isr-cache/verification.md) for evidence and outstanding checks.
