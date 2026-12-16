---
slug: /
title: Getting started
---

Civil Portal helps people discover civic organizations and events. The current public application is a prototype using fictional local fixtures; it is not a production publishing system.

## Local development

Use Node.js 22.23.4 or newer on a supported even-numbered release and pnpm 12.16.1. From the repository root:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

The portal runs at http://127.0.0.1:3001. Run `pnpm docs:dev` for this site on port 3002, or `pnpm docs:build` to build it. No database or credentials are needed for the fixture portal.

## Repository and first contribution

`apps/portal` contains the public application and its operational README; `apps/docs` owns these guides. `docs/adr` holds decisions, `.specify/memory` the constitution, `specs` historical feature artifacts, and `.changeset` release metadata. Read the root and relevant directory `AGENTS.md` instructions before changing code. Choose a bounded issue, inspect existing behavior, make a focused change, run relevant checks, and describe evidence and remaining gaps in review.
