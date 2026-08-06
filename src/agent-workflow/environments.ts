export interface EnvironmentProfile {
  name: string;
  modelTier: "economy" | "balanced" | "premium";
  maxTokens: number;
  autoApprove: boolean;
}

// Environment profiles: dev favors cheap, frictionless iteration; staging and
// prod keep human approval gates on and prod gets the premium tier + budget.
export const ENVIRONMENTS: Record<"dev" | "staging" | "prod", EnvironmentProfile> = {
  dev: { name: "dev", modelTier: "economy", maxTokens: 1024, autoApprove: true },
  staging: { name: "staging", modelTier: "balanced", maxTokens: 1024, autoApprove: false },
  prod: { name: "prod", modelTier: "premium", maxTokens: 2048, autoApprove: false },
};

// AGENT_WORKFLOW_ENV picks the profile; unknown or unset values fall back to dev.
export function currentEnvironment(): EnvironmentProfile {
  const name = process.env.AGENT_WORKFLOW_ENV || "dev";
  if (name === "dev" || name === "staging" || name === "prod") return ENVIRONMENTS[name];
  return ENVIRONMENTS.dev;
}
