import readline from "node:readline/promises";
import { writeFile } from "node:fs/promises";
import { chromium, type Page } from "playwright-core";
import { currentEnvironment } from "./environments";

const CONNECTOR_IDS = ["github","jira","notion","linear","figma","slack","gitlab","bitbucket","vercel"] as const;
export type ConnectorId = (typeof CONNECTOR_IDS)[number];
export type ExecutorId = "connector-read" | "connector-action" | "custom-action" | "provider-operation" | "github-actions" | "architecture-docs" | "browser";

export interface ExecutableTool {
  name: string;
  connectorId?: ConnectorId;
  executorId?: ExecutorId;
  executionConfig?: {
    connectorScope?: { scopeId: string; scopeLabel: string };
    architecturePaths?: string[];
    architecturePathsHandoffField?: string;
    githubIssueContext?: {
      issueNumberHandoffField: string;
      includeRepositoryPaths?: boolean;
    };
    connectorAction?: Record<string, unknown>;
    customAction?: Record<string, unknown>;
    providerOperation?: Record<string, unknown>;
    importedOpenApi?: Record<string, unknown>;
    githubActions?: { operation?: "inspect" | "dispatch" | "rerun-failed" | "cancel"; workflowId?: string; ref?: string; runId?: number };
    browser?: {
      startUrl?: string;
      startUrlHandoffField?: string;
      approvedDomainHandoffField?: string;
      approvedDomains?: string[];
      sessionId?: string;
      mode?: "read" | "write";
      persistSession?: boolean;
      maxDurationSeconds?: number;
      goal?: string;
      goalHandoffField?: string;
      successCriteria?: string;
      successCriteriaHandoffField?: string;
      actions?: Array<{
        type: "navigate" | "observe" | "wait" | "screenshot" | "click" | "fill" | "press" | "select";
        url?: string;
        target?: { kind: "role" | "label" | "text" | "testId"; value: string; name?: string; exact?: boolean };
        value?: string;
        key?: string;
      }>;
    };
  };
  requiresApproval: boolean;
}

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error("Missing required connector setting: " + name);
  return value;
}

function pairScope(name: string): string {
  const value = required(name);
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(value)) throw new Error(name + " must use owner/repository format");
  return value.split("/").map(encodeURIComponent).join("/");
}

function identifier(name: string, pattern: RegExp): string {
  const value = required(name);
  if (!pattern.test(value)) throw new Error("Invalid connector scope in " + name);
  return value;
}

async function requestData(url: string, init: RequestInit = {}): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    if (!response.ok) throw new Error("Connector request failed with HTTP " + response.status);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

function boundedJson(data: unknown): string {
  return JSON.stringify(data).slice(0, 12_000);
}

async function requestJson(url: string, init: RequestInit = {}): Promise<string> {
  return boundedJson(await requestData(url, init));
}

