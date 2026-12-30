import fs from "fs";
import path from "path";
import { spawn, type ChildProcessWithoutNullStreams } from "child_process";
import type {
  AnalyticsProviderId,
  AnalyticsProviderPersistedStatus,
  AnalyticsProviderStatus,
} from "./types";
import { normalizeTimezone } from "./normalization";
import { providerDispatchBudget, providerReportingPlan } from "./providerBudget";

export const GSC_SITE_URL = "https://itmart24.com/";
export const GA4_PROPERTY_ID = "509815873";
export const GA4_STREAM_ID = "12332876645";
export const GA4_HOSTNAME = "itmart24.com";
export const GA4_CHANNEL = "Organic Search";
export const GSC_SOURCE_IDENTITY = "https://itmart24.com/:web";
export const GA4_SOURCE_IDENTITY = "ga4:property:509815873:stream:12332876645:host:itmart24.com:channel:Organic Search";
export const GSC_TIMEZONE = "America/Los_Angeles";
export const ANALYTICS_QUERY_VERSIONS: Record<AnalyticsProviderId, number> = { gsc: 1, ga4: 2 };
export const MAX_COHORT_PRODUCTS = 33;
const DEFAULT_CACHE_TTL_MINUTES = 15;
const MAX_DATE_RANGE_DAYS = 90;
const GSC_DEFAULT_COMMAND = "C:/Users/PRATIKSHAM/.local/bin/gsc-mcp.exe";
const GA4_DEFAULT_COMMAND = "C:/Users/PRATIKSHAM/.local/bin/analytics-mcp.exe";
const DEFAULT_CREDENTIAL_PATH = "C:/Users/PRATIKSHAM/.codex/credentials/google-search-console.json";
const GSC_REGEX_LIMIT = 3600;
const GA4_REGEX_LIMIT = 3600;
const GA4_REPORT_LIMIT = 200;

export interface AnalyticsRequestAccounting {
  attemptedRequestCount: number;
  successfulRequestCount: number;
  failedRequestCount: number;
}

export class AnalyticsProviderError extends Error {
  provider: AnalyticsProviderId;
  code: string;
  status: number;
  attemptedRequestCount = 0;
  successfulRequestCount = 0;
  failedRequestCount = 0;
  constructor(provider: AnalyticsProviderId, code: string, message: string, status = 502) {
    super(sanitizeProviderMessage(message));
    this.name = "AnalyticsProviderError";
    this.provider = provider;
    this.code = code;
    this.status = status;
  }
}

export interface AnalyticsProviderFetchResult {
  provider: AnalyticsProviderId;
  rows: Array<Record<string, unknown>>;
  warnings: string[];
  requestCount: number;
  attemptedRequestCount: number;
  successfulRequestCount: number;
  failedRequestCount: number;
  metadata: Record<string, unknown>;
}

function createRequestAccounting(): AnalyticsRequestAccounting {
  return { attemptedRequestCount: 0, successfulRequestCount: 0, failedRequestCount: 0 };
}

export function getAnalyticsErrorAccounting(error: unknown): AnalyticsRequestAccounting | null {
  if (!error || typeof error !== "object") return null;
  const candidate = error as Partial<AnalyticsRequestAccounting>;
  if (
    typeof candidate.attemptedRequestCount !== "number"
    || typeof candidate.successfulRequestCount !== "number"
    || typeof candidate.failedRequestCount !== "number"
  ) return null;
  return {
    attemptedRequestCount: candidate.attemptedRequestCount,
    successfulRequestCount: candidate.successfulRequestCount,
    failedRequestCount: candidate.failedRequestCount,
  };
}

function attachRequestAccounting(provider: AnalyticsProviderId, error: unknown, accounting: AnalyticsRequestAccounting): AnalyticsProviderError {
  const wrapped = error instanceof AnalyticsProviderError
    ? error
    : new AnalyticsProviderError(provider, ["monitoring_budget_exhausted","monitoring_paused","monitoring_fence_lost"].includes((error as any)?.code) ? (error as any).code : "provider_error", error instanceof Error ? error.message : "Provider retrieval failed.");
  wrapped.attemptedRequestCount = accounting.attemptedRequestCount;
  wrapped.successfulRequestCount = accounting.successfulRequestCount;
  wrapped.failedRequestCount = accounting.failedRequestCount;
  return wrapped;
}

async function trackedCallTool(
  session: McpStdioSession,
  provider: AnalyticsProviderId,
  accounting: AnalyticsRequestAccounting,
  name: string,
  args: Record<string, unknown>
): Promise<unknown> {
  const budget = providerDispatchBudget.getStore();
  const reservation = budget ? await budget.before(provider) : null;
  accounting.attemptedRequestCount++;
  try {
    const result = await session.callTool(name, args);
    accounting.successfulRequestCount++;
    if (budget && reservation) await budget.after(reservation, true);
    return result;
  } catch (error) {
    if (accounting.successfulRequestCount + accounting.failedRequestCount < accounting.attemptedRequestCount) {
      accounting.failedRequestCount++;
      if (budget && reservation) await budget.after(reservation, false);
    }
    throw error;
  }
}

export interface ProviderRuntimeConfig {
  provider: AnalyticsProviderId;
  command: string;
  args: string[];
  commandAvailable: boolean;
  credentialsPath: string;
  credentialsAvailable: boolean;
  configured: boolean;
  liveEnabled: boolean;
  cacheTtlMinutes: number;
}

const toStr = (v: unknown) => String(v ?? "").trim();
const truncate = (v: unknown, max = 300) => sanitizeProviderMessage(v).slice(0, max);

