<!--
Sync Impact Report (temporary review note; remove before committing)
- Version change: 1.3.0 -> 1.4.0 (materially expanded architecture and verification rules).
- Reason: make public rendering deterministic, limit client payloads, and require target-runtime
  evidence while aligning the current public stack with accepted ADR-0006.
- Modified principles: IV. Narrow, Sustainable Architecture; V. Reproducible, Evidence-Led
  Delivery; VIII. Static-First Rendering. No principles were renamed or removed.
- Added principles: none.
- Added sections: none.
- Removed sections: none.
- Modified sections: Product and Architecture Constraints (historical note and current stack).
- Affected artifact review: docs/adr/0006-nextjs-vinext-migration.md accepts Pages Router
  through vinext; specs/004-nextjs-vinext-migration/plan.md retains older App Router wording.
  Its Worker production validation tasks T069 and T071 remain open.
- Follow-up TODOs: none in this constitution; existing production proof-of-concept gates remain open.
-->
# Civil Portal Constitution

## Core Principles

### I. Accessible Civic Utility

The portal MUST let people discover organizations and events anonymously, and MUST give
organization administrators accessible, Hungarian-first workflows they can use without
external technical help. Public and administration interfaces MUST use semantic controls,
visible focus, keyboard access, clear labels and errors, and tested assistive-technology
behavior for critical journeys. Public claims about accessibility MUST reflect verified
behavior. The service exists to make local civic activity easier to find and publish.

### II. Server-Owned Trust Boundaries

The server MUST deny organization-scoped access by default and enforce role, status, and
ownership on every list, read, create, update, delete, media, and workflow path. An event's
organization ownership MUST be assigned and preserved by the server; client filtering or
hidden fields MUST NOT act as authorization. Pending, rejected, and suspended users MUST
have only their explicitly permitted capabilities. Public and admin clients MUST use narrow
Civil Portal API contracts. These boundaries protect organizations from cross-tenant access
even when a client or generic backend endpoint is called directly.

### III. Private Evidence and Safe Publication

Every organization application MUST receive manual review supported by at least one
private verification file before publication rights are granted. Verification files MUST
never appear in public responses, media URLs, or search indexes. Approved organization
admins MAY publish their own profiles and events directly; publication state MUST be
enforced server-side and reflected in public reads and search. Rich text, uploaded media,
and external URLs MUST be validated and rendered safely on the server. Privacy, retention,
and deletion rules MUST be defined before collecting production verification files.

### IV. Narrow, Sustainable Architecture

The MVP MUST center on Organization and Event content, public discovery, manual onboarding,
and a dedicated administration SPA. Additions such as visitor accounts, posts, recurrence,
and mandatory moderation MUST require a separate scope decision. The architecture MUST
keep canonical records separate from rebuildable search and cache projections, and MUST
support a national location model while pilot outreach focuses on the Kistelek district.
Client-side components and serialized page payloads MUST receive only the public data
required for their functionality. Canonical data collections MUST NOT be included wholesale
in client bundles without an explicit, justified requirement.
Choose mature infrastructure and small domain-specific modules; a new dependency, service,
or abstraction MUST have a concrete benefit and an understood maintenance cost. This keeps
the service viable for a small nonprofit and future open-source use.

### V. Reproducible, Evidence-Led Delivery

Technology choices MUST pass a production-like proof of concept for authentication,
cross-organization isolation, private media, publishing, deployment, migration, restore,
and public discovery before they become final architecture decisions. Schema, access
policies, environment configuration, and search-index settings MUST be versioned where
the provider permits; any manual setup MUST be documented. Changes MUST include tests
for the risks they introduce and a truthful account of checks actually run. Pilot
decisions SHOULD use audience discovery and administrator self-service evidence, with
content volume treated as an operational indicator.
Production runtime compatibility and caching claims MUST be supported by verification in
the actual target runtime or a production-equivalent environment. Native Next.js validation
alone is insufficient evidence of vinext and Cloudflare Workers compatibility.

### VI. Carbon-First UI Implementation

IBM Carbon MUST be Civil Portal's default component library. UI implementations MUST reuse
applicable Carbon components, patterns, and built-in accessibility behavior. Implementations
MUST prefer composing and configuring Carbon components over building custom equivalents.
A custom component MAY be used when Carbon does not adequately cover a requirement or
when a documented product-specific interaction requires one; the reason MUST be recorded
with the feature.
Custom components MUST meet the same semantic, keyboard, assistive-technology, and
design-token requirements as Carbon-based UI. Installing or importing Carbon alone does
not satisfy this principle: applicable UI implementations MUST follow it. This provides
consistent, accessible controls while preserving room for Civil Portal's defining
interactions.

### VII. Brief Architecture Decision Records

