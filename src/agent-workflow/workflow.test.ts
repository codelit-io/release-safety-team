import { describe, expect, it } from "vitest";
import workflow from "../../agent-workflow/workflow.json";

describe("workflow contract", () => {
  it("has a title, agents, and steps", () => {
    expect(workflow.title.length).toBeGreaterThan(0);
    expect(workflow.agents.length).toBeGreaterThan(0);
    expect(workflow.steps.length).toBeGreaterThan(0);
  });

  it("routes every step to a named actor", () => {
    for (const step of workflow.steps) {
      expect(step.actor.length).toBeGreaterThan(0);
    }
  });

  it("declares guardrails when high-risk tools exist", () => {
    const tools = workflow.tools as Array<{ riskLevel?: string }>;
    const highRisk = tools.filter((tool) => tool.riskLevel === "high");
    if (highRisk.length > 0) {
      expect(workflow.guardrails.length).toBeGreaterThan(0);
    }
  });

  it("orchestrator module loads without credentials", async () => {
    const orchestrator = await import("./orchestrator");
    expect(typeof orchestrator.runAgentWorkflow).toBe("function");
  });
});
