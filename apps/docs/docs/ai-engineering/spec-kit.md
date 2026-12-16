# Specification-driven development

[GitHub Spec Kit](https://github.com/github/spec-kit) provides a workflow and tools for developing from specifications. Consult its documentation for current commands and options. Civil Portal uses its artifacts and adds project-specific capability gates, incremental validation, and evidence records where the risk warrants them.

| Stage | Input and purpose | Output and human review |
| --- | --- | --- |
| Constitution | Project principles and constraints | The existing [constitution](https://github.com/LumenOrg/civil.org.hu/blob/master/.specify/memory/constitution.md) governs all stages. Amendments follow its approval process. |
| Specify | Human product intent and scope | A feature spec describes behavior and acceptance criteria. Review outcomes, boundaries, and missing requirements. |
| Clarify, when needed | Ambiguities in the spec | Resolve consequential questions with the responsible person; update the spec rather than silently guessing. |
| Plan | Reviewed spec, existing architecture, and constraints | A technical plan records approach, tradeoffs, and open decisions. Review it before implementation. |
| Tasks | Spec and plan | Ordered, reviewable tasks connect implementation and verification to outcomes. Review dependencies and gates. |
| Implement | Reviewed artifacts and repository context | Work in increments, preserve scope, and keep artifacts current as decisions change. |
| Verify and accept | Acceptance criteria, implementation, and observed results | Record what ran, results, limitations, and outstanding gates; a human decides acceptance. |

In this project a capability gate tests a prerequisite before dependent work begins. Passing one gate authorizes its defined next step; it does not prove the entire feature or production readiness. Trace a requirement through the plan and tasks to actual verification evidence, rather than treating checked boxes as proof by themselves.

If implementation exposes a flawed assumption or architectural obstacle, stop the workaround loop. Explain the evidence and options, obtain the appropriate decision, and revise the existing spec or plan and affected tasks. Preserve their history and existing decisions; do not regenerate them casually.

For an actual example, read the ISR [spec](https://github.com/LumenOrg/civil.org.hu/blob/master/specs/007-static-first-isr-cache/spec.md), [plan](https://github.com/LumenOrg/civil.org.hu/blob/master/specs/007-static-first-isr-cache/plan.md), [tasks](https://github.com/LumenOrg/civil.org.hu/blob/master/specs/007-static-first-isr-cache/tasks.md), [capability record](https://github.com/LumenOrg/civil.org.hu/blob/master/specs/007-static-first-isr-cache/capability-record.md), and [verification](https://github.com/LumenOrg/civil.org.hu/blob/master/specs/007-static-first-isr-cache/verification.md).