export function sanitizeProviderMessage(value: unknown): string {
  return String(value ?? "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function envFlag(value: unknown): boolean {
  return ["1", "true", "yes", "on"].includes(toStr(value).toLowerCase());
}

export function isLiveAnalyticsEnabled(): boolean {
  return envFlag(process.env.AI_GROWTH_LIVE_ANALYTICS_ENABLED);
}

export function getAnalyticsCacheTtlMinutes(): number {
  const parsed = Number(process.env.AI_GROWTH_ANALYTICS_CACHE_TTL_MINUTES);
  if (!Number.isFinite(parsed) || parsed < 0) return DEFAULT_CACHE_TTL_MINUTES;
  return Math.min(Math.max(0, parsed), 1440);
}

export function maxDateRangeDays(): number {
  return MAX_DATE_RANGE_DAYS;
}

function credentialPath(): string {
  const configured = toStr(process.env.AI_GROWTH_GOOGLE_CREDENTIALS_PATH) || toStr(process.env.GOOGLE_APPLICATION_CREDENTIALS);
  if (configured) return path.resolve(configured);
  return path.resolve(DEFAULT_CREDENTIAL_PATH);
}

function parseArgsEnv(raw: unknown): string[] {
  const text = toStr(raw);
  if (!text) return [];
  try {
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) && parsed.every((v) => typeof v === "string") ? parsed : [];
  } catch {
    return [];
  }
}

function commandAvailable(command: string): boolean {
  if (!command) return false;
  if (path.isAbsolute(command) || command.includes("/") || command.includes("\\")) return fs.existsSync(command);
  return true;
}

export function getProviderRuntimeConfig(provider: AnalyticsProviderId): ProviderRuntimeConfig {
  const prefix = provider === "gsc" ? "AI_GROWTH_GSC" : "AI_GROWTH_GA4";
  const command = toStr(process.env[`${prefix}_MCP_COMMAND`]) || (provider === "gsc" ? GSC_DEFAULT_COMMAND : GA4_DEFAULT_COMMAND);
  const args = parseArgsEnv(process.env[`${prefix}_MCP_ARGS_JSON`]);
  const creds = credentialPath();
  const commandOk = commandAvailable(command);
  const credsOk = fs.existsSync(creds);
  return {
    provider,
    command,
    args,
    commandAvailable: commandOk,
    credentialsPath: creds,
    credentialsAvailable: credsOk,
    configured: commandOk && credsOk,
    liveEnabled: isLiveAnalyticsEnabled(),
    cacheTtlMinutes: getAnalyticsCacheTtlMinutes(),
  };
}

export function getProviderIdentity(provider: AnalyticsProviderId): { label: string; propertyIdentity: string; timezone: string | null; scope: string } {
  if (provider === "gsc") {
    return {
      label: "Google Search Console",
      propertyIdentity: GSC_SITE_URL,
      timezone: GSC_TIMEZONE,
      scope: "Web Search; cohort product page rows and separate query/page rows; top rows are not a complete query universe.",
    };
  }
  return {
    label: "Google Analytics 4",
    propertyIdentity: `property ${GA4_PROPERTY_ID} / web stream ${GA4_STREAM_ID}`,
    timezone: null,
    scope: "Property metadata timezone verified at retrieval; exact streamId 12332876645, storefront host itmart24.com, session default channel group Organic Search, cohort product landing pages only.",
  };
}

export function buildProviderStatus(
  provider: AnalyticsProviderId,
  persisted: AnalyticsProviderPersistedStatus | undefined,
  activeCacheEntries: number
): AnalyticsProviderStatus {
  const cfg = getProviderRuntimeConfig(provider);
  const identity = getProviderIdentity(provider);
  const lastError = persisted?.lastError ? truncate(persisted.lastError, 500) : null;
  let connectionStatus: AnalyticsProviderStatus["connectionStatus"];
  if (!cfg.configured) connectionStatus = "not_configured";
  else if (lastError) connectionStatus = "error";
  else if (persisted?.lastSuccessfulRetrievalAt) connectionStatus = "connected";
  else if (!cfg.liveEnabled) connectionStatus = "configured_not_authorized";
  else connectionStatus = "configured_not_verified";
  return {
    provider,
    label: identity.label,
    connectionStatus,
    configured: cfg.configured,
    liveRetrievalAuthorized: cfg.liveEnabled,
    propertyIdentity: identity.propertyIdentity,
    timezone: persisted?.lastVerifiedTimezone || identity.timezone || null,
    scope: identity.scope,
    cacheTtlMinutes: cfg.cacheTtlMinutes,
    activeCacheEntries,
    lastAttemptAt: persisted?.lastAttemptAt || null,
    lastSuccessfulRetrievalAt: persisted?.lastSuccessfulRetrievalAt || null,
    lastError,
    lastDateRangeStart: persisted?.lastDateRangeStart || null,
    lastDateRangeEnd: persisted?.lastDateRangeEnd || null,
    lastRowCount: persisted?.lastRowCount ?? null,
    lastWarnings: Array.isArray(persisted?.lastWarnings) ? persisted!.lastWarnings!.map((w) => truncate(w, 300)).slice(0, 20) : [],
    lastRequestCount: persisted?.lastAttemptedRequestCount ?? persisted?.lastRequestCount ?? null,
    lastAttemptedRequestCount: persisted?.lastAttemptedRequestCount ?? persisted?.lastRequestCount ?? null,
    lastSuccessfulRequestCount: persisted?.lastSuccessfulRequestCount ?? null,
    lastFailedRequestCount: persisted?.lastFailedRequestCount ?? null,
    lastVerifiedTimezone: persisted?.lastVerifiedTimezone || null,
    lastSourceIdentity: persisted?.lastSourceIdentity || null,
    lastEvidenceId: persisted?.lastEvidenceId || null,
  };
}

