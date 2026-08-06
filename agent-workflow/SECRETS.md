# Secrets Manifest - Autonomous Release Team

Every credential this workflow needs, where it is used, and where to set it.
Copy `agent-workflow/runtime.env.example` to `.env` for local runs and fill the values below.

**Never commit `.env` (or any secret value) to the repository.** The generated `.gitignore` already excludes it, so keep it that way.

| Secret | Used by | Environments | Where to set |
| --- | --- | --- | --- |
| `ANTHROPIC_API_KEY` | Model routes: Evidence-backed decision | all | .env locally, secret manager in prod |
| `OPENAI_API_KEY` | Model routes: Bounded evidence extraction, Structured action handoff | all | .env locally, secret manager in prod |
| `GITHUB_TOKEN` | Tool: GitHub issue context — GitHub token with repository read access; Tool: Selected repository files — GitHub token with repository read access; Tool: GitHub Actions checks — GitHub token with repository read access; Tool: Create release branch — GitHub token with repository read access; Tool: Commit reviewed patch — GitHub token with repository read access; Tool: Release branch checks — GitHub token with repository read access; Tool: Open release pull request — GitHub token with repository read access; Tool: Update source issue — GitHub token with repository read access | all | .env locally, secret manager in prod |
| `GITHUB_REPOSITORY` | Tool: GitHub issue context — Repository scope as owner/repo; Tool: Selected repository files — Repository scope as owner/repo; Tool: GitHub Actions checks — Repository scope as owner/repo; Tool: Create release branch — Repository scope as owner/repo; Tool: Commit reviewed patch — Repository scope as owner/repo; Tool: Release branch checks — Repository scope as owner/repo; Tool: Open release pull request — Repository scope as owner/repo; Tool: Update source issue — Repository scope as owner/repo | all | .env locally, secret manager in prod |
| `VERCEL_TOKEN` | Tool: Create Vercel preview — Vercel access token; Tool: Promote verified deployment — Vercel access token | all | .env locally, secret manager in prod |
| `VERCEL_PROJECT_ID` | Tool: Create Vercel preview — Vercel project id; Tool: Promote verified deployment — Vercel project id | all | .env locally, secret manager in prod |
| `VERCEL_TEAM_ID` | Tool: Create Vercel preview — Vercel team id; Tool: Promote verified deployment — Vercel team id | optional | .env locally, secret manager in prod |
| `SLACK_TOKEN` | Tool: Post release proof — Slack token with channel history scopes | all | .env locally, secret manager in prod |
| `SLACK_CHANNEL_ID` | Tool: Post release proof — Slack channel id | all | .env locally, secret manager in prod |
| `BROWSERBASE_API_KEY` | Browser Worker: create isolated sessions | all | .env locally, secret manager in prod |
| `BROWSERBASE_PROJECT_ID` | Browser Worker: scope sessions to a project | all | .env locally, secret manager in prod |
| `BROWSERBASE_CONTEXT_ID` | Browser Worker: authenticated persistent Context | when persistSession is enabled | .env locally, secret manager in prod |
| `AUTONOMOUS_RELEASE_TEAM_WORKSPACE_MCP_API_KEY` | MCP server: Autonomous Release Team Workspace MCP (service-account) | all | .env locally, secret manager in prod |

Model provider keys are required wherever real model calls run. The nine Codelit connected-app adapters use the standard connector variables above and fail closed when a required token or scope is missing. Design-only tools still require a custom adapter before live use.
