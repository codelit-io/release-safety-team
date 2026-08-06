import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { currentEnvironment } from "./environments";

export interface ModelRoute {
  task: string;
  provider: string;
  model: string;
}

// Model routing declared in the Codelit builder (agent-workflow/model-routing.md).
export const MODEL_ROUTES: ModelRoute[] = [
  {
    "task": "Bounded evidence extraction",
    "provider": "OpenRouter",
    "model": "Fast low-cost model"
  },
  {
    "task": "Evidence-backed decision",
    "provider": "Anthropic",
    "model": "Claude Sonnet class"
  },
  {
    "task": "Structured action handoff",
    "provider": "OpenAI",
    "model": "Structured output model"
  }
];

// The environment tier (src/agent-workflow/environments.ts) picks the default
// model used when a route falls back instead of naming a real id.
const TIER_DEFAULT_MODELS = {
  economy: { anthropic: "claude-haiku-4-5", openai: "gpt-4o-mini" },
  balanced: { anthropic: "claude-sonnet-4-6", openai: "gpt-4o-mini" },
  premium: { anthropic: "claude-sonnet-4-6", openai: "gpt-4o-mini" },
} as const;

function defaultModel(provider: "anthropic" | "openai"): string {
  if (provider === "anthropic" && process.env.AGENT_DEFAULT_MODEL) return process.env.AGENT_DEFAULT_MODEL;
  return TIER_DEFAULT_MODELS[currentEnvironment().modelTier][provider];
}

export function pickRoute(hint: string): ModelRoute {
  const lower = hint.toLowerCase();
  return (
    MODEL_ROUTES.find((route) => route.task && lower.includes(route.task.toLowerCase())) ||
    MODEL_ROUTES[0] || { task: "default", provider: "Anthropic", model: defaultModel("anthropic") }
  );
}

function isAnthropicRoute(route: ModelRoute) {
  return /anthropic|claude/i.test(route.provider + " " + route.model);
}

// Builder model names can be labels ("Deep reasoning model"), so fall back to a real id.
function resolveModelId(route: ModelRoute) {
  const value = route.model.trim();
  const looksLikeId = value.includes("-") && /^[a-z0-9][a-z0-9.:/_-]*$/i.test(value);
  if (looksLikeId) return value;
  return defaultModel(isAnthropicRoute(route) ? "anthropic" : "openai");
}

let anthropic: Anthropic | null = null;
let openai: OpenAI | null = null;

export async function callModel(route: ModelRoute, system: string, user: string): Promise<string> {
  if (isAnthropicRoute(route)) {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error("Set ANTHROPIC_API_KEY (see agent-workflow/runtime.env.example) or reroute this task to another provider.");
    }
    anthropic ||= new Anthropic();
    const response = await anthropic.messages.create({
      model: resolveModelId(route),
      max_tokens: currentEnvironment().maxTokens,
      system,
      messages: [{ role: "user", content: user }],
    });
    return response.content.map((block) => (block.type === "text" ? block.text : "")).join("");
  }

  if (!process.env.OPENAI_API_KEY) {
    throw new Error("Set OPENAI_API_KEY (or OPENAI_BASE_URL + key for an OpenAI-compatible router). See agent-workflow/runtime.env.example.");
  }
  openai ||= new OpenAI({ baseURL: process.env.OPENAI_BASE_URL || undefined });
  const response = await openai.chat.completions.create({
    model: resolveModelId(route),
    max_tokens: currentEnvironment().maxTokens,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
  });
  return response.choices[0]?.message?.content || "";
}
