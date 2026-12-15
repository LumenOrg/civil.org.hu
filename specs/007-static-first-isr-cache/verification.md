# Organization ISR vertical slice — 2026-12-15

**T014 verdict: PASS for the local organization slice.** This is not V1 or production publication readiness; T015 and later tasks remain open.

## Implementation and checks

- The approved native KV-only adapter is configured in the portal's vinext and Cloudflare config. Existing `ASSETS`, `IMAGES`, and `runWorkerFirst` exclusions remain.
- `/o/[slug]` uses empty `getStaticPaths` with blocking fallback. Eligible profiles return the existing narrow props with `revalidate: 3600`; missing profiles return `notFound` with `revalidate: 60`. The test-only token enables a 2-second positive interval for focused expiry checks.
- `rendering-policy.test.ts` failed against the pre-conversion organization `getServerSideProps` export (5 passed, 1 failed), then passed after conversion (6 passed). It documents the current event SSR and homepage freshness transitions as T019 and T016.
- `pnpm --filter @civilportal/portal build` passed: typecheck, native Next.js Webpack build, and vinext/Vite build. Native classified `/o/[slug]` as SSG; vinext classified it as ISR. The vinext route summary displays `(60s)` for this route; its relationship to the positive 3600-second return value was not established by this short-interval test.
- Focused `tests/isr-organization.spec.ts` passed **1/1** against native production preview and **1/1** against local workerd, rebuilding each runtime for the test. The local-only probe requires `ISR_PROBE_TOKEN`; unauthenticated probe requests returned 404 in both previews.

| Runtime | Cold load/render | Fresh-hit additional load/render | After controlled 2-second interval | Other assertions |
|---|---:|---:|---:|---|
| Native Next.js preview | 1 / 1 | 0 / 0 | total 2 / 2 | 200 HTML, title/metadata, Pages JSON props, browser navigation/hydration, invalid slug 404 |
| Local workerd with KV | 1 / 1 | 0 / 0 | total 2 / 2 | Same assertions; first route generated on demand and fresh response reused |

The focused test compares the first and immediate repeated HTML, reads the active build ID and `/_next/data/` route JSON, checks organization and reference-day props, then observes a second loader and server render after retry eligibility. Browser navigation from the homepage showed the expected heading with no `pageerror`. The missing organization returned the established 404 presentation.

## Limits

These are local single-process measurements. The test did not exercise retained KV across restart, new build isolation on this route, failed or concurrent regeneration, regional propagation, remote persistence, production invalidation, or the full native/Worker regression suites. G1's separate probe remains the evidence for capabilities outside this slice. Production publication and removal safety remain open gates.
