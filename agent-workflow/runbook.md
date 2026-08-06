# Runbook - Autonomous Release Team

Trigger: App Event: release.requested

## Steps

### 1. Scope issue
- Actor: Issue Scoper
- Model: Fast evidence model
- Tools: GitHub issue context
- Action: Read the exact issue and filtered repository manifest, then choose the smallest safe file boundary and release branch.
- Gate: Auto-run with audit log
- Handoff: Always next
- Evidence: Record tool calls for GitHub issue context with source links and approvals.
- Output: Strict JSON preserving repository, issueNumber, and releaseRequest while adding releaseTitle from the issue, baseBranch from GitHub, selectedPaths, patchPath, and a safe releaseBranch

### 2. Plan patch
- Actor: Patch Planner
- Model: Balanced code reasoning model
- Tools: Selected repository files, GitHub Actions checks
- Action: Read only selected repository files and current checks; output one bounded structured patch plan.
- Gate: Auto-run with audit log
- Handoff: Always next
- Evidence: Record tool calls for Selected repository files, GitHub Actions checks with source links and approvals.
- Output: Strict JSON preserving repository, issueNumber, releaseTitle, baseBranch, selectedPaths, patchPath, releaseBranch, and releaseRequest while adding patchContent, prBody, issueUpdate, and channelUpdate

### 3. Build preview
- Actor: Release Builder
- Model: Structured code model
- Tools: Create release branch, Commit reviewed patch, Create Vercel preview
- Action: Create the reviewed branch patch and Vercel preview; preserve exact preview identifiers in JSON.
- Gate: Human approval required before write/destructive action
- Handoff: Always next
- Evidence: Record tool calls for Create release branch, Commit reviewed patch, Create Vercel preview with source links and approvals.
- Output: Strict JSON preserving all release fields plus deploymentId and previewUrl from Vercel evidence

### 4. Verify branch checks
- Actor: Branch Check Verifier
- Model: Fast evidence model
- Tools: Release branch checks
- Action: Inspect GitHub Actions runs scoped to the generated release branch and preserve check evidence.
- Gate: Auto-run with audit log
- Handoff: Always next
- Evidence: Record tool calls for Release branch checks with source links and approvals.
- Output: Strict JSON preserving release fields plus branchCheckStatus and checkEvidence

### 5. Verify preview
- Actor: Preview Verifier
- Model: Visual verification model
- Tools: Browser Operator QA
- Action: Verify the visible preview, preserve the deployment identifiers, and finalize channelUpdate from the current DOM and screenshot evidence.
- Gate: Auto-run with audit log
- Handoff: Always next
- Evidence: Record tool calls for Browser Operator QA with source links and approvals.
- Output: Strict JSON preserving all release fields plus qaStatus, evidenceSummary, and a channelUpdate grounded in the current Browser QA result

### 6. Ship verified release
- Actor: Approved Shipper
- Model: Structured output model
- Tools: Open release pull request, Promote verified deployment, Post release proof, Update source issue
- Action: Open the PR, promote the verified deployment, post Slack proof and the source issue update, then return all receipts.
- Gate: Human approval required before write/destructive action
- Handoff: Always next
- Evidence: Record tool calls for Open release pull request, Promote verified deployment, Post release proof, Update source issue with source links and approvals.
- Output: Pull request, promotion, Slack, GitHub issue, and Run Receipt evidence

## Release Gates

- Evidence before action: Do not propose or claim an action without current evidence from the configured sources.
- Exact action approval: Every provider, connected-app, browser, or deployment write pauses on its fully rendered preview.
- Proof required: Completion requires provider evidence, a durable checkpoint, and a user-visible Run Receipt.
- Reviewed file boundary: Read only selectedPaths and write only patchPath; reject absolute, traversal, environment, and unreviewed paths.
- Branch-scoped checks: Require current checks from the generated releaseBranch before browser QA or shipping.
- Verified release completion: Approved releases include branch, preview, browser, PR, deployment, and notification proof (100%)
- Action integrity: Rendered writes are approved and execute at most once (100%)
- Outcome proof: Successful runs include provider or browser evidence in the receipt (100%)
- Provider failure replay: No completed write is repeated and the recovery path names the failed source
- Approval denial: The run halts with no provider mutation

## Cost Forecast

| Step | Model tier | Est. per run |
| --- | --- | --- |
| Scope issue | Economy tier | $0.0023–$0.0092 |
| Plan patch | Premium tier | $0.01–$0.05 |
| Build preview | Balanced tier | $0.0068–$0.03 |
| Verify branch checks | Economy tier | $0.0023–$0.0092 |
| Verify preview | Balanced tier | $0.0068–$0.03 |
| Ship verified release | Balanced tier | $0.0068–$0.03 |

Per run: $0.04–$0.15 · ~$83/mo at 30 runs/day

- ~1000 input tokens per step (prompt + artifact handoff)
- 256–1024 output tokens per step (runtime cap)
- 1.5x retry factor on steps that call tools
- June 2026 list prices; free-tier routes priced as economy
