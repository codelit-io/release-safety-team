export interface ReleaseSafetyFixture {
  repository: string;
  issueNumber: number;
  issueTitle: string;
  releaseBranch: string;
  patchPath: string;
  previewUrl: string;
}

export interface ReleaseSafetySampleStep {
  id: string;
  title: string;
  status: "completed" | "awaiting-approval";
  evidence: string;
}

export function buildReleaseSafetySampleReceipt(fixture: ReleaseSafetyFixture) {
  if (!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}\/[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(fixture.repository)) {
    throw new Error("repository must use owner/repository format");
  }
  if (!Number.isSafeInteger(fixture.issueNumber) || fixture.issueNumber < 1) {
    throw new Error("issueNumber must be a positive integer");
  }
  const branchSegments = fixture.releaseBranch.split("/");
  if (branchSegments[0] !== "codelit" || branchSegments.length < 2 || branchSegments.some((segment) => !segment || segment === "." || segment === ".." || !/^[A-Za-z0-9._-]+$/.test(segment))) {
    throw new Error("releaseBranch must stay inside the codelit namespace");
  }
  const pathSegments = fixture.patchPath.split("/");
  if (pathSegments.some((segment) => !segment || segment === "." || segment === ".." || !/^[A-Za-z0-9_. -]+$/.test(segment))) {
    throw new Error("patchPath must be a relative repository path");
  }
  const preview = new URL(fixture.previewUrl);
  if (preview.protocol !== "https:" || preview.username || preview.password || (preview.port && preview.port !== "443") || !preview.hostname.endsWith(".vercel.app")) {
    throw new Error("previewUrl must be an HTTPS Vercel preview");
  }

  const steps: ReleaseSafetySampleStep[] = [
    { id: "scope", title: "Scope issue", status: "completed", evidence: "fixture://github/issue.json" },
    { id: "plan", title: "Plan patch", status: "completed", evidence: "fixture://release/patch-plan.json" },
    { id: "build", title: "Build preview", status: "completed", evidence: "fixture://vercel/deployment.json" },
    { id: "checks", title: "Verify branch checks", status: "completed", evidence: "fixture://github/checks.json" },
    { id: "browser", title: "Verify preview", status: "completed", evidence: "fixture://browser/qa.json" },
    { id: "ship", title: "Ship verified release", status: "awaiting-approval", evidence: "fixture://approval/exact-actions.json" },
  ];

  return {
    receiptVersion: 1,
    workflow: "Release Safety Team",
    mode: "sample",
    sampleData: true,
    status: "awaiting-approval",
    source: {
      provider: "GitHub fixture",
      repository: fixture.repository,
      issueNumber: fixture.issueNumber,
      issueTitle: fixture.issueTitle,
    },
    release: {
      branch: fixture.releaseBranch,
      patchPath: fixture.patchPath,
      previewUrl: preview.toString(),
    },
    steps,
    pendingAction: {
      title: "Approve pull request, promotion, and notification",
      reason: "The Sample stops before consequential actions.",
    },
    sideEffects: {
      providerRequests: 0,
      modelCalls: 0,
      browserAllocations: 0,
      writes: 0,
    },
  } as const;
}
