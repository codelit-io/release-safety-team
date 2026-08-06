# Approval Policy - Autonomous Release Team

## High-Risk Tools

- Commit reviewed patch: Commit one bounded patch to the exact reviewed path.
- Promote verified deployment: Promote only the deployment preserved in the QA handoff.

## Guardrails

- Evidence before action (high): Do not propose or claim an action without current evidence from the configured sources.
- Exact action approval (high): Every provider, connected-app, browser, or deployment write pauses on its fully rendered preview.
- Proof required (high): Completion requires provider evidence, a durable checkpoint, and a user-visible Run Receipt.
- Reviewed file boundary (high): Read only selectedPaths and write only patchPath; reject absolute, traversal, environment, and unreviewed paths.
- Branch-scoped checks (high): Require current checks from the generated releaseBranch before browser QA or shipping.

## Minimum Rule

Any tool call that writes customer, billing, production, security, or repository state must request approval and write an audit event before execution.