export function normalizeProviderUrl(raw: string): string {
  const value = toStr(raw);
  if (!value) return "";
  try {
    const u = new URL(value.startsWith("http") ? value : `${GSC_SITE_URL}${value.startsWith("/") ? "" : "/"}${value}`);
    u.hash = "";
    u.search = "";
    const p = u.pathname.replace(/\/+$/, "") || "/";
    return `${u.protocol}//${u.hostname.toLowerCase()}${p}`;
  } catch {
    return value.replace(/[#?].*$/, "").replace(/\/+$/, "").toLowerCase();
  }
}

export function extractProductHandles(urls: string[]): string[] {
  const handles = new Set<string>();
  for (const raw of urls) {
    try {
      const normalized = normalizeProviderUrl(raw);
      const u = new URL(normalized);
      const match = u.pathname.match(/^\/products\/([^/]+)$/i);
      if (match && match[1]) handles.add(match[1].toLowerCase());
    } catch {
      const match = toStr(raw).match(/\/products\/([^/?#]+)/i);
      if (match && match[1]) handles.add(match[1].toLowerCase());
    }
  }
  return Array.from(handles).sort();
}

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function cohortRegex(handles: string[], kind: "gsc" | "ga4"): string {
  const alternatives = handles.map(escapeRegex).join("|");
  return kind === "gsc"
    ? `^https?://(?:www\\.)?itmart24\\.com/products/(?:${alternatives})/?(?:\\?.*)?$`
    : `^/products/(?:${alternatives})/?(?:\\?.*)?$`;
}

function chunkHandles(handles: string[], kind: "gsc" | "ga4"): string[][] {
  const limit = kind === "gsc" ? GSC_REGEX_LIMIT : GA4_REGEX_LIMIT;
  const chunks: string[][] = [];
  let current: string[] = [];
  for (const handle of handles) {
    const candidate = [...current, handle];
    if (current.length && cohortRegex(candidate, kind).length > limit) {
      chunks.push(current);
      current = [handle];
    } else {
      current = candidate;
    }
  }
  if (current.length) chunks.push(current);
  if (chunks.some((chunk) => cohortRegex(chunk, kind).length > 4096)) {
    throw new AnalyticsProviderError(kind, "cohort_filter_too_large", "Cohort filter exceeds the provider expression limit.", 400);
  }
  if (chunks.length > 6) {
    throw new AnalyticsProviderError(kind, "cohort_filter_too_many_chunks", "Cohort filter would require more bounded provider requests than permitted.", 400);
  }
  return chunks;
}

function asRecord(value: unknown, provider: AnalyticsProviderId, message: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new AnalyticsProviderError(provider, "invalid_provider_response", message);
  return value as Record<string, unknown>;
}

function finiteNumber(value: unknown, field: string, provider: AnalyticsProviderId): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) return Number(value);
  throw new AnalyticsProviderError(provider, "invalid_provider_response", `Provider response has an invalid ${field} value.`);
}

function maybeFiniteNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const t = value.trim();
    if (!t) return null;
    const n = Number(t);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

type RpcResponse = { jsonrpc?: string; id?: number | string | null; result?: unknown; error?: { code?: number; message?: string } };

class McpStdioSession {
  private child: ChildProcessWithoutNullStreams;
  private provider: AnalyticsProviderId;
  private buffer = "";
  private nextId = 1;
  private pending = new Map<number, { resolve: (value: unknown) => void; reject: (error: Error) => void; timer: NodeJS.Timeout }>();
  private closed = false;
  private exitError: Error | null = null;
  private toolTimeoutMs: number;
  private initTimeoutMs: number;

  constructor(provider: AnalyticsProviderId, cfg: ProviderRuntimeConfig) {
    this.provider = provider;
    const initTimeout = Number(process.env.AI_GROWTH_MCP_INIT_TIMEOUT_MS) || 60000;
    this.toolTimeoutMs = Number(process.env.AI_GROWTH_MCP_TOOL_TIMEOUT_MS) || 120000;
    this.initTimeoutMs = Number.isFinite(initTimeout) && initTimeout > 0 ? initTimeout : 60000;
    const childEnv: Record<string, string | undefined> = {
      ...process.env,
      GOOGLE_APPLICATION_CREDENTIALS: process.env.GOOGLE_APPLICATION_CREDENTIALS || cfg.credentialsPath,
      GOOGLE_CLOUD_PROJECT: process.env.GOOGLE_CLOUD_PROJECT || "itmart24-seo-integration",
    };
    this.child = spawn(cfg.command, cfg.args, {
      stdio: ["pipe", "pipe", "pipe"],
      windowsHide: true,
      shell: false,
      env: childEnv,
    });
    this.child.stdout.setEncoding("utf8");
    this.child.stderr.setEncoding("utf8");
    this.child.stdout.on("data", (chunk: string) => this.onStdout(chunk));
    this.child.stderr.on("data", () => { /* Provider diagnostics are intentionally not logged or persisted. */ });
    this.child.on("error", (error: Error) => this.failAll(new AnalyticsProviderError(provider, "provider_spawn_error", `Unable to start ${provider.toUpperCase()} provider: ${error.message}`)));
    this.child.on("exit", (code: number | null) => {
      if (!this.closed && this.pending.size) {
        this.exitError = new AnalyticsProviderError(provider, "provider_exited", `${provider.toUpperCase()} provider exited before completing the request (code ${code ?? "unknown"}).`);
        this.failAll(this.exitError);
      }
    });
  }

  private onStdout(chunk: string) {
    this.buffer += chunk;
    if (this.buffer.length > 10_000_000) {
      this.failAll(new AnalyticsProviderError(this.provider, "provider_response_too_large", "Provider response exceeded the bounded buffer."));
      return;
    }
    let newline = this.buffer.indexOf("\n");
    while (newline >= 0) {
      const line = this.buffer.slice(0, newline).trim();
      this.buffer = this.buffer.slice(newline + 1);
      if (line) this.handleLine(line);
      newline = this.buffer.indexOf("\n");
    }
  }

  private handleLine(line: string) {
    let message: RpcResponse;
    try {
      message = JSON.parse(line) as RpcResponse;
    } catch {
      this.failAll(new AnalyticsProviderError(this.provider, "invalid_provider_protocol", "Provider returned a non-JSON MCP message."));
      return;
    }
    if (message.id === undefined || message.id === null) return;
    const id = Number(message.id);
    const pending = this.pending.get(id);
    if (!pending) return;
    this.pending.delete(id);
    clearTimeout(pending.timer);
    if (message.error) {
      pending.reject(new AnalyticsProviderError(this.provider, "provider_rpc_error", message.error.message || "Provider RPC request failed."));
      return;
    }
    pending.resolve(message.result);
  }

  private failAll(error: Error) {
    for (const [, pending] of this.pending) {
      clearTimeout(pending.timer);
      pending.reject(error);
    }
    this.pending.clear();
  }

  private send(message: Record<string, unknown>) {
    if (this.closed || this.child.stdin.destroyed) throw new AnalyticsProviderError(this.provider, "provider_unavailable", `${this.provider.toUpperCase()} provider stdin is closed.`);
    this.child.stdin.write(`${JSON.stringify(message)}\n`);
  }

  private request(method: string, params: Record<string, unknown>, timeoutMs: number): Promise<unknown> {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      if (this.exitError) return reject(this.exitError);
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new AnalyticsProviderError(this.provider, "provider_timeout", `${this.provider.toUpperCase()} provider request timed out.`));
      }, timeoutMs);
      if (typeof timer.unref === "function") timer.unref();
      this.pending.set(id, { resolve, reject, timer });
      try {
        this.send({ jsonrpc: "2.0", id, method, params });
      } catch (error) {
        clearTimeout(timer);
        this.pending.delete(id);
        reject(error instanceof Error ? error : new AnalyticsProviderError(this.provider, "provider_send_error", "Provider request could not be sent."));
      }
    });
  }

  async initialize(): Promise<void> {
    await this.request("initialize", {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: { name: "itmart24-admin-ai-growth-engine", version: "1.0.0" },
    }, this.initTimeoutMs);
    this.send({ jsonrpc: "2.0", method: "notifications/initialized", params: {} });
  }

  async callTool(name: string, args: Record<string, unknown>): Promise<unknown> {
    const raw = await this.request("tools/call", { name, arguments: args }, this.toolTimeoutMs);
    const result = asRecord(raw, this.provider, "Provider tool call returned an invalid MCP result.");
    const content = Array.isArray(result.content) ? result.content : [];
    const text = content
      .map((item) => item && typeof item === "object" && (item as any).type === "text" ? String((item as any).text ?? "") : "")
      .filter(Boolean)
      .join("\n")
      .trim();
    let payload: unknown = undefined;
    if (text) {
      try { payload = JSON.parse(text); }
      catch { payload = { error: text }; }
    } else if (result.structuredContent !== undefined) {
      payload = result.structuredContent;
    }
    if (payload && typeof payload === "object" && !Array.isArray(payload)) {
      const record = payload as Record<string, unknown>;
      if (record.error !== undefined) {
        const errorValue = record.error;
        const message = typeof errorValue === "string"
          ? errorValue
          : (errorValue && typeof errorValue === "object" ? toStr((errorValue as any).message || (errorValue as any).code) : "Provider returned an error.");
        const code = errorValue && typeof errorValue === "object" ? toStr((errorValue as any).code) : "";
        throw new AnalyticsProviderError(this.provider, code || "provider_error", message || "Provider returned an error.");
      }
    }
    if (result.isError === true) {
      throw new AnalyticsProviderError(this.provider, "provider_tool_error", text ? truncate(text, 500) : "Provider reported a tool error.");
    }
    if (payload === undefined) {
      throw new AnalyticsProviderError(this.provider, "invalid_provider_response", "Provider returned no structured tool result.");
    }
    return payload;
  }

  async close(): Promise<void> {
    if (this.closed) return;
    this.closed = true;
    this.failAll(new AnalyticsProviderError(this.provider, "provider_closed", "Provider session closed."));
    try { this.child.stdin.end(); } catch { /* already closed */ }
    await new Promise<void>((resolve) => {
      if (this.child.exitCode !== null || this.child.killed) return resolve();
      let done = false;
      const finish = () => { if (!done) { done = true; clearTimeout(timer); resolve(); } };
      const timer = setTimeout(() => { try { this.child.kill(); } catch { /* ignore */ } finish(); }, 1500);
      if (typeof timer.unref === "function") timer.unref();
      this.child.once("exit", finish);
    });
  }
}

