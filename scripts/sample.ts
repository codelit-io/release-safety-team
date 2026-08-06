import { readFile } from "node:fs/promises";
import { buildReleaseSafetySampleReceipt, type ReleaseSafetyFixture } from "../src/release-safety-sample";

const fixture = JSON.parse(
  await readFile(new URL("../fixtures/release-request.json", import.meta.url), "utf8"),
) as ReleaseSafetyFixture;
const receipt = buildReleaseSafetySampleReceipt(fixture);

console.log("\nRelease Safety Team Sample");
console.log("No account, model key, browser allocation, provider request, or external write.\n");
for (const [index, step] of receipt.steps.entries()) {
  console.log(String(index + 1).padStart(2, "0") + ". " + step.title + " [" + step.status + "]");
  console.log("    " + step.evidence);
}
console.log("\nSample Run Receipt\n" + JSON.stringify(receipt, null, 2) + "\n");
