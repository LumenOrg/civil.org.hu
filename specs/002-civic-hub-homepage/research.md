# Phase 0 Research: Civic Hub Homepage

## Decision 1: Keep this slice in the existing public prototype

**Decision**: Extend `apps/portal` with a homepage hub and a `/search` route. Reuse its catalog loader, filter functions, profile routes, and existing search/results components. Add no service or production dependency.

**Rationale**: `apps/portal/src/pages/HomePage.tsx` already owns the complete discovery journey. The new requirement changes where results appear, not what data source or search engine is needed. The constitution requires a focused discovery slice and treats the future API/search platform as unproven choices.

**Alternatives considered**: A separate application or new backend would add routing, deployment, and operational work without providing value for the local fixture prototype. Leaving results on home fails FR-002.

## Decision 2: Make URL criteria the search-page contract

**Decision**: Use `/search` with validated `type`, `topic`, and `place` query parameters. Home keeps draft criteria and navigates only on valid submit. The results page derives visible controls and results from the URL, updates results immediately on edits, and replaces the current URL during live refinement rather than adding a history entry per keystroke. Initial home submission adds a history entry. Unknown values use a safe default with a visible correction notice. The search card needs initial/controlled topic and place values so browser history and refreshed URLs match its visible controls.

**Rationale**: URL criteria satisfy direct access and refresh while keeping the present `filterCatalog.ts` rules. Current `SearchSentence.tsx` has internal ComboBox state, so simply moving `HomePage` state into another component would leave visible values out of sync after direct navigation or back/forward.

**Alternatives considered**: Navigation state alone loses criteria on refresh. Local storage creates hidden stale state. Pushing a history entry for every typed character makes Back unusable.

## Decision 3: Keep nearby position private and transient

**Decision**: A `place=near` URL value may record the visitor's choice, but never coordinates. On a fresh direct visit or refresh, show a separate “A helyzetem használata” action; do not request permission automatically or show broad results as though they were nearby. This action must work even if the place control already reads Near me. The visitor can choose a listed place/Anywhere instead. A successful home-to-results submission can carry the position only in transient navigation state, which must be disregarded after refresh. Preserve the existing denial fallback and stale-callback guard.

**Rationale**: FR-005 requires a fresh explicit choice while existing nearby behavior requests permission only after selection. A marker makes the displayed criteria honest without leaking a precise location into a shareable URL.

**Alternatives considered**: Coordinates in query parameters are a privacy leak. Silently converting a near URL to Anywhere would display results for a different criterion without notice. Persisting position is unnecessary for the prototype.

## Decision 4: Curate featured content by reference

**Decision**: Keep small ordered lists of organization and event IDs as editorial selections. Resolve them against the already-public catalog, drop missing IDs, cap each list at three, and filter featured events by the current Hungarian date. Show eligible events by soonest start. Recompute date-sensitive sections at the Hungarian day boundary while the page remains open. If the catalog fails to load, show a retry state distinct from no featured content. The fixture catalog has no publication status: removal from it can be tested here, while real unpublication must be enforced and tested by the future server projection.

**Rationale**: This keeps selection separate from search relevance and avoids a new publishing model. `Catalog` currently contains only fictional public fixtures; future canonical publication checks must happen before data reaches this public projection.

**Alternatives considered**: A `featured` property on canonical entities would mix editorial placement with entity facts. Automatically using the newest records would misrepresent “featured” and cannot guarantee useful upcoming events.

## Decision 5: Model co-hosting explicitly

**Decision**: Add an optional co-host organization relationship to events while retaining the existing broader contributor relationship. For an organization profile, include events where it is organizer or co-host, deduplicate by event ID, give organizer role precedence if both are present, group by Hungarian local day, sort upcoming ascending and past descending, and keep groups current at midnight. Show co-hosts distinctly on event profiles.

**Rationale**: Current `Event.contributorIds` and the event-page label “Közreműködők” mean contributors, not necessarily co-hosts. Treating all contributors as co-hosts would assert an unsupported role. The current fixture may be intentionally assigned co-host status for demo coverage, but that is a fixture decision, not an inference about future content.

**Alternatives considered**: Reusing `contributorIds` would be a misleading domain shortcut. Replacing it entirely would lose the existing contributor meaning and broaden this feature.

## Decision 6: Keep news manual and branding consistent

**Decision**: Add a small typed list of static news/grant items with title, source name, publication date, summary, and kind, but no outbound URL in this prototype. Validate basic shape and show only editorially selected items. Use verified attribution or visibly fictional examples; do not invent an open grant deadline. Reproduce the exact logo mark from the inline SVG in `public/index.html` once for the portal header, replacing the current text symbol on all portal routes through shared header rendering. Use existing Carbon controls, layout components, Tiles, and card compositions; apply project/Carbon design tokens for layout refinements.

**Rationale**: Static attributed items meet the requested hub function without launching a posts workflow, RSS integration, or new external-URL handling in a browser-only prototype. The SVG is a product-specific identity asset and is an appropriate documented exception to Carbon-first component composition. The current header in `apps/portal/src/App.tsx` renders `✳`, while the coming-soon page already has the intended mark.

**Alternatives considered**: External news links would require server-side URL validation/rendering under the constitution, expanding this static prototype. RSS or a CMS adds editorial and reliability questions outside scope. A generic custom card library duplicates Carbon and existing cards. Copying the SVG into each page creates drift; one shared portal header use covers its public routes.

## Constitution gate conclusion

The proposal is a public discovery slice with no authentication, private evidence, or publishing-permission changes. Static attributed news is an explicitly requested editorial block, not a new self-service post system, and introduces no external destination URLs. The constitution release gate remains conditional on the critical keyboard/assistive-technology journeys. Future outbound news links, real-content publication, and RSS workflows remain separate decisions; prototype fixture filtering does not prove production unpublication.