function githubHeaders() {
  return { Authorization: "Bearer " + required("GITHUB_TOKEN"), Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
}

async function githubActions(config: NonNullable<ExecutableTool["executionConfig"]>["githubActions"] = { operation: "inspect" }): Promise<string> {
  const repo = pairScope("GITHUB_REPOSITORY");
  if (config?.operation && config.operation !== "inspect") {
    const path = config.operation === "dispatch"
      ? "/actions/workflows/" + encodeURIComponent(config.workflowId || "") + "/dispatches"
      : config.operation === "rerun-failed"
        ? "/actions/runs/" + config.runId + "/rerun-failed-jobs"
        : "/actions/runs/" + config.runId + "/cancel";
    const response = await fetch("https://api.github.com/repos/" + repo + path, {
      method: "POST",
      headers: { ...githubHeaders(), "Content-Type": "application/json" },
      ...(config.operation === "dispatch" ? { body: JSON.stringify({ ref: config.ref }) } : {}),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.status !== 204) throw new Error("GitHub Actions operation failed with HTTP " + response.status);
    return boundedJson({ operation: config.operation, status: "accepted", evidence: "https://github.com/" + decodeURIComponent(repo) + "/actions" });
  }
  const response = await requestData("https://api.github.com/repos/" + repo + "/actions/runs?per_page=10", { headers: githubHeaders() }) as { workflow_runs?: Array<Record<string, unknown>> };
  const runs = Array.isArray(response.workflow_runs) ? response.workflow_runs.slice(0, 10) : [];
  const withJobs = await Promise.all(runs.map(async (run, index) => {
    const id = typeof run.id === "number" && Number.isSafeInteger(run.id) ? run.id : 0;
    if (!id || index >= 3) return { ...run, jobs: [] };
    const jobs = await requestData("https://api.github.com/repos/" + repo + "/actions/runs/" + id + "/jobs?per_page=20", { headers: githubHeaders() }) as { jobs?: unknown[] };
    return { ...run, jobs: Array.isArray(jobs.jobs) ? jobs.jobs.slice(0, 20) : [] };
  }));
  return boundedJson({ runs: withJobs });
}

function safeRepositoryPath(path: string): boolean {
  if (!path || path.length > 240 || path.startsWith("/") || path.endsWith("/") || path.includes("\\")) return false;
  return path.split("/").every((segment) => Boolean(segment) && segment !== "." && segment !== ".." && /^[A-Za-z0-9_. -]+$/.test(segment));
}

async function githubDocuments(paths: string[] = []): Promise<string> {
  const repo = pairScope("GITHUB_REPOSITORY");
  const selected = (paths.length ? paths : ["README.md", "docs/architecture.md", "docs/ARCHITECTURE.md", "ARCHITECTURE.md"])
    .filter(safeRepositoryPath).slice(0, 5);
  if (!selected.length) throw new Error("Architecture document paths are invalid");
  const documents = await Promise.all(selected.map(async (path) => {
    const encoded = path.split("/").map(encodeURIComponent).join("/");
    try {
      const file = await requestData("https://api.github.com/repos/" + repo + "/contents/" + encoded, { headers: githubHeaders() }) as { type?: string; encoding?: string; content?: string; size?: number; html_url?: string };
      if (file.type !== "file" || file.encoding !== "base64" || typeof file.content !== "string" || (file.size || 0) > 120_000) return null;
      return { path, htmlUrl: file.html_url || "", content: Buffer.from(file.content.replace(/\s+/g, ""), "base64").toString("utf8").slice(0, 12_000) };
    } catch {
      return null;
    }
  }));
  const available = documents.filter(Boolean);
  if (!available.length) throw new Error("No configured architecture documents were readable");
  return boundedJson({ documents: available });
}

type BrowserConfig = NonNullable<NonNullable<ExecutableTool["executionConfig"]>["browser"]>;
type BrowserTarget = NonNullable<NonNullable<BrowserConfig["actions"]>[number]["target"]>;

function isAllowedBrowserUrl(raw: string, domains: string[]): boolean {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.username || url.password || (url.port && url.port !== "443") || url.hostname.includes(":")) return false;
    const host = url.hostname.toLowerCase();
    return domains.some((domain) => host === domain || host.endsWith("." + domain));
  } catch {
    return false;
  }
}

function browserLocator(page: Page, target: BrowserTarget) {
  if (target.kind === "role") return page.getByRole(target.value as never, { name: target.name, exact: target.exact });
  if (target.kind === "label") return page.getByLabel(target.value, { exact: target.exact });
  if (target.kind === "text") return page.getByText(target.value, { exact: target.exact });
  return page.getByTestId(target.value);
}

