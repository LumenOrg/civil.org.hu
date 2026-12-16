# Working with coding agents

Start by locating the relevant code, tests, package scripts, constitution, root and directory-specific [AGENTS.md](https://agents.md/) instructions, and applicable ADRs. Give the agent the objective, scope, constraints, acceptance criteria, and exclusions. Ask it to inspect existing conventions before changing them. Tool instructions are context, not a substitute for review.

Select a model and reasoning effort suitable for the uncertainty and consequences: a narrow edit may need less deliberation than an authorization or architecture decision. Balance inference cost and speed against the cost of failure and review. For long work, keep a compact record of decisions, evidence, open questions, and changed files; check the actual working tree and artifacts when resuming. Break work into meaningful increments that can be reviewed and verified independently.

When repeated prompts produce the same failure, inspect the error and assumptions, reduce the problem, or ask for a decision. Do not keep asking for a different answer until the tests pass. Choose targeted checks based on risk and the repository's verification guidance; record expensive checks that remain for a maintainer. See [Codex documentation](https://developers.openai.com/codex/) for a practical agent and [Docusaurus documentation](https://docusaurus.io/docs) for this documentation site.

## Reusable prompts

Adapt this implementation prompt to the actual task:

```text
Inspect the relevant code, tests, AGENTS.md instructions, and ADRs first.
Goal: [observable outcome]. Scope: [files or behavior].
Constraints: [architecture, accessibility, security, compatibility].
Acceptance: [specific cases and evidence]. Exclude: [out-of-scope work].
Implement the smallest coherent change, run targeted checks, and report
actual results, assumptions, and unresolved limitations. Ask before [restricted action].
```

A review prompt should ask for evidence, not reassurance:

```text
Review this diff against [requirements and relevant rules]. Identify concrete
regressions, security and accessibility risks, missing edge cases, and weak tests.
Cite files and explain impact. Separate observed facts from assumptions;
report checks actually run and any important gaps. Do not modify files.
```
