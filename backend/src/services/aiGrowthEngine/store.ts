import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { classifyStateProvenance } from "./provenance";
import { cloneGrowthState, growthStorageContext, growthStorageMode } from "./storageContext";
import type {
  ActivityLogEntry,
  AgentAssignment,
  AgentConfig,
  AgentId,
  AgentJob,
  AiGrowthEngineState,
  EvidenceRecord,
  SeoOpportunity,
  SeoProposalDraft,
  UsageLedgerEntry,
  MeasurementSnapshot,
} from "./types";

const resolveStoreDir = () => {
  const cwd = process.cwd();
  if (path.basename(cwd).toLowerCase() === "backend") return path.join(cwd, "data");
  const backendData = path.join(cwd, "backend", "data");
  if (fs.existsSync(path.join(cwd, "backend"))) return backendData;
  return path.join(cwd, "data");
};
const STORE_DIR = process.env.AI_GROWTH_ENGINE_STORE_DIR ? path.resolve(process.env.AI_GROWTH_ENGINE_STORE_DIR) : resolveStoreDir();
const STORE_PATH = process.env.AI_GROWTH_ENGINE_STORE_PATH ? path.resolve(process.env.AI_GROWTH_ENGINE_STORE_PATH) : path.join(STORE_DIR, "ai-growth-engine-state.json");

const nowIso = () => new Date().toISOString();

export const DEFAULT_AGENT_CONFIGS: AgentConfig[] = [
  {
    agentId: "seo_intelligence",
    enabled: true,
    executionMode: "manual",
    provider: "openai",
    model: "gpt-5.4",
    dailyJobLimit: 10,
    maxRequestsPerAssignment: 25,
    maxTokensPerAssignment: 50000,
    maxEstimatedCostUsdPerAssignment: 2,
    scheduleCron: null,
    notes: "Functional in AI-GROWTH-ENGINE-01. Uses retained evidence/imports; no paid calls in local test mode.",
  },
  {
    agentId: "product_intelligence",
    enabled: false,
    executionMode: "manual",
    provider: "openai",
    model: "gpt-5.4",
    dailyJobLimit: 5,
    maxRequestsPerAssignment: 25,
    maxTokensPerAssignment: 50000,
    maxEstimatedCostUsdPerAssignment: 2,
    scheduleCron: null,
    notes: "Planned. Not implemented in AI-GROWTH-ENGINE-01.",
  },
  {
    agentId: "content_intelligence",
    enabled: false,
    executionMode: "manual",
    provider: "openai",
    model: "gpt-5.4",
    dailyJobLimit: 5,
    maxRequestsPerAssignment: 25,
    maxTokensPerAssignment: 50000,
    maxEstimatedCostUsdPerAssignment: 2,
    scheduleCron: null,
    notes: "Planned. Not implemented in AI-GROWTH-ENGINE-01.",
  },
  {
    agentId: "social_marketing",
    enabled: false,
    executionMode: "manual",
    provider: "openai",
    model: "gpt-5.4",
    dailyJobLimit: 5,
    maxRequestsPerAssignment: 25,
    maxTokensPerAssignment: 50000,
    maxEstimatedCostUsdPerAssignment: 2,
    scheduleCron: null,
    notes: "Planned. Not implemented in AI-GROWTH-ENGINE-01.",
  },
  {
    agentId: "vendor_growth_revenue",
    enabled: false,
    executionMode: "manual",
    provider: "openai",
    model: "gpt-5.4",
    dailyJobLimit: 5,
    maxRequestsPerAssignment: 25,
    maxTokensPerAssignment: 50000,
    maxEstimatedCostUsdPerAssignment: 2,
    scheduleCron: null,
    notes: "Planned. Not implemented in AI-GROWTH-ENGINE-01.",
  },
];

export const emptyState = (): AiGrowthEngineState => ({
  version: 1,
  updatedAt: nowIso(),
  configs: cloneGrowthState(DEFAULT_AGENT_CONFIGS),
  evidence: [],
  assignments: [],
  jobs: [],
  proposals: [],
  opportunities: [],
  activity: [],
  usage: [],
  snapshots: [],
  analyticsStatus: {},
  analyticsCache: [],
});

export class AiGrowthStoreError extends Error {
  status: number;
  code: string;
  details?: Record<string, unknown>;
  constructor(message: string, status = 500, code = "store_error", details?: Record<string, unknown>) {
    super(message);
    this.name = "AiGrowthStoreError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const ensureStoreDir = () => {
  if (!fs.existsSync(STORE_DIR)) fs.mkdirSync(STORE_DIR, { recursive: true });
};

const backupCorruptStore = (raw: string, parseError: unknown) => {
  ensureStoreDir();
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const corruptPath = `${STORE_PATH}.corrupt-${stamp}`;
  fs.writeFileSync(corruptPath, raw, "utf-8");
  return new AiGrowthStoreError(
    `AI Growth Engine state is unreadable or corrupted. Existing data was preserved at ${corruptPath}.`,
    500,
    "state_corrupt",
    { corruptPath, parseError: parseError instanceof Error ? parseError.message : String(parseError) }
  );
};

export const validateStateShape = (parsed: any): AiGrowthEngineState => {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new AiGrowthStoreError("AI Growth Engine state has invalid shape (expected object).", 500, "state_invalid_shape");
  }
  const requiredArrays = ["configs", "evidence", "assignments", "jobs", "proposals", "opportunities", "activity", "usage", "snapshots", "analyticsCache"];
  for (const key of requiredArrays) {
    if (parsed[key] !== undefined && !Array.isArray(parsed[key])) {
      throw new AiGrowthStoreError(`AI Growth Engine state field '${key}' must be an array.`, 500, "state_invalid_shape", { field: key });
    }
  }
  const base = emptyState();
  const merged: AiGrowthEngineState = {
    ...base,
    ...parsed,
    configs: Array.isArray(parsed.configs) ? parsed.configs : base.configs,
    analyticsStatus: parsed.analyticsStatus && typeof parsed.analyticsStatus === "object" && !Array.isArray(parsed.analyticsStatus) ? parsed.analyticsStatus : base.analyticsStatus,
    analyticsCache: Array.isArray(parsed.analyticsCache) ? parsed.analyticsCache : base.analyticsCache,
  };
  const byId = new Map(merged.configs.map((c: AgentConfig) => [c.agentId, c]));
  for (const def of DEFAULT_AGENT_CONFIGS) if (!byId.has(def.agentId)) merged.configs.push(def);
  return merged;
};

