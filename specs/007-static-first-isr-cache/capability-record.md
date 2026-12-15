# Native Cache Capability Gate — 2026-12-15

**Verdict: G1 PASS for starting the application vertical slice (T010).** This is an adapter architecture and actual-portal startup gate, not a feature-completion or production-publication verdict. The maintainer approved KV-only as the preferred native adapter, first-request static search generation, and lightweight per-request native generic 404 rendering. No portal application file, remote resource, or deployment was changed during this probe.

## Environment and evidence

- Installed from the current lockfile: Next.js 16.5.1, vinext 1.4.8, `@vinext/cloudflare` 1.5.1, `@cloudflare/vite-plugin` 2.0.1, Vite 8.3.0, workerd 1.20261207.1, and transitive Workers Response Store 1.2.1. The final pre-ISR baseline remains `specs/004-nextjs-vinext-migration/quickstart.md` (50 Vitest, 43 native Playwright, 43 workerd Playwright).
- Minimal local workerd comparison: `/private/tmp/civil-isr-adapter-compare/{kv,response}`; source/config and count details are in [research.md](./research.md). Both native adapter builds and previews passed.
- Actual portal compatibility: an isolated copy at `/private/tmp/civil-isr-portal-kv` used only official `kvDataAdapter()` and `VINEXT_KV_CACHE: bindings.kv()` additions to its copied config. Vinext build/start passed. Search query variation reused one response (MISS then HIT), while native generic and invalid entity routes returned 404.
- Retained simulated KV storage and a changed copied search description produced a new build ID and a new first-request MISS; the new build did not serve the old search HTML. This is local evidence only.

## Capability matrix

| Capability | KV-only finding | Response Store finding | Gate consequence |
|---|---|---|---|
| Pages blocking on-demand generation | Minimal probe: one cold load/render; fresh repeat zero. | Same. | Supported locally; verify converted real organization and event routes at V1/V2. |
| Persistent positive and negative reuse | Fresh HTML/JSON HITs; retained local KV survived workerd restart. | Fresh HITs; local restart MISS ambiguous. | KV meets local architecture prerequisite; remote instance proof remains open. |
| Search query equivalence | Minimal and copied portal: first MISS, alternate query HIT; copied HTML unchanged. | Separate MISS and render per query. | KV preferred. |
| Time-based regeneration and transient failure | Stale response, background replacement, last-good retention, recovery locally. | Same locally. | Implement controlled real-route tests; interval is retry eligibility, not a hard staleness bound. |
| HTML and Pages navigation JSON | Same revision from one KV Pages entry in minimal probe. | Separate fills with different revision timestamps. | Verify real-route content/status after conversion. |
| Concurrent cold generation | Eight requests caused one local KV load/render. | Eight caused eight local loads/renders. | No global exactly-once requirement. |
| Pages `res.revalidate()` | Locally changed subsequent visitor response. | API success but visitor kept old stored response. | KV preferred; global publication safety remains unverified. |
| Generic native 404 | Correct 404; minimal KV probe rendered each request, approved exception. | Correct 404; behavior varies by path. | Non-blocking, no custom cache work. |
| Build-version isolation | Two copied portal builds with retained KV state: new build MISS and new HTML. | Not tested after comparison. | KV local essential check passed; remote deployed version behavior still open. |
| Regional and distributed behavior | Native KV has regional read caching and eventual consistency by official documentation; no global proof. | Workers Cache/R2/DO design by official documentation; no global proof. | Remote-only; not a local G1 blocker. |

## Readiness boundary

G1 permits implementation of the organization vertical slice with the selected KV-only integration. V1 must prove the **actual converted organization** route has zero additional render/data-load executions on fresh hits and preserves HTML, metadata, navigation JSON, and invalid-slug 404. V2 applies the same proof to event routes. Full native/Worker regression, day-boundary hydration, build artifacts, and deployment dry-run remain feature acceptance work. Production publish/update/unpublish/delete/suspend and cross-region invalidation remain explicit later gates; KV's eventual consistency does not establish a maximum stale-visibility interval. The local comparison does not imply remote persistence, pricing, or global coordination guarantees.
