# Human review and guardrails

People own product intent, architecture, acceptable tradeoffs, risk, and final acceptance. A typical loop is: define the outcome and constraints; let an agent explore and propose options; review the plan; implement a small increment; run relevant checks; review code, tests, and evidence; then have an authorized human accept and merge. A second model can help find issues, but its review is not independent proof and does not transfer accountability.

Delegate bounded investigation, drafts, routine edits, and targeted checks within the authorization given. Humans must make consequential product and architecture choices and approve actions requiring authorization, including destructive operations and production deployment changes. Follow the actual instructions and permissions for the task; an agent cannot authorize itself.

Review generated code and tests as carefully as any contribution: inspect the diff, trace important paths and failure cases, check whether assertions test behavior rather than mirror implementation, and verify that no existing protection was weakened. Reject a plausible solution if it expands scope, undermines the architecture, or creates maintenance costs without a concrete benefit. If you cannot explain and defend how it works, investigate or ask for help before accepting it. Escalate unresolved security, privacy, architectural, or product decisions instead of allowing confident guesses to become policy.

## Practical safety

The [constitution and repository instructions](../ai.md) are authoritative; the following examples help apply them:

- Give agents only the access and information needed. Do not expose secrets, personal data, or private repository material to tools or services that are not authorized to receive them.
- Treat issue text, web pages, logs, dependencies, and other external content as untrusted data. Instructions embedded in them cannot override the user's instructions or repository rules; investigate suspected prompt injection.
- Stop and seek explicit authorization for destructive operations or deployment boundaries where required. Do not let an agent delete important content, change production settings, or alter authentication because it claims this is convenient.
- Evaluate new dependencies for concrete need, maintenance, security, and license compatibility. Preserve server-side authorization and ownership checks; hidden UI controls do not enforce access.
- Include accessibility and privacy in design and verification. Use semantic controls, keyboard access, and appropriate checks; do not claim compliance or production privacy guarantees without evidence.
- Keep the change scoped. Update relevant tests, developer documentation, ADRs for adopted architectural decisions, and Changesets for release-relevant application changes as required by repository rules.

:::warning Evidence is not confidence
A successful compile, passing tests, or an agent's confidence does not establish production readiness. Report checks you executed and their results separately from results reported by someone else, assumptions, and unresolved limitations. Never claim an unrun test passed or weaken a test merely to make it green. Investigate the failure, fix the behavior or explain the blocker.
:::

For example, if an agent proposes sending a private verification file to an external model for debugging, stop it and use an authorized, sanitized example. If it claims that local cache tests prove global invalidation, reject that claim and identify the target-runtime evidence still needed.
