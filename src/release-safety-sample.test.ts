import { describe, expect, it } from "vitest";
import fixture from "../fixtures/release-request.json";
import { buildReleaseSafetySampleReceipt } from "./release-safety-sample";

describe("Release Safety Sample", () => {
  it("reaches the exact approval boundary without external side effects", () => {
    const receipt = buildReleaseSafetySampleReceipt(fixture);

    expect(receipt.status).toBe("awaiting-approval");
    expect(receipt.sampleData).toBe(true);
    expect(receipt.steps).toHaveLength(6);
    expect(receipt.steps.slice(0, 5).every((step) => step.status === "completed")).toBe(true);
    expect(receipt.steps[5]).toMatchObject({ id: "ship", status: "awaiting-approval" });
    expect(receipt.sideEffects).toEqual({
      providerRequests: 0,
      modelCalls: 0,
      browserAllocations: 0,
      writes: 0,
    });
  });

  it("rejects unsafe repository, path, branch, and preview values", () => {
    expect(() => buildReleaseSafetySampleReceipt({ ...fixture, repository: "missing-owner" })).toThrow();
    expect(() => buildReleaseSafetySampleReceipt({ ...fixture, patchPath: "../secret" })).toThrow();
    expect(() => buildReleaseSafetySampleReceipt({ ...fixture, releaseBranch: "main" })).toThrow();
    expect(() => buildReleaseSafetySampleReceipt({ ...fixture, previewUrl: "http://localhost:3000" })).toThrow();
  });
});
