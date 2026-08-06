# Workflow Contract Skill

Kind: workflow
Risk: medium

Loads the workflow goal, allowed actions, escalation policy, and output contract before the agent plans work.

## Activation

Load before task planning, tool selection, or final response generation.

## Instructions

Treat the workflow spec as the source of truth. Confirm trigger, requester, allowed tools, approval requirements, and expected output before acting.

## Resources

- workflow.json
- approval-policy.md
- operator-runbook.md

## Scripts

- validate-workflow-contract.ts
