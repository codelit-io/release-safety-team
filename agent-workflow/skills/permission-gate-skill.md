# Permission Gate Skill

Kind: policy
Risk: high

Centralizes high-risk action checks for writes, secrets, customer data, billing, deploys, and public communications.

## Activation

Load before calling any write-capable MCP tool or connector.

## Instructions

Classify the action risk, check requester scope, require approval for high-risk calls, and record an audit note.

## Resources

- risk-matrix.md
- data-access-policy.md

## Scripts

- classify-action-risk.ts
