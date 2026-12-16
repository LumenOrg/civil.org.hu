# AI-assisted engineering

This guide is for contributors using coding agents, including students joining Civil Portal. Start with [workflow selection](./ai-engineering/workflows.md), then use the pages on [Spec Kit](./ai-engineering/spec-kit.md), [human review and safety](./ai-engineering/review.md), and [working with agents](./ai-engineering/agents.md). The [case studies](./ai-engineering/examples.md) connect these practices to this repository.

## What the terms mean

In his [February 2, 2025 description](https://x.com/karpathy/status/1886192184808149383), Andrej Karpathy described **vibe coding** as letting the AI drive while paying little attention to the code itself:

> I "Accept All" always, I don't read the diffs anymore.

He framed it as an amusing approach for throwaway weekend projects. Today people also use the term more broadly for almost any natural-language-assisted coding; ask what they mean before assuming the original sense.

**AI-assisted software engineering** uses AI to help investigate, design, implement, or review software while people retain responsibility for the requirements, decisions, code, verification, maintenance, and consequences. Manually written code is not inherently better; both human and AI output need appropriate review.

> The distinction between vibe coding and AI-assisted engineering is not how much code AI writes, but how much engineering responsibility humans retain.

**Specification-driven development** is one methodology within AI-assisted engineering: a human-reviewed specification guides planning, implementation, and acceptance. A formal spec is not necessary for every change.

| Concern | Exploratory vibe coding | AI-assisted engineering |
| --- | --- | --- |
| Requirements and architecture | Often emerge through experimentation | Intent, constraints, and meaningful decisions are made explicit |
| Comprehension and maintenance | The code may be treated as disposable | Contributors understand and can maintain the change |
| Verification and accountability | A promising result may be enough for exploration | Evidence is matched to risk; people accept responsibility for the result |

Vibe coding is useful for experiments, disposable prototypes, and learning. Before an exploratory result becomes maintained product code, validate its requirements, design, security, accessibility, behavior, and maintainability as appropriate. A convincing demo is a starting point, not acceptance evidence.

:::info Canonical rules
The [constitution](https://github.com/LumenOrg/civil.org.hu/blob/master/.specify/memory/constitution.md), [root AGENTS.md](https://github.com/LumenOrg/civil.org.hu/blob/master/AGENTS.md), applicable directory instructions, and [ADRs](https://github.com/LumenOrg/civil.org.hu/tree/master/docs/adr) govern the work. This guide explains their application and does not replace them. Repository links may require access to the project.
:::
