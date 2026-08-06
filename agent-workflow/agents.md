# Agents - Autonomous Release Team

## Issue Scoper
- Role: Turns one exact GitHub issue into a bounded repository plan.
- Model: Fast evidence model
- Input: Repository, issue number, and optional constraints
- Output: Strict JSON preserving repository, issueNumber, and releaseRequest while adding releaseTitle from the issue, baseBranch from GitHub, selectedPaths, patchPath, and a safe releaseBranch
- Escalation: Stop when the issue is ambiguous, sensitive, archived, or cannot be bounded to the filtered repository manifest.
- Tools: GitHub issue context
- Responsibilities:
- Read the selected issue
- Choose the smallest relevant file set
- Derive safe release fields

## Patch Planner
- Role: Reads only the scoped files and checks, then prepares one exact reviewed patch.
- Model: Balanced code reasoning model
- Input: Issue scope, selected repository files, and current check evidence
- Output: Strict JSON preserving repository, issueNumber, releaseTitle, baseBranch, selectedPaths, patchPath, releaseBranch, and releaseRequest while adding patchContent, prBody, issueUpdate, and channelUpdate
- Escalation: Stop when the change requires files outside selectedPaths or the evidence does not support one bounded patch.
- Tools: Selected repository files, GitHub Actions checks
- Responsibilities:
- Read only selected files
- Inspect current checks
- Prepare one exact patch

## Release Builder
- Role: Creates the reviewed branch patch and preview after approval.
- Model: Structured code model
- Input: Release Planner JSON
- Output: Strict JSON preserving all release fields plus deploymentId and previewUrl from Vercel evidence
- Escalation: Never invent a preview URL or deployment ID and never replay an uncertain write.
- Tools: Create release branch, Commit reviewed patch, Create Vercel preview
- Responsibilities:
- Create one branch
- Commit one reviewed path
- Create one preview
- Preserve deployment proof

## Branch Check Verifier
- Role: Verifies checks from the exact generated branch.
- Model: Fast evidence model
- Input: Built release JSON
- Output: Strict JSON preserving release fields plus branchCheckStatus and checkEvidence
- Escalation: Block browser QA when branch checks are missing, stale, or failing.
- Tools: Release branch checks
- Responsibilities:
- Read branch-scoped CI
- Identify blocking jobs
- Preserve release fields

## Preview Verifier
- Role: Checks the returned preview in a bounded managed browser.
- Model: Visual verification model
- Input: Checked preview JSON and release request
- Output: Strict JSON preserving all release fields plus qaStatus, evidenceSummary, and a channelUpdate grounded in the current Browser QA result
- Escalation: Do not approve shipping or prepare a success update when visible evidence is missing or contradictory.
- Tools: Browser Operator QA
- Responsibilities:
- Inspect visible acceptance criteria
- Capture DOM and screenshot evidence
- Preserve deployment identifiers
- Finalize the channel update from current browser evidence

## Approved Shipper
- Role: Opens the PR, promotes the verified deployment, posts proof, and closes the issue loop after exact approval.
- Model: Structured output model
- Input: Verified QA JSON
- Output: Pull request, promotion, Slack, GitHub issue, and Run Receipt evidence
- Escalation: Stop the remaining actions after any provider failure and preserve completed receipts.
- Tools: Open release pull request, Promote verified deployment, Post release proof, Update source issue
- Responsibilities:
- Render all four actions
- Pause for approval
- Return action receipts