function identityLabel(provider: AnalyticsProviderId): string {
  return getProviderIdentity(provider).label;
}

async function withProviderSession<T>(provider: AnalyticsProviderId, fn: (session: McpStdioSession) => Promise<T>): Promise<T> {
  const cfg = getProviderRuntimeConfig(provider);
  if (!cfg.configured) {
    const missing = [
      !cfg.commandAvailable ? "MCP command" : "",
      !cfg.credentialsAvailable ? "Google credential reference" : "",
    ].filter(Boolean).join(" and ");
    throw new AnalyticsProviderError(provider, "provider_not_configured", `${identityLabel(provider)} is not configured (${missing} missing).`, 409);
  }
  const session = new McpStdioSession(provider, cfg);
  try {
    await session.initialize();
    return await fn(session);
  } finally {
    await session.close();
  }
}

function providerWarnings(provider: AnalyticsProviderId, payload: Record<string, unknown>, warnings: string[]): void {
  const raw = Array.isArray(payload.warnings) ? payload.warnings : [];
  for (const item of raw) {
    const text = truncate(item, 300);
    if (text) warnings.push(`${provider.toUpperCase()} provider: ${text}`);
  }
  if (payload.truncated === true) warnings.push(`${provider.toUpperCase()} provider reported truncated results; coverage is incomplete, not zero.`);
}

