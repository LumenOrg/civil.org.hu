# Public Response Contract for Static-First Routes

This contract describes the existing visitor-facing URLs and the behavior to preserve while changing their generation policy. It introduces no new public API or URL. It is conditional on the native capability gates in `../plan.md`.

## Route and status contract

| Request | Expected public result | Response policy |
|---|---|---|
| `GET /` | HTTP 200; homepage headings, browse links, metadata and public content in initial HTML | ISR, proposed 900-second freshness; shared public response. |
| `GET /search` with or without query | HTTP 200; accessible shell and fallback browse link in initial HTML; browser refines results from URL criteria | Static shell may be generated on first Worker request, then persisted and reused; equivalent queries share it where natively supported. Query-specific personal state is not in shared HTML. |
| `GET /o/{eligible-slug}` | HTTP 200; organization details, metadata, associated events, and links in initial HTML | Blocking first generation and ISR, proposed 3600 seconds. |
| `GET /e/{eligible-slug}` | HTTP 200; event details, metadata, organizer/co-host links, and calendar-capable data | Blocking first generation and ISR, proposed 900 seconds. |
| `GET /o/{unknown-or-unpublished}` and `/e/{unknown-or-unpublished}` | HTTP 404; established Hungarian recovery content and robots policy | Negative result proposed with a 60-second retry eligibility interval, not a hard visibility bound; subsequent publication must not be blocked indefinitely. |
| `GET /{unknown-path}` and nested unmatched paths | HTTP 404; same native 404 presentation | Native 404; lightweight request-time page rendering is an approved documented exception, with no custom cache or catch-all SSR. |
| `GET /_next/static/{asset}` or supported nested form | Versioned built asset or correct asset 404 | Direct asset routing where supported; no page render. |

Other HTTP methods and future pages are outside this feature. All known pages retain their established title, description, Open Graph metadata where present, and `noindex, nofollow` until a separate indexing decision. Existing public URLs, navigation, no-JavaScript content, and keyboard/accessibility behavior are unchanged.

## Pages Router navigation data

For a generated route and its active build ID, client navigation through `/_next/data/{build-id}/...json` must resolve to the same eligible public entity and page-prop shape as a direct HTML visit. Profile payloads remain narrow: organization detail receives that organization and related event listing fields; event detail receives one event plus relevant public organization links. Search remains a minimal shell. Unknown slugs retain correct not-found navigation behavior.

After regeneration, HTML and navigation data must converge on the same content snapshot and status within measured platform behavior. The native KV-only candidate reused one Pages entry for HTML and navigation data in the isolated probe; actual portal behavior still requires verification. The Response Store alternative filled separate outer entries in that probe. No visitor-specific state, precise coordinates, private evidence, or complete catalog may appear in a shared response or profile client graph.

## Cache behavior observable to maintainers

- A first uncached valid detail request may invoke the Worker, loader, and renderer once. A repeated fresh request must add zero page renders and zero page-level loads under normal supported operation.
- A regional edge miss should reuse a valid persistent response without regeneration where the selected integration supports it. A Worker invocation is compatible with this requirement; it must be counted separately from rendering.
- A configured ISR interval makes an entry eligible for regeneration; it is not hard expiration or a maximum stale-visibility bound. Successful replacement changes both HTML and navigation data. Failure, concurrency, and negative-entry behavior must be measured and reported, without exactly-once claims.
- The native KV-only candidate reused `/search` across harmless query variants in both the minimal and actual-portal-copy local probes. Do not change public search URLs or add custom key normalization; record any limitation observed in the final application.
- Platform cache-status/protocol headers are diagnostics, not a permanent public response contract. Tests may use supported headers and scoped counters without exposing internal instrumentation to visitors.

## Publication boundary

The fixture-backed feature does not expose a publishing or invalidation endpoint. Pages Router `res.revalidate()` changed a subsequent visitor response with KV-only in the isolated local probe, but Cloudflare KV is eventually consistent across regions; Response Store did not invalidate its stored visitor response. Therefore publish, update, unpublish, delete, suspend, dependent-route refresh, and negative-entry removal remain **production publication gates**. Finite fixture ISR intervals do not satisfy those production requirements.
