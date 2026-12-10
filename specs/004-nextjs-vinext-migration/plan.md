# Implementation Plan: Next.js Vinext Migration

**Branch**: `004-nextjs-vinext-migration` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/004-nextjs-vinext-migration/spec.md`

## Summary

Replace the Astro public application in `apps/portal` with a Next.js App Router application configured with vinext for Cloudflare Workers, while preserving every public route, fixture-backed discovery behavior, URL contract, Hungarian date rules, Carbon UI, accessibility behavior, and test coverage.

The implementation will retain the existing TypeScript domain, catalog, search, and editorial modules where practical. Next.js route segments and server/client components will replace Astro pages and React islands. Public catalog pages will be statically generated or pre-rendered without runtime Node-only dependencies. Search refinement will remain a client interaction backed by the current in-browser catalog boundary. The final migration will remove the Astro shell only after route and journey parity checks pass.

## Technical Context

**Language/Version**: TypeScript 6, React 19, Next.js compatible with the selected vinext beta release

**Primary Dependencies**: Next.js App Router, vinext/Vite, `@carbon/react`, Vitest, Playwright, Wrangler

**Storage**: Static fixture catalog and editorial files; no database or external search service in this feature

**Testing**: Vitest unit/domain tests, Playwright HTTP/browser/accessibility tests, Next/vinext production build, local Workers-compatible preview

**Target Platform**: Cloudflare Workers through vinext

**Project Type**: pnpm workspace web application under `apps/portal`

**Performance Goals**: Preserve the established <3 second catalog feedback target under pilot conditions and keep static/public primary content available without waiting for hydration

**Constraints**: Worker-compatible request code, no Node-only runtime APIs, no precise geolocation persistence or URL exposure, fictional catalog remains `noindex`

**Scale/Scope**: Five public route families, one shared search interaction, two profile types, catalog of organizations/events/locations/topics/news

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Pass after the following gates are evidenced:

- **Accessible Civic Utility**: Route parity, keyboard, 320px layout, semantic landmarks, and assistive-technology checks remain explicit acceptance gates.
- **Server-Owned Trust Boundaries**: No authentication or organization-admin behavior is introduced; public mock catalog remains read-only.
- **Private Evidence and Safe Publication**: No private evidence or publication workflow is part of this migration.
- **Narrow, Sustainable Architecture**: Preserve existing domain modules and add no live service or data abstraction. vinext is adopted only after compatibility and production-like proof.
- **Reproducible, Evidence-Led Delivery**: Run compatibility analysis, build, preview, unit, browser, and accessibility checks. Visitor usability studies remain explicitly unverified until performed.
- **Carbon-First UI**: Reuse Carbon controls and layout tokens; document any custom component or incompatibility.
- **Architecture Decision Records**: Add `docs/adr/0006-nextjs-vinext-migration.md`, superseding the Astro implementation choice and linking to `0005-astro-public-mvp.md`.

## Project Structure

### Documentation (this feature)

```text
specs/004-nextjs-vinext-migration/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── public-routes.md
└── tasks.md
```

### Source Code (repository root)

```text
apps/portal/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── not-found.tsx
│   ├── search/
│   │   └── page.tsx
│   ├── o/[slug]/
│   │   └── page.tsx
│   └── e/[slug]/
│       └── page.tsx
├── src/
│   ├── catalog/
│   ├── components/
│   ├── domain/
│   ├── hooks/
│   ├── search/
│   └── styles/
├── tests/
├── next.config.ts
├── vite.config.ts
└── package.json

docs/adr/
└── 0006-nextjs-vinext-migration.md

wrangler.jsonc
```

**Structure Decision**: Retain the pnpm workspace and replace only the `apps/portal` Astro shell and framework entry points. Adopt Next.js App Router in `apps/portal/app`, preserve the existing domain/catalog/search modules under `apps/portal/src`, and retain Vitest and Playwright tests with framework-coupled setup updated in place.

## Post-Design Constitution Re-check

- **PASS**: The design stays within public mock-data MVP scope and introduces no authentication, authorization, private-media, or publication workflow.
- **PASS**: The public routes, search privacy rules, and direct-profile behavior are defined as testable contracts.
- **PASS**: Existing domain/catalog modules remain the reuse boundary, with no new backend or search dependency.
- **PASS**: Carbon reuse and custom-component governance remain in scope.
- **PASS**: vinext adoption is gated by compatibility analysis and a production-like build/preview rather than documentation alone.
- **PASS**: The implementation will include `docs/adr/0006-nextjs-vinext-migration.md` and link it to the earlier Astro pivot record.
- **OPEN**: Representative visitor task testing remains unverified until real test sessions occur.

## Complexity Tracking

No justified constitutional exceptions are planned. Any implementation that requires a custom component where Carbon has coverage, or a Node-only runtime dependency, must be documented before adoption.