function parseGscRow(row: unknown, dimensions: string[], provider: AnalyticsProviderId): Record<string, unknown> {
  const record = asRecord(row, provider, "Google Search Console returned an invalid Search Analytics row.");
  const out: Record<string, unknown> = {};
  for (const dimension of dimensions) {
    const value = toStr(record[dimension]);
    if (!value) throw new AnalyticsProviderError(provider, "invalid_provider_response", `Google Search Console row is missing dimension ${dimension}.`);
    out[dimension] = value;
  }
  out.clicks = finiteNumber(record.clicks, "clicks", provider);
  out.impressions = finiteNumber(record.impressions, "impressions", provider);
  out.ctr = finiteNumber(record.ctr, "ctr", provider);
  out.position = finiteNumber(record.position, "position", provider);
  return out;
}

export async function fetchGscAnalytics(input: { startDate: string; endDate: string; cohortUrls: string[] }): Promise<AnalyticsProviderFetchResult> {
  const provider: AnalyticsProviderId = "gsc";
  const handles = extractProductHandles(input.cohortUrls);
  if (!handles.length) {
    return {
      provider,
      rows: [],
      warnings: ["No product URLs/handles were available for the Google Search Console cohort query; no rows were retrieved. Missing rows are unknown, not zero."],
      requestCount: 0,
      attemptedRequestCount: 0,
      successfulRequestCount: 0,
      failedRequestCount: 0,
      metadata: { cohortPagesRequested: 0, matchedCohortPages: 0, pageRows: 0, queryRows: 0, propertyTotals: null },
    };
  }
  const chunks = chunkHandles(handles, "gsc");
  const cohortUrls = new Set(input.cohortUrls.map(normalizeProviderUrl).filter(Boolean));
  const warnings: string[] = [];
  const pageRows: Array<Record<string, unknown>> = [];
  const queryRows: Array<Record<string, unknown>> = [];
  const accounting = createRequestAccounting();
  let propertyTotals: Record<string, unknown> | null = null;
  const matchedCohortPages = new Set<string>();

  try {
    await withProviderSession(provider, async (session) => {
    const totalsPayload = asRecord(await trackedCallTool(session, provider, accounting, "query_search_analytics", {
      site_url: GSC_SITE_URL,
      start_date: input.startDate,
      end_date: input.endDate,
      dimensions: [],
      search_type: "web",
      aggregation_type: "byProperty",
      row_limit: 1,
      start_row: 0,
      fetch_all: false,
    }), provider, "Google Search Console returned an invalid property totals response.");
    providerWarnings(provider, totalsPayload, warnings);
    const totalRows = Array.isArray(totalsPayload.rows) ? totalsPayload.rows : [];
    if (totalRows.length) {
      const totalRow = asRecord(totalRows[0], provider, "Google Search Console returned an invalid property totals row.");
      propertyTotals = {
        clicks: finiteNumber(totalRow.clicks, "clicks", provider),
        impressions: finiteNumber(totalRow.impressions, "impressions", provider),
        ctr: finiteNumber(totalRow.ctr, "ctr", provider),
        position: finiteNumber(totalRow.position, "position", provider),
      };
    }

    for (const chunk of chunks) {
      const expression = cohortRegex(chunk, "gsc");
      const pagePayload = asRecord(await trackedCallTool(session, provider, accounting, "query_search_analytics", {
        site_url: GSC_SITE_URL,
        start_date: input.startDate,
        end_date: input.endDate,
        dimensions: ["page"],
        search_type: "web",
        filters: [{ dimension: "page", operator: "includingRegex", expression }],
        aggregation_type: "byPage",
        row_limit: 500,
        start_row: 0,
        fetch_all: false,
      }), provider, "Google Search Console returned an invalid page response.");
      providerWarnings(provider, pagePayload, warnings);
      const rawPageRows = Array.isArray(pagePayload.rows) ? pagePayload.rows : [];
      if (rawPageRows.length >= 500) warnings.push("Google Search Console returned the bounded 500-row page limit; additional page rows may exist and coverage is incomplete, not zero.");
      for (const rawRow of rawPageRows) {
        const row = parseGscRow(rawRow, ["page"], provider);
        const normalizedUrl = normalizeProviderUrl(String(row.page));
        if (!cohortUrls.has(normalizedUrl)) {
          warnings.push("Google Search Console returned a page outside the exact cohort filter; it was not stored.");
          continue;
        }
        pageRows.push({ url: row.page, clicks: row.clicks, impressions: row.impressions, ctr: row.ctr, position: row.position });
        matchedCohortPages.add(normalizedUrl);
      }

      const queryPayload = asRecord(await trackedCallTool(session, provider, accounting, "query_search_analytics", {
        site_url: GSC_SITE_URL,
        start_date: input.startDate,
        end_date: input.endDate,
        dimensions: ["query", "page"],
        search_type: "web",
        filters: [{ dimension: "page", operator: "includingRegex", expression }],
        aggregation_type: "byPage",
        row_limit: 500,
        start_row: 0,
        fetch_all: false,
      }), provider, "Google Search Console returned an invalid query response.");
      providerWarnings(provider, queryPayload, warnings);
      const rawQueryRows = Array.isArray(queryPayload.rows) ? queryPayload.rows : [];
      if (rawQueryRows.length >= 500) warnings.push("Google Search Console returned the bounded 500-row query limit; additional query rows may exist and coverage is incomplete, not zero.");
      for (const rawRow of rawQueryRows) {
        const row = parseGscRow(rawRow, ["query", "page"], provider);
        const normalizedUrl = normalizeProviderUrl(String(row.page));
        if (!cohortUrls.has(normalizedUrl)) {
          warnings.push("Google Search Console returned a query row outside the exact cohort filter; it was not stored.");
          continue;
        }
        queryRows.push({ url: row.page, query: row.query, clicks: row.clicks, impressions: row.impressions, ctr: row.ctr, position: row.position });
      }
    }
    });
  } catch (error) {
    throw attachRequestAccounting(provider, error, accounting);
  }

  const dedupeRows = (rows: Array<Record<string, unknown>>, keyOf: (row: Record<string, unknown>) => string, label: string) => {
    const seen = new Set<string>();
    const out: Array<Record<string, unknown>> = [];
    let dropped = 0;
    for (const row of rows) {
      const key = keyOf(row);
      if (seen.has(key)) { dropped++; continue; }
      seen.add(key);
      out.push(row);
    }
    if (dropped) warnings.push(`Google Search Console returned ${dropped} duplicate ${label} row(s); only unique rows were stored.`);
    return out;
  };
  const uniquePages = dedupeRows(pageRows, (row) => normalizeProviderUrl(String(row.url)), "page");
  const uniqueQueries = dedupeRows(queryRows, (row) => `${normalizeProviderUrl(String(row.url))}\u0000${toStr(row.query)}`, "query");
  if (!uniquePages.length && !uniqueQueries.length) {
    warnings.push("Google Search Console returned no rows for the exact cohort and dates. Missing rows are unknown, not zero demand.");
  }
  if (matchedCohortPages.size < cohortUrls.size) {
    warnings.push(`Google Search Console matched ${matchedCohortPages.size} of ${cohortUrls.size} cohort product URLs; absent pages are unknown, not zero.`);
  }
  return {
    provider,
    rows: [...uniquePages, ...uniqueQueries],
    warnings: Array.from(new Set(warnings)),
    requestCount: accounting.attemptedRequestCount,
    attemptedRequestCount: accounting.attemptedRequestCount,
    successfulRequestCount: accounting.successfulRequestCount,
    failedRequestCount: accounting.failedRequestCount,
    metadata: {
      cohortPagesRequested: cohortUrls.size,
      matchedCohortPages: matchedCohortPages.size,
      pageRows: uniquePages.length,
      queryRows: uniqueQueries.length,
      propertyTotals,
      searchType: "web",
      dimensions: ["page", "query+page"],
      requestBudget: {
        attempted: accounting.attemptedRequestCount,
        successful: accounting.successfulRequestCount,
        failed: accounting.failedRequestCount,
        chunks: chunks.length,
        rowLimitPerQuery: 500,
      },
    },
  };
}