async function browserWorker(config?: BrowserConfig): Promise<string> {
  const domains = Array.from(new Set((config?.approvedDomains || []).map((domain) => domain.trim().toLowerCase()))).slice(0, 10);
  const startUrl = config?.startUrl || "";
  if (!domains.length || !isAllowedBrowserUrl(startUrl, domains)) throw new Error("Browser Worker needs an HTTPS start URL inside 1-10 approved domains");
  if (config?.persistSession && !process.env.BROWSERBASE_CONTEXT_ID?.trim()) throw new Error("Set BROWSERBASE_CONTEXT_ID for a persistent Browser Worker session");
  const sessionResponse = await fetch("https://api.browserbase.com/v1/sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-BB-API-Key": required("BROWSERBASE_API_KEY") },
    body: JSON.stringify({
      projectId: required("BROWSERBASE_PROJECT_ID"),
      browserSettings: {
        viewport: { width: 1440, height: 900 },
        ...(config?.persistSession ? { context: { id: required("BROWSERBASE_CONTEXT_ID"), persist: true } } : {}),
      },
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!sessionResponse.ok) throw new Error("Browser provider request failed with HTTP " + sessionResponse.status);
  const session = await sessionResponse.json() as { connectUrl?: string };
  if (!session.connectUrl?.startsWith("wss://")) throw new Error("Browser provider returned an invalid session");
  const browser = await chromium.connectOverCDP(session.connectUrl, { timeout: 15_000 });
  try {
    const context = browser.contexts()[0] || await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: false });
    const page = context.pages()[0] || await context.newPage();
    const configured = config?.actions?.length ? config.actions : [{ type: "navigate" as const, url: startUrl }, { type: "observe" as const }, { type: "screenshot" as const }];
    const actions = configured.some((action) => action.type === "navigate") ? configured : [{ type: "navigate" as const, url: startUrl }, ...configured];
    const observations: string[] = [];
    const evidence: string[] = [];
    for (const action of actions.slice(0, 20)) {
      if (action.type === "navigate") {
        if (!action.url || !isAllowedBrowserUrl(action.url, domains)) throw new Error("Browser navigation is outside approved domains");
        await page.goto(action.url, { waitUntil: "domcontentloaded", timeout: 15_000 });
      } else if (action.type === "observe") {
        observations.push((await page.locator("body").innerText()).replace(/\s+/g, " ").trim().slice(0, 6_000));
      } else if (action.type === "screenshot") {
        const path = "browser-evidence-" + Date.now() + ".jpg";
        await writeFile(path, await page.screenshot({ type: "jpeg", quality: 55, animations: "disabled" }));
        evidence.push(path);
      } else {
        if (config?.mode !== "write" && ["click", "fill", "press", "select"].includes(action.type)) throw new Error("Browser writes require write mode and approval");
        if (!action.target) throw new Error("Browser action target is required");
        if (/password|token|secret|credit.?card|cvc|cvv|payment|purchase|delete|destroy/i.test(action.target.value + " " + (action.target.name || ""))) throw new Error("Sensitive browser target is blocked");
        const locator = browserLocator(page, action.target).first();
        await locator.waitFor({ state: "visible", timeout: 10_000 });
        if (action.type === "wait") continue;
        if (action.type === "click") await locator.click();
        else if (action.type === "fill") await locator.fill(action.value || "");
        else if (action.type === "press") await locator.press(action.key || "Enter");
        else await locator.selectOption(action.value || "");
      }
      if (!isAllowedBrowserUrl(page.url(), domains)) throw new Error("Browser navigation left approved domains");
    }
    return boundedJson({ untrustedBrowserContent: observations, finalUrl: page.url(), evidence });
  } finally {
    await browser.close();
  }
}

const adapters: Record<ConnectorId, () => Promise<string>> = {
  github: async () => {
    const repo = pairScope("GITHUB_REPOSITORY");
    return requestJson("https://api.github.com/repos/" + repo + "/issues?state=open&per_page=12", {
      headers: githubHeaders(),
    });
  },
  jira: async () => {
    const site = identifier("JIRA_SITE_ID", /^[A-Za-z0-9-]+$/);
    const project = identifier("JIRA_PROJECT_KEY", /^[A-Za-z0-9_-]+$/);
    const jql = encodeURIComponent('project = "' + project + '" ORDER BY created DESC');
    return requestJson("https://api.atlassian.com/ex/jira/" + encodeURIComponent(site) + "/rest/api/3/search?jql=" + jql + "&maxResults=12&fields=summary,status,labels", {
      headers: { Authorization: "Bearer " + required("JIRA_TOKEN"), Accept: "application/json" },
    });
  },
  notion: async () => {
    const page = identifier("NOTION_PAGE_ID", /^[A-Za-z0-9-]+$/);
    return requestJson("https://api.notion.com/v1/blocks/" + encodeURIComponent(page) + "/children?page_size=50", {
      headers: { Authorization: "Bearer " + required("NOTION_TOKEN"), "Notion-Version": "2022-06-28" },
    });
  },
  linear: async () => requestJson("https://api.linear.app/graphql", {
    method: "POST",
    headers: { Authorization: required("LINEAR_TOKEN"), "Content-Type": "application/json" },
    body: JSON.stringify({
      query: "query($teamId: String!) { team(id: $teamId) { issues(first: 12, orderBy: createdAt) { nodes { identifier title state { name } labels { nodes { name } } } } } }",
      variables: { teamId: required("LINEAR_TEAM_ID") },
    }),
  }),
  figma: async () => {
    const file = identifier("FIGMA_FILE_KEY", /^[A-Za-z0-9_-]+$/);
    return requestJson("https://api.figma.com/v1/files/" + encodeURIComponent(file) + "?depth=2", {
      headers: { Authorization: "Bearer " + required("FIGMA_TOKEN") },
    });
  },
  slack: async () => {
    const channel = identifier("SLACK_CHANNEL_ID", /^[A-Z0-9]{3,32}$/);
    return requestJson("https://slack.com/api/conversations.history?channel=" + encodeURIComponent(channel) + "&limit=15", {
      headers: { Authorization: "Bearer " + required("SLACK_TOKEN") },
    });
  },
  gitlab: async () => {
    const project = identifier("GITLAB_PROJECT_ID", /^[0-9]+$/);
    const headers = { Authorization: "Bearer " + required("GITLAB_TOKEN") };
    const [tree, mergeRequests] = await Promise.all([
      requestJson("https://gitlab.com/api/v4/projects/" + encodeURIComponent(project) + "/repository/tree?per_page=50", { headers }),
      requestJson("https://gitlab.com/api/v4/projects/" + encodeURIComponent(project) + "/merge_requests?state=opened&per_page=10", { headers }),
    ]);
    return JSON.stringify({ tree, mergeRequests }).slice(0, 12_000);
  },
  bitbucket: async () => {
    const repo = pairScope("BITBUCKET_REPOSITORY");
    const headers = { Authorization: "Bearer " + required("BITBUCKET_TOKEN") };
    const [metadata, pullRequests] = await Promise.all([
      requestJson("https://api.bitbucket.org/2.0/repositories/" + repo, { headers }),
      requestJson("https://api.bitbucket.org/2.0/repositories/" + repo + "/pullrequests?state=OPEN&pagelen=10", { headers }),
    ]);
    return JSON.stringify({ metadata, pullRequests }).slice(0, 12_000);
  },
  vercel: async () => {
    const project = identifier("VERCEL_PROJECT_ID", /^prj_[A-Za-z0-9]+$/);
    const url = new URL("https://api.vercel.com/v6/deployments");
    url.searchParams.set("projectId", project);
    url.searchParams.set("limit", "10");
    if (process.env.VERCEL_TEAM_ID?.trim()) url.searchParams.set("teamId", process.env.VERCEL_TEAM_ID.trim());
    return requestJson(url.toString(), { headers: { Authorization: "Bearer " + required("VERCEL_TOKEN") } });
  },
};