export const readState = (): AiGrowthEngineState => {
  if (growthStorageMode() === "postgres") {
    const context = growthStorageContext.getStore();
    if (!context) throw new AiGrowthStoreError("Database storage requires a persistence operation context.", 503, "growth_storage_context_required");
    return classifyStateProvenance(cloneGrowthState(context.state));
  }
  ensureStoreDir();
  if (!fs.existsSync(STORE_PATH)) {
    const fresh = emptyState();
    fs.writeFileSync(STORE_PATH, JSON.stringify(fresh, null, 2), "utf-8");
    return fresh;
  }
  const raw = fs.readFileSync(STORE_PATH, "utf-8");
  try {
    const parsed = JSON.parse(raw);
    return classifyStateProvenance(validateStateShape(parsed));
  } catch (e) {
    if (e instanceof AiGrowthStoreError) throw e;
    throw backupCorruptStore(raw, e);
  }
};

export const writeState = (state: AiGrowthEngineState): AiGrowthEngineState => {
  if (growthStorageMode() === "postgres") {
    const context = growthStorageContext.getStore();
    if (!context || context.readOnly || context.deferredUpdates) throw new AiGrowthStoreError("Database write requires a writable transaction context.", 503, "growth_storage_context_required");
    context.state = cloneGrowthState({ ...state, updatedAt: nowIso() });
    context.dirty = true;
    return cloneGrowthState(context.state);
  }
  ensureStoreDir();
  const next = { ...state, updatedAt: nowIso() };
  const tmp = `${STORE_PATH}.tmp-${process.pid}-${Date.now()}`;
  try {
    fs.writeFileSync(tmp, JSON.stringify(next, null, 2), "utf-8");
    fs.renameSync(tmp, STORE_PATH);
  } catch (error) {
    // Only our own uncommitted temporary file; the previous store remains authoritative.
    try { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); } catch { /* Preserve original failure. */ }
    throw error;
  }
  return next;
};

export const updateState = (fn: (state: AiGrowthEngineState) => AiGrowthEngineState): AiGrowthEngineState => {
  const context = growthStorageContext.getStore();
  if (growthStorageMode() === "postgres" && context?.deferredUpdates) {
    context.deferredUpdates.push(fn);
    return cloneGrowthState(context.state);
  }
  const state = readState();
  return writeState(fn(state));
};

export const newId = (prefix: string) => `${prefix}_${randomUUID()}`;

export const appendActivity = (
  state: AiGrowthEngineState,
  entry: Omit<ActivityLogEntry, "id" | "at">
): ActivityLogEntry => {
  const row: ActivityLogEntry = { id: newId("log"), at: nowIso(), ...entry };
  state.activity.unshift(row);
  state.activity = state.activity.slice(0, 500);
  return row;
};

export const appendUsage = (state: AiGrowthEngineState, entry: Omit<UsageLedgerEntry, "id" | "at">): UsageLedgerEntry => {
  const row: UsageLedgerEntry = { id: newId("usage"), at: nowIso(), ...entry };
  state.usage.unshift(row);
  state.usage = state.usage.slice(0, 1000);
  return row;
};

export const getConfig = (state: AiGrowthEngineState, agentId: AgentId): AgentConfig => {
  return state.configs.find((c) => c.agentId === agentId) || DEFAULT_AGENT_CONFIGS.find((c) => c.agentId === agentId)!;
};

export const upsertConfig = (state: AiGrowthEngineState, agentId: AgentId, patch: Partial<AgentConfig>) => {
  const idx = state.configs.findIndex((c) => c.agentId === agentId);
  const base = idx >= 0 ? state.configs[idx] : DEFAULT_AGENT_CONFIGS.find((c) => c.agentId === agentId)!;
  const next: AgentConfig = {
    ...base,
    ...patch,
    agentId,
    executionMode: agentId === "seo_intelligence" ? (patch.executionMode || base.executionMode) : "manual",
  };
  if (agentId !== "seo_intelligence") {
    next.enabled = false;
  }
  if (idx >= 0) state.configs[idx] = next; else state.configs.push(next);
  return next;
};

export const findAssignment = (state: AiGrowthEngineState, id: string) => state.assignments.find((a) => a.id === id) || null;
export const findJob = (state: AiGrowthEngineState, id: string) => state.jobs.find((j) => j.id === id) || null;
export const findProposal = (state: AiGrowthEngineState, id: string) => state.proposals.find((p) => p.id === id) || null;

export const getStorePath = () => STORE_PATH;
export const getStoreDir = () => STORE_DIR;
