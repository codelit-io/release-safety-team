# Simulation - Autonomous Release Team

Dry-run Autonomous Release Team from trigger to final output without calling external tools.

Trigger: App Event: release.requested

| Step | Actor | Model | Tools | Gate | Output |
| --- | --- | --- | --- | --- | --- |
| 1 | Issue Scoper | Fast evidence model | GitHub issue context | Auto-run with audit log | Strict JSON preserving repository, issueNumber, and releaseRequest while adding releaseTitle from the issue, baseBranch from GitHub, selectedPaths, patchPath, and a safe releaseBranch |
| 2 | Patch Planner | Balanced code reasoning model | Selected repository files, GitHub Actions checks | Auto-run with audit log | Strict JSON preserving repository, issueNumber, releaseTitle, baseBranch, selectedPaths, patchPath, releaseBranch, and releaseRequest while adding patchContent, prBody, issueUpdate, and channelUpdate |
| 3 | Release Builder | Structured code model | Create release branch, Commit reviewed patch, Create Vercel preview | Human approval required before write/destructive action | Strict JSON preserving all release fields plus deploymentId and previewUrl from Vercel evidence |
| 4 | Branch Check Verifier | Fast evidence model | Release branch checks | Auto-run with audit log | Strict JSON preserving release fields plus branchCheckStatus and checkEvidence |
| 5 | Preview Verifier | Visual verification model | Browser Operator QA | Auto-run with audit log | Strict JSON preserving all release fields plus qaStatus, evidenceSummary, and a channelUpdate grounded in the current Browser QA result |
| 6 | Approved Shipper | Structured output model | Open release pull request, Promote verified deployment, Post release proof, Update source issue | Human approval required before write/destructive action | Pull request, promotion, Slack, GitHub issue, and Run Receipt evidence |

## Trace Events

- trigger.received - App Event: release.requested
- step.1.model_route - Fast evidence model
- step.1.tool_call - GitHub issue context
- step.1.audit_logged - Issue Scoper
- step.1.artifact_ready - Strict JSON preserving repository, issueNumber, and releaseRequest while adding releaseTitle from the issue, baseBranch from GitHub, selectedPaths, patchPath, and a safe releaseBranch
- step.2.model_route - Balanced code reasoning model
- step.2.tool_call - Selected repository files
- step.2.tool_call - GitHub Actions checks
- step.2.audit_logged - Patch Planner
- step.2.artifact_ready - Strict JSON preserving repository, issueNumber, releaseTitle, baseBranch, selectedPaths, patchPath, releaseBranch, and releaseRequest while adding patchContent, prBody, issueUpdate, and channelUpdate
- step.3.model_route - Structured code model
- step.3.tool_call - Create release branch
- step.3.tool_call - Commit reviewed patch
- step.3.tool_call - Create Vercel preview
