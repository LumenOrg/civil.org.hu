## Project governance

Read and comply with `.specify/memory/constitution.md`.

Follow applicable architecture decisions in `docs/adr/` and directory-specific `AGENTS.md` instructions.

## Delivery requirements

- Release-relevant application changes MUST include an appropriate Changeset.
- Developer documentation MUST be updated in the same change when implementation, architecture, configuration, or operational behavior changes.
- Documentation-only and test-only changes do not require a Changeset unless they affect a versioned package's delivered behavior.

Keep implementation and verification proportionate to the actual product requirements. Prefer maintainable, idiomatic solutions over speculative optimization and unnecessary abstractions.

## Verification and resource efficiency

Run fast, targeted checks required to validate the current implementation.

Prefer maintainer-executed verification for expensive or long-running operations, including:

- Complete browser regression suites.
- Clean-checkout dependency installation.
- Full dual-runtime production builds.
- Multi-process persistence and restart tests.
- Deployment packaging dry runs.

When such verification is required, provide the exact commands, working directory, prerequisites, and expected results, then stop for maintainer feedback.

Avoid repeated polling, processing unnecessarily verbose successful command output, and rerunning previously successful checks without a relevant code change.

Do not mark unexecuted verification as passed. Record maintainer-reported results separately from agent-executed checks.

Investigate failures using focused commands and relevant error output before requesting another complete verification run.
