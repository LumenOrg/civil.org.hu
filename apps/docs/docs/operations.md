# Operations

The portal README in `apps/portal` is the canonical source for build, local Worker preview, cache testing, deployment commands, and environment requirements. The fixture prototype needs no credentials. Keep secrets out of documentation and source examples.

The production Worker and remote cache need further operational verification. Regeneration intervals are eligibility thresholds, not guarantees of timely removal. Real publication remains gated on cross-region invalidation and recovery evidence. The docs site is prepared for `docs.civil.org.hu`; no deployment or infrastructure has been configured.
