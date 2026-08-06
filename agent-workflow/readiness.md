# Agent Readiness - Autonomous Release Team

Score: 9/10 (Launch-ready)

| Check | Status | Detail | Next action |
| --- | --- | --- | --- |
| Operating brief | Pass | Workflow has a named goal, audience, and description. | Tighten the goal, audience, and operating boundary. |
| Trigger surface | Pass | At least one clear start mode exists. | Add chat, Slack, webhook, schedule, or app-event triggers. |
| Agent ownership | Pass | Specialist agents have roles, outputs, and model preferences. | Split planning, execution, verification, and policy into named agents. |
| Tool contract | Pass | Tools have auth modes, descriptions, and risk levels. | Add the app, repo, browser, data, or runtime tools the workflow needs. |
| Risk gates | Pass | High-risk actions have explicit approval gates. | Add a human approval step, high-severity guardrail, or approval harness. |
| Skills | Pass | Reusable behavior is packaged as skills. | Add policy, tool-use, workflow, and eval skills so prompts stay modular. |
| MCP layer | Pass | MCP exposes tools and resources behind approval policy. | Add MCP servers for tools, resources, prompts, and workspace roots. |
| Model routing | Pass | Task routes define models and fallbacks. | Route classification, planning, tool execution, and final response separately. |
| Runtime services | Needs work | Queue, credentials, memory, and trace storage are represented. | Add queue/worker, credential vault, memory ledger, and trace/replay services. |
| Eval harness | Pass | Automated checks exist before production actions. | Add regression evals, replay cases, approval checks, or sandbox harnesses. |
