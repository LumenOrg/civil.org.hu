# Developer documentation

From the repository root, run `pnpm install --frozen-lockfile`, then `pnpm docs:dev` (port 3002) or `pnpm docs:build`. The build is written to ignored `apps/docs/build`.

The site owns explanatory guides only. ADRs in `docs/adr`, the constitution, package READMEs, Spec Kit artifacts, and Changesets retain their existing ownership. Import only deliberately selected public files. The historical ADR and TypeScript example demonstrate direct integration; review their contents before changing their imports. No deployment is configured.