function parseGa4Report(payload: Record<string, unknown>, provider: AnalyticsProviderId, cohortUrls: Set<string>): {
  rows: Array<Record<string, unknown>>;
  warnings: string[];
  metadata: Record<string, unknown>;
} {
  const rawRows = payload.rows === undefined ? [] : payload.rows;
  if (!Array.isArray(rawRows)) throw new AnalyticsProviderError(provider, "invalid_provider_response", "Google Analytics 4 returned an invalid rows value.");
  const dimensionHeaders = Array.isArray(payload.dimension_headers) ? payload.dimension_headers : [];
  const metricHeaders = Array.isArray(payload.metric_headers) ? payload.metric_headers : [];
  const dimIndex = dimensionHeaders.findIndex((h: any) => toStr(h?.name) === "landingPagePlusQueryString");
  if (rawRows.length && dimIndex < 0) throw new AnalyticsProviderError(provider, "invalid_provider_response", "Google Analytics 4 report is missing landingPagePlusQueryString header.");
  const metricIndex = (name: string): number => metricHeaders.findIndex((h: any) => toStr(h?.name) === name);
  const sessionsIdx = metricIndex("sessions");
  const engagedIdx = metricIndex("engagedSessions");
  const rateIdx = metricIndex("engagementRate");
  if (rawRows.length && (sessionsIdx < 0 || engagedIdx < 0)) {
    throw new AnalyticsProviderError(provider, "invalid_provider_response", "Google Analytics 4 report is missing required session metric headers.");
  }
  const warnings: string[] = [];
  const byUrl = new Map<string, { sessions: number | null; engagedSessions: number | null; rateValues: Array<{ rate: number | null; sessions: number | null }> }>();
  let droppedOutsideCohort = 0;
  const metricValue = (row: Record<string, unknown>, index: number, field: string): number | null => {
    if (index < 0) return null;
    const values = Array.isArray(row.metric_values) ? row.metric_values : [];
    const raw = values[index] && typeof values[index] === "object" ? (values[index] as any).value : undefined;
    if (raw === null || raw === undefined || toStr(raw) === "") return null;
    const n = maybeFiniteNumber(raw);
    if (n === null) throw new AnalyticsProviderError(provider, "invalid_provider_response", `Google Analytics 4 returned an invalid ${field} value.`);
    return n;
  };
  for (let i = 0; i < rawRows.length; i++) {
    const row = asRecord(rawRows[i], provider, "Google Analytics 4 returned an invalid report row.");
    const dimValues = Array.isArray(row.dimension_values) ? row.dimension_values : [];
    const landingRaw = toStr(dimIndex >= 0 ? (dimValues[dimIndex] as any)?.value : "");
    if (!landingRaw || landingRaw === "(not set)") { droppedOutsideCohort++; continue; }
    const urlValue = landingRaw.startsWith("http") ? landingRaw : `https://${GA4_HOSTNAME}${landingRaw.startsWith("/") ? "" : "/"}${landingRaw}`;
    const normalized = normalizeProviderUrl(urlValue);
    if (!cohortUrls.has(normalized)) { droppedOutsideCohort++; continue; }
    const sessions = metricValue(row, sessionsIdx, "sessions");
    const engagedSessions = metricValue(row, engagedIdx, "engagedSessions");
    const engagementRate = metricValue(row, rateIdx, "engagementRate");
    const current = byUrl.get(normalized) || { sessions: 0, engagedSessions: 0, rateValues: [] };
    current.sessions = current.sessions === null || sessions === null ? null : current.sessions + sessions;
    current.engagedSessions = current.engagedSessions === null || engagedSessions === null ? null : current.engagedSessions + engagedSessions;
    current.rateValues.push({ rate: engagementRate, sessions });
    byUrl.set(normalized, current);
  }
  const rows: Array<Record<string, unknown>> = [];
  for (const [url, acc] of byUrl) {
    let engagementRate: number | null = null;
    if (acc.rateValues.every((r) => r.rate !== null && r.sessions !== null)) {
      if ((acc.sessions ?? 0) > 0) {
        const totalWeight = acc.rateValues.reduce((sum, r) => sum + (r.sessions as number), 0);
        if (totalWeight > 0) engagementRate = acc.rateValues.reduce((sum, r) => sum + (r.rate as number) * (r.sessions as number), 0) / totalWeight;
      } else if (acc.rateValues.every((r) => r.rate === 0)) {
        engagementRate = 0;
      }
    }
    rows.push({ url, sessions: acc.sessions, engagedSessions: acc.engagedSessions, engagementRate });
  }
  const reportedRowCount = maybeFiniteNumber(payload.row_count) ?? rawRows.length;
  if (reportedRowCount > rawRows.length) {
    warnings.push(`Google Analytics 4 reported ${reportedRowCount} total rows and returned ${rawRows.length}; results were truncated at the bounded limit (${GA4_REPORT_LIMIT}). Missing rows are unknown, not zero.`);
  }
  if (droppedOutsideCohort) warnings.push(`Google Analytics 4 returned ${droppedOutsideCohort} row(s) outside the exact cohort or with no landing page; they were not stored.`);
  if (!rows.length) warnings.push("Google Analytics 4 returned no rows for the exact cohort, storefront host, Organic Search channel and dates. Missing rows are unknown, not zero sessions.");
  return {
    rows,
    warnings,
    metadata: {
      reportedRowCount,
      returnedRawRows: rawRows.length,
      matchedCohortPages: byUrl.size,
      droppedOutsideCohort,
      reportLimit: GA4_REPORT_LIMIT,
      quota: payload.quota ?? payload.property_quota ?? null,
    },
  };
}

