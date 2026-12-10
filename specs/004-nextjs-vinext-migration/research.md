# Phase 0 Research: Next.js Vinext Migration

## Decision: Use Next.js Pages Router with vinext

**Decision**: Build `apps/portal` as a Next.js Pages Router application and configure vinext for Cloudflare Workers deployment.

**Rationale**: Next.js provides the requested framework and route metadata model, while vinext reimplements the Next.js API surface on Vite and keeps existing App Router code usable in a Worker-compatible toolchain. It preserves static/profile rendering options and avoids a separate deployment framework.

**Alternatives considered**:
- Keep Astro and add a Cloudflare adapter: rejected because it would not fulfill the requested Next.js rewrite.
- Use OpenNext: rejected for this feature because vinext is the requested and Cloudflare-recommended default.
- Deploy a static Next export to Cloudflare Pages: rejected because it is weaker fit for the requested Worker compatibility path.

## Decision: Use static/pre-rendered public pages with client-only search refinement

**Decision**: Generate the homepage and known organization/event profiles at build time or pre-render them; keep search criteria and live filtering in a client component that reads the existing browser catalog boundary.

**Rationale**: This preserves initial HTML, direct-link behavior, no-JavaScript profile navigation, and existing fixture behavior. It also avoids introducing server-side storage or Worker-only APIs for mock data.

**Alternatives considered**:
- Server-side render every public page: rejected as unnecessary for static fixture data and harder to keep the same build behavior.
- Fully client-render every page: rejected because it weakens direct-load and no-JavaScript profile content.

## Decision: Preserve existing route and URL contracts

**Decision**: Keep `/`, `/search`, `/o/[slug]`, `/e/[slug]`, and useful not-found behavior. Preserve `type`, `topic`, and `place` query parameters and existing `/o/` and `/e/` profile URLs.

**Rationale**: Existing route contracts are user-visible behavior and can be migrated without framework-specific identifiers leaking into public links.

**Alternatives considered**:
- Add framework-specific route groups or localized URLs: rejected because it would change the public contract without feature need.

## Decision: Reuse domain/catalog/search modules

**Decision**: Preserve `Organization`, `Event`, `Location`, `Topic`, catalog fixtures, criteria parsing/serialization, filtering, distance calculation, Hungarian date classification, and editorial selection modules.

**Rationale**: These modules are framework-independent and already encode critical behavior. Rewriting them would increase migration risk.

**Alternatives considered**:
- Reimplement in Next route handlers or server components: rejected because it duplicates logic and would split behavior across frameworks.

## Decision: Use Carbon components and existing visual tokens

**Decision**: Continue using `@carbon/react` for applicable controls and retain the existing theme/token sources, with custom markup only for documented product-specific composition.

**Rationale**: The constitution requires Carbon-first UI and migrating framework shell code should not replace established accessibility behavior.

**Alternatives considered**:
- Replace the UI with a new component system: rejected as unrelated scope growth.

## Cloudflare and vinext constraints

- Run `npx vinext check` from `apps/portal` after the Next app exists, and review the compatibility dashboard before the architecture is treated as settled.
- Recorded 2026-12-10: `npx vinext check` reports 100% compatible for the Pages Router implementation.
- Keep server code free of Node-only APIs. Use Web APIs and Worker-compatible imports.
- Use `cloudflare:workers` only if a binding is introduced by a later feature; this MVP does not require bindings.
- Do not assume image optimization or unsupported Next APIs are available; preserve existing images or audit them during implementation.
- Verify the vinext build and Workers preview, not documentation alone.

## Migration sequence

1. Create Next/App Router and vinext configuration beside or in place of the Astro app.
2. Establish `/`, `/search`, profile, and not-found route parity behind existing or migrated tests.
3. Move static content and metadata while retaining the catalog and existing Hungarian copy.
4. Migrate client search components and hooks, preserving URL/history/geolocation behavior.
5. Run unit, route, browser, accessibility, build, and preview gates.
6. Remove obsolete Astro dependencies, routes, and shell files only after parity is demonstrated.
