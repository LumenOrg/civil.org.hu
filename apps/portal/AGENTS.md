<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Civil Portal routing

Follow accepted [ADR-0006](../../docs/adr/0006-nextjs-vinext-migration.md): the public app uses Next.js Pages Router in `pages/`, with vinext for the Cloudflare Worker build. Do not create an `app/` directory for this app. An empty `app/` directory makes vinext select App Router and changes its build path. Use the Pages Router guides under `node_modules/next/dist/docs/pages/` when implementing routes; App Router guidance, RSC boundaries, and `use client` directives do not apply to the current route tree. Preserve the generated Next.js agent blocks above.
