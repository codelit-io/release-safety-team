# Tool Catalog - Autonomous Release Team

| Tool | Type | Auth | Risk | Use |
| --- | --- | --- | --- | --- |
| GitHub issue context | repo | oauth | low | Read the exact selected issue, default branch, and a filtered repository path manifest without reading file contents. |
| Selected repository files | knowledge | oauth | low | Read only the repository guidance and run-selected files needed for this change. |
| GitHub Actions checks | runtime | oauth | low | Inspect recent GitHub Actions checks before preparing the release artifact. |
| Create release branch | repo | oauth | medium | Create one reviewed release branch from the base branch in the run brief. |
| Commit reviewed patch | repo | oauth | high | Commit one bounded patch to the exact reviewed path. |
| Create Vercel preview | runtime | oauth | medium | Create a preview from the reviewed release branch in the selected GitHub-linked Vercel project. |
| Release branch checks | runtime | oauth | low | Inspect checks scoped to the generated release branch before browser verification. |
| Browser Operator QA | browser | none | low | Inspect the exact preview URL returned by the prior release step and capture current evidence. |
| Open release pull request | repo | oauth | medium | Open the verified release candidate against the reviewed base branch. |
| Promote verified deployment | runtime | oauth | high | Promote only the deployment preserved in the QA handoff. |
| Post release proof | communication | oauth | medium | Post the Browser QA result and verified release proof to the selected channel. |
| Update source issue | ticketing | oauth | medium | Post the pull request and release evidence back to the exact source issue. |
