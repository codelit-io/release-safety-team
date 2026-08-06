import { runAgentWorkflow } from "./orchestrator";

const input = process.argv.slice(2).join(" ") || "Sample trigger payload. Replace with a real event.";

runAgentWorkflow(input)
  .then((result) => {
    console.log(JSON.stringify(result, null, 2));
    process.exit(result.ok ? 0 : 1);
  })
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
