# Choosing a workflow

Match the process to complexity, uncertainty, reversibility, and potential impact. Increase formality when a wrong decision would be hard to reverse, cross a trust boundary, or need agreement across multiple parts of the system. Reduce it for a familiar, localized change. The constitution and applicable quality requirements apply at every level.

| Workflow | Appropriate example | Useful outcome |
| --- | --- | --- |
| Direct implementation | Fix a known label or update a documentation link | A focused diff and relevant checks |
| Lightweight specification | Add a bounded filter with identifiable acceptance criteria | A short description of behavior, edge cases, and acceptance checks; use the existing issue or change description if sufficient |
| Full Spec Kit | Introduce a caching architecture, assess an uncertain platform, or change authorization | Reviewed requirements, decisions, tasks, gates, and evidence |

These are judgment aids, not new mandatory artifacts. A small-looking change to authorization or private data can have high impact. Conversely, a long but mechanical content edit need not become a feature project. When uncertainty changes, revisit the workflow with the maintainer.
