# AI-assisted engineering

AI amplifies engineering capability; people retain ownership of decisions, quality, safety, and outcomes. Human review, appropriate approval, and evidence-based verification remain essential.

[GitHub Spec Kit](https://github.com/github/spec-kit) is the established workflow for substantial product features. Match formality to risk: direct implementation can suit small maintenance; bounded features can use a lightweight specification; complex or security-critical features need the full specification-driven workflow. Keep existing specs as historical evidence rather than regenerating them casually.

Coding agents must respect scope, authorization, privacy, security, accessibility, and dependency constraints. Never report an unexecuted test as passed. Evolve code, tests, documentation, architectural decisions, and applicable Changesets together. The canonical rules are in `.specify/memory/constitution.md` and the root and relevant directory `AGENTS.md` files. See [Codex documentation](https://developers.openai.com/codex/), [AGENTS.md](https://agents.md/), and [Docusaurus documentation](https://docusaurus.io/docs) for their respective tools.
