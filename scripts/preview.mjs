import { readFile } from "node:fs/promises";

const workflow = JSON.parse(await readFile(new URL("../agent-workflow/workflow.json", import.meta.url), "utf8"));
console.log("\n" + workflow.title);
console.log(workflow.description + "\n");
for (const [index, step] of workflow.steps.entries()) {
  const agent = workflow.agents.find((candidate) => candidate.id === step.actor);
  const gate = step.handoffMode === "needs-approval" || step.actor === "human" ? " [approval]" : "";
  console.log(String(index + 1).padStart(2, "0") + ". " + step.title + " - " + (agent?.name || step.actor) + gate);
  console.log("    " + step.action);
}
console.log("\nNo model, connector, or hosted Codelit call was made.\n");
