# Autonomous Release Team Operator Skill

Kind: workflow
Risk: medium

A workflow skill that captures the operating contract, tool boundaries, and escalation rules for Autonomous Release Team.

## Activation

Load when this template starts planning, tool selection, or final response composition.

## Instructions

Confirm the trigger, requester, allowed tools, output contract, and approval gates before taking action. Keep facts source-linked and stop before any irreversible action.

## Resources

- workflow-contract.md
- tool-boundaries.md
- handoff-template.md

## Scripts

- validate-approval-gates.ts
- score-workflow-output.ts