export async function fetchGa4Analytics(input: { startDate: string; endDate: string; cohortUrls: string[] }): Promise<AnalyticsProviderFetchResult> {
  const provider: AnalyticsProviderId = "ga4";
  const handles = extractProductHandles(input.cohortUrls);
  if (!handles.length) {
    return {
      provider,
      rows: [],
      warnings: ["No product URLs/handles were available for the Google Analytics 4 cohort query; no rows were retrieved. Missing rows are unknown, not zero."],
      requestCount: 0,
      attemptedRequestCount: 0,
      successfulRequestCount: 0,
      failedRequestCount: 0,
      metadata: { cohortPagesRequested: 0, matchedCohortPages: 0, returnedRawRows: 0, reportedRowCount: 0, hostnameFilter: GA4_HOSTNAME, channelFilter: GA4_CHANNEL, streamIdFilter: GA4_STREAM_ID, queryVersion: ANALYTICS_QUERY_VERSIONS.ga4, timezoneVerified: false },
    };
  }
  const chunks = chunkHandles(handles, "ga4");
  const cohortUrls = new Set(input.cohortUrls.map(normalizeProviderUrl).filter(Boolean));
  const warnings: string[] = [];
  const aggregatedRows = new Map<string, Record<string, unknown>>();
  const accounting = createRequestAccounting();
  let reportedRowCount = 0;
  let returnedRawRows = 0;
  let quota: unknown = null;
  let propertyTimezone = "";
  let reportingTimezone = "";

  try {
    await withProviderSession(provider, async (session) => {
      const propertyDetails = asRecord(await trackedCallTool(session, provider, accounting, "get_property_details", {
        property_id: GA4_PROPERTY_ID,
      }), provider, "Google Analytics 4 returned an invalid property metadata response.");
      const propertyName = toStr(propertyDetails.name);
      if (propertyName && propertyName !== `properties/${GA4_PROPERTY_ID}`) {
        throw new AnalyticsProviderError(provider, "ga4_property_metadata_mismatch", "Google Analytics 4 property metadata belongs to a different property.", 502);
      }
      const propertyTimezoneRaw = toStr(propertyDetails.time_zone);
      const propertyTimezoneCanonical = normalizeTimezone(propertyTimezoneRaw);
      if (!propertyTimezoneRaw || !propertyTimezoneCanonical) {
        throw new AnalyticsProviderError(provider, "ga4_timezone_unavailable", "Google Analytics 4 property metadata did not provide a recognized IANA reporting timezone.", 502);
      }
      propertyTimezone = propertyTimezoneRaw;
      // Scheduled date semantics are resolved only after authoritative metadata,
      // before the first report. Manual date-based callers remain unchanged.
      const plan = providerReportingPlan.getStore();
      if (plan) Object.assign(input, plan.range(propertyTimezone));

      for (const chunk of chunks) {
        const expression = cohortRegex(chunk, "ga4");
        const payload = asRecord(await trackedCallTool(session, provider, accounting, "run_report", {
          property_id: GA4_PROPERTY_ID,
          date_ranges: [{ start_date: input.startDate, end_date: input.endDate }],
          dimensions: ["landingPagePlusQueryString"],
          metrics: ["sessions", "engagedSessions", "engagementRate"],
          dimension_filter: {
            and_group: {
              expressions: [
                { filter: { field_name: "streamId", string_filter: { match_type: "EXACT", value: GA4_STREAM_ID } } },
                { filter: { field_name: "hostName", string_filter: { match_type: "EXACT", value: GA4_HOSTNAME } } },
                { filter: { field_name: "sessionDefaultChannelGroup", string_filter: { match_type: "EXACT", value: GA4_CHANNEL } } },
                { filter: { field_name: "landingPagePlusQueryString", string_filter: { match_type: "FULL_REGEXP", value: expression } } },
              ],
            },
          },
          limit: GA4_REPORT_LIMIT,
          offset: 0,
          return_property_quota: true,
        }), provider, "Google Analytics 4 returned an invalid report response.");

        const reportMetadata = payload.metadata && typeof payload.metadata === "object" && !Array.isArray(payload.metadata)
          ? payload.metadata as Record<string, unknown>
          : {};
        const reportTimezoneRaw = toStr(reportMetadata.time_zone);
        const reportTimezoneCanonical = normalizeTimezone(reportTimezoneRaw);
        if (!reportTimezoneRaw || !reportTimezoneCanonical) {
          throw new AnalyticsProviderError(provider, "ga4_report_timezone_unavailable", "Google Analytics 4 report metadata did not provide a recognized IANA reporting timezone.", 502);
        }
        if (reportTimezoneCanonical !== propertyTimezoneCanonical) {
          throw new AnalyticsProviderError(provider, "ga4_timezone_mismatch", "Google Analytics 4 report timezone does not match authoritative property metadata timezone.", 502);
        }
        if (!reportingTimezone) reportingTimezone = reportTimezoneRaw;

        const parsed = parseGa4Report(payload, provider, cohortUrls);
        warnings.push(...parsed.warnings);
        reportedRowCount += Number(parsed.metadata.reportedRowCount || 0);
        returnedRawRows += Number(parsed.metadata.returnedRawRows || 0);
        if (parsed.metadata.quota) quota = parsed.metadata.quota;
        for (const row of parsed.rows) {
          aggregatedRows.set(String(row.url), row);
        }
      }
    });
  } catch (error) {
    throw attachRequestAccounting(provider, error, accounting);
  }

  const rows = Array.from(aggregatedRows.values());
  if (chunks.length > 1 && reportedRowCount > returnedRawRows) {
    warnings.push("Google Analytics 4 result metadata reported more rows than returned across chunks; coverage is incomplete, not zero.");
  }
  return {
    provider,
    rows,
    warnings: Array.from(new Set(warnings)),
    requestCount: accounting.attemptedRequestCount,
    attemptedRequestCount: accounting.attemptedRequestCount,
    successfulRequestCount: accounting.successfulRequestCount,
    failedRequestCount: accounting.failedRequestCount,
    metadata: {
      cohortPagesRequested: cohortUrls.size,
      matchedCohortPages: rows.length,
      returnedRawRows,
      reportedRowCount,
      chunks: chunks.length,
      reportLimitPerQuery: GA4_REPORT_LIMIT,
      hostnameFilter: GA4_HOSTNAME,
      channelFilter: GA4_CHANNEL,
      streamIdFilter: GA4_STREAM_ID,
      propertyTimezone,
      reportingTimezone,
      timezoneSource: "get_property_details.time_zone+run_report.metadata.time_zone",
      timezoneVerified: true,
      queryVersion: ANALYTICS_QUERY_VERSIONS.ga4,
      propertyMetadataRequested: true,
      quota,
      requestAccounting: {
        attempted: accounting.attemptedRequestCount,
        successful: accounting.successfulRequestCount,
        failed: accounting.failedRequestCount,
      },
    },
  };
}

export async function fetchAnalyticsProvider(
  provider: AnalyticsProviderId,
  input: { startDate: string; endDate: string; cohortUrls: string[] }
): Promise<AnalyticsProviderFetchResult> {
  return provider === "gsc" ? fetchGscAnalytics(input) : fetchGa4Analytics(input);
}