export async function writeTrace(event: string, payload: unknown) {
  console.log(JSON.stringify({ ts: new Date().toISOString(), event, payload }));
}

// Human-in-the-loop gate. The dev environment profile auto-approves; staging and
// prod always gate. Interactive runs prompt in the terminal; headless runs deny
// by default (set AGENT_AUTO_APPROVE=true to bypass while developing).
export async function requireApproval(request: { stepId: string; tool: string; args: Record<string, unknown> }): Promise<boolean> {
  await writeTrace("approval.requested", request);
  if (currentEnvironment().autoApprove) {
    await writeTrace("approval.granted", { ...request, via: "env.autoApprove" });
    return true;
  }
  if (process.env.AGENT_AUTO_APPROVE === "true") {
    await writeTrace("approval.granted", { ...request, via: "AGENT_AUTO_APPROVE" });
    return true;
  }
  if (!process.stdin.isTTY) {
    await writeTrace("approval.denied", { ...request, reason: "non-interactive run: set AGENT_AUTO_APPROVE=true to bypass in dev" });
    return false;
  }
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question("Approve " + request.tool + " for step " + request.stepId + "? [y/N] ");
  rl.close();
  const approved = answer.trim().toLowerCase().startsWith("y");
  await writeTrace(approved ? "approval.granted" : "approval.denied", request);
  return approved;
}

export async function runTool(tool: ExecutableTool, args: Record<string, unknown>) {
  if (tool.executorId === "custom-action") {
    throw new Error("Custom API, webhook, and MCP actions require a Codelit interactive or hosted run so encrypted owner credentials, exact approval, pinned HTTPS, and at-most-once evidence remain enforced: " + tool.name);
  }
  if (tool.executorId === "provider-operation") {
    throw new Error("Native provider operations require a Codelit interactive or hosted run so vaulted owner accounts, exact approval, pinned HTTPS, and receipts remain enforced: " + tool.name);
  }
  if (tool.executorId !== "browser" && !tool.connectorId) throw new Error("No live adapter for design-only tool: " + tool.name);
  if (tool.executorId === "connector-action") {
    throw new Error("Connected-app writes require a Codelit interactive or hosted run so owner-scoped credentials, exact approval, and at-most-once evidence remain enforced: " + tool.name);
  }
  await writeTrace("tool.call", { name: tool.name, connectorId: tool.connectorId, executorId: tool.executorId, args });
  const data = tool.executorId === "browser"
    ? await browserWorker(tool.executionConfig?.browser)
    : tool.executorId === "github-actions"
    ? await githubActions(tool.executionConfig?.githubActions)
    : tool.executorId === "architecture-docs" && tool.connectorId === "github"
      ? await githubDocuments(tool.executionConfig?.architecturePaths)
      : await adapters[tool.connectorId!]();
  await writeTrace("tool.completed", { name: tool.name, connectorId: tool.connectorId, executorId: tool.executorId, chars: data.length });
  return { ok: true, tool: tool.name, connectorId: tool.connectorId, executorId: tool.executorId, data };
}