Every newly adopted architectural decision or pivot MUST receive a short, dated
Architecture Decision Record in `docs/adr/` as part of the change that adopts it. Each
record MUST state the context, decision, main reason or tradeoff, and status. A pivot MUST
link to the earlier record it supersedes instead of rewriting that history. Keep records
to a few paragraphs or bullets and avoid duplicating feature plans. This preserves the
reason for a choice without creating a second project manual.

### VIII. Static-First Rendering

- All public routes MUST be statically rendered or use Incremental Static Regeneration by
  default.
- Public page rendering MUST be deterministic for a given input snapshot. Time-dependent and
  environment-dependent behavior MUST NOT cause inconsistent server-rendered HTML and initial
  client rendering.
- Per-request server-side rendering MUST be explicitly opted into and justified by a
  functional requirement.
- Rendered public responses MUST be persisted using a platform-supported response cache.
- Content-driven cache invalidation SHOULD take precedence over periodic regeneration.
- User-specific and request-specific functionality SHOULD be isolated from publicly cached
  route trees.
- Cache hits MUST NOT trigger page rendering or page-level data fetching.
- Cache behavior MUST be verified through production integration tests.
- Custom caching infrastructure MUST NOT be introduced unless native platform capabilities
  demonstrably fail to meet application requirements.

These rules keep public pages fast and inexpensive to serve while making freshness and
request-specific behavior explicit.

## Product and Architecture Constraints

- The Kistelek district is the active pilot area. Registration is not geographically
  restricted; national settlement and Budapest-district identifiers MUST remain stable
  enough to support expansion without a location-model rewrite.
- Public organization and event pages, combined search, and event date, location, and
  category filters are MVP capabilities. Past events remain accessible through direct
  links and organization archives but are excluded from default upcoming results.
- The administration product is a dedicated SPA for organization admins and superadmins.
  One organization per admin is an MVP workflow limit, not a permanent data-model rule.
- The 2026-10-27 architecture note proposed a purpose-built application with Astro public
  pages, a React and TypeScript admin SPA, a narrow Cloudflare Worker API, Supabase Auth
  and PostgreSQL, and separate public and private media in R2; Algolia and Quill were
  candidates. Accepted [ADR-0006](../../docs/adr/0006-nextjs-vinext-migration.md) supersedes
  the Astro public shell with Next.js Pages Router through vinext on Cloudflare Workers. The
  remaining technology preferences and candidates MUST NOT be treated as validated production
  choices until their security, accessibility, deployment, operational, and cost assumptions
  pass proof of concept. Production runtime and cache verification remain open for the
  accepted public stack under Principles V and VIII.
- Public search and cache data MUST be derived from canonical records. Publish,
  unpublish, suspension, and deletion flows MUST remove stale public visibility; failed
  synchronization MUST be repairable through retry or reconciliation.

## Development Workflow and Quality Gates

1. Before a feature is specified or built, check its fit with the MVP boundary and record
   any unresolved domain, privacy, accessibility, or platform decision as open.
2. Before adopting a platform or editor, exercise the relevant vertical slice in the
   intended environment. Documentation claims alone do not close a proof-of-concept gate.
3. For authorization changes, test direct requests, guessed identifiers, cross-organization
   reads and writes, ownership changes, media access, bulk paths where present, and stale
   sessions. For publication changes, test removal from public reads and search.
4. For user-facing changes, test the critical journey with keyboard and accessibility
   checks appropriate to the control. For data or deployment changes, verify migrations,
   rollback or restore, and projection reconciliation where affected.
5. Review each change for unintended scope growth, unsafe disclosure, type weakening,
   unnecessary dependencies, and undocumented manual operations. Report which checks ran
   and which behaviors remain unverified.
6. When a change adopts or pivots an architectural decision, check that its brief record
   is included in `docs/adr/` before treating the decision as settled.

## Governance

This constitution governs Civil Portal specifications, plans, tasks, and implementation.
An amendment MUST be proposed in the constitution file with a reason, a sync impact report,
and a review of affected feature artifacts. The project maintainer MUST approve the
amendment before it is treated as adopted; any incompatible existing work MUST receive an
explicit migration or remediation plan. The temporary sync impact report MUST be removed
before commit.

Version this document as MAJOR.MINOR.PATCH: increment MAJOR for incompatible principle or
governance changes, MINOR for new principles or materially expanded guidance, and PATCH
for clarifications without changed obligations. Ratification remains the original adoption
date; Last Amended changes on each adopted edit. Every feature review MUST check its spec,
plan, tasks, and delivered behavior against the current constitution and document any
exception for maintainer approval. An exception MUST NOT silently weaken the trust or
privacy boundaries above.

**Version**: 1.4.0 | **Ratified**: 2026-10-31 | **Last Amended**: 2026-12-15
