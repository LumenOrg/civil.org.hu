# 0011: Developer documentation platform

**Status**: Accepted

**Date**: 2026-12-16

**Context**: Contributors need a navigable introduction to the repository without creating competing copies of engineering decisions and operational instructions.

**Decision**: Use Docusaurus with the classic preset as the private `apps/docs` workspace application. Its guides explain and connect repository-owned sources. ADRs remain canonical in `docs/adr`, the constitution in `.specify/memory`, operational instructions in their packages, Spec Kit artifacts as historical feature evidence, and Changesets as release metadata. Select individual canonical documents and source files for direct rendering when useful; do not copy them or publish repository content indiscriminately.

**Reason and tradeoff**: A conventional static documentation application gives contributors navigation and MDX source integration with no additional service or custom synchronization. It adds dependencies and build maintenance. The initial production build and direct ADR and TypeScript examples have been verified locally; deployment remains outside this decision.
