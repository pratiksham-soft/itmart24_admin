import fs from "fs";
import path from "path";
import crypto from "crypto";
import { growthStorageMode } from "./storageContext";
import { providerReportingPlan } from "./providerBudget";
import { generationConfig, validateGenerationConfig, generationError } from "./generation.config";
import { validateSeoProposal, type SeoProposal } from "../productSeoEditorial.domain";
import type {
  AgentAssignment,
  AgentJob,
  AiGrowthEngineState,
  AnalyticsCacheEntry,
  AnalyticsProviderId,
  AnalyticsProviderPersistedStatus,
  CohortProduct,
  EvidenceRecord,
  EvidenceSourceType,
  MeasurementSnapshot,
  MetricValue,
  SeoOpportunity,
  SeoPageMetric,
  SeoProposalDraft,
  SeoQueryMetric,
} from "./types";
import { appendActivity, appendUsage, getConfig, newId, readState, updateState, upsertConfig, writeState } from "./store";
import { parseMetricNumber, normalizeCtr, normalizeRate, isIsoDate, normalizeTimezone, isDuplicateBlockedState, isRecentlyImprovedOrPreserved, isTestFixtureEvidence } from "./normalization";
import { mergePageMetrics, commonReportingWindow } from "./aggregation";
import { currentAssignmentIds, isVisible, type VisibilityOptions } from "./provenance";
import {
  ANALYTICS_QUERY_VERSIONS,
  GSC_SOURCE_IDENTITY,
  GSC_TIMEZONE,
  GA4_SOURCE_IDENTITY,
  MAX_COHORT_PRODUCTS,
  buildProviderStatus,
  fetchAnalyticsProvider,
  getAnalyticsCacheTtlMinutes,
  getAnalyticsErrorAccounting,
  isLiveAnalyticsEnabled,
  maxDateRangeDays,
  sanitizeProviderMessage,
} from "./analyticsProviders";

const resolveWorkspaceRoot = () => {
  const cwd = process.cwd();
  // cwd = .../itmart24_admin/backend -> workspace root is .../System_Programs
  if (path.basename(cwd).toLowerCase() === "backend") return path.resolve(cwd, "..", "..");
  // cwd = .../itmart24_admin -> workspace root is parent
  if (fs.existsSync(path.join(cwd, "backend")) && fs.existsSync(path.join(cwd, "frontend"))) return path.resolve(cwd, "..");
  return path.resolve(cwd, "..");
};
const WORKSPACE_ROOT = resolveWorkspaceRoot();
const AUDIT_ROOT = path.join(WORKSPACE_ROOT, "itmart24_seo_audit");
const DEFAULT_COHORT_CSV = path.join(AUDIT_ROOT, "vendor-seo-01", "VENDOR_PRODUCT_PRIORITY.csv");
const DEFAULT_TRACKER_CSV = path.join(AUDIT_ROOT, "vendor-seo-04-final-release-and-publication", "PRODUCT_PUBLICATION_TRACKER.csv");
const DEFAULT_PUBLICATION_INVENTORY_CSV = path.join(AUDIT_ROOT, "vendor-seo-04-final-release-and-publication", "UPDATED_VENDOR_PRODUCT_INVENTORY.csv");
const DEFAULT_PILOT_CSV = path.join(AUDIT_ROOT, "phase-4a", "INITIAL_SEO_PILOT.csv");
const DEFAULT_BASELINE_JSON = path.join(AUDIT_ROOT, "phase-4a", "SEO_GROWTH_BASELINE.json");

const isFiniteNumber = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isBlank = (v: unknown) => v === null || v === undefined || (typeof v === "string" && v.trim() === "");
const toNum = (v: unknown): MetricValue => {
  const r = parseMetricNumber(v, "value");
  return r.invalid ? null : r.value;
};
const toStr = (v: unknown) => String(v ?? "").trim();
const lower = (v: unknown) => toStr(v).toLowerCase();

function parseCsv(text: string): Array<Record<string, string>> {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') { field += '"'; i++; }
      else if (ch === '"') { inQuotes = false; }
      else { field += ch; }
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ",") { row.push(field); field = ""; }
      else if (ch === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
      else if (ch === "\r") { /* ignore */ }
      else { field += ch; }
    }
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  if (!rows.length) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).filter((r) => r.some((c) => c.trim() !== "")).map((r) => {
    const out: Record<string, string> = {};
    headers.forEach((h, i) => { out[h] = (r[i] ?? "").trim(); });
    return out;
  });
}

const normalizeUrl = (url: string): string => {
  const raw = toStr(url);
  if (!raw) return "";
  try {
    const u = new URL(raw.startsWith("http") ? raw : `https://itmart24.com${raw.startsWith("/") ? "" : "/"}${raw}`);
    u.hash = "";
    u.search = "";
    let p = u.pathname.replace(/\/+$/, "");
    if (!p) p = "/";
    return `${u.protocol}//${u.hostname.toLowerCase()}${p}`;
  } catch {
    return raw.replace(/[#?].*$/, "").replace(/\/+$/, "").toLowerCase();
  }
};

const urlHandle = (url: string): string | null => {
  const n = normalizeUrl(url);
  const m = n.match(/\/products\/([^/]+)$/i) || n.match(/\/collections\/([^/]+)$/i);
  return m ? m[1].toLowerCase() : null;
};

function safeReadFile(filePath: string): string | null {
  try { if (!fs.existsSync(filePath)) return null; return fs.readFileSync(filePath, "utf-8"); } catch { return null; }
}

export function loadRetainedCohort(): { products: CohortProduct[]; sources: string[]; warnings: string[] } {
  const warnings: string[] = [];
  const sources: string[] = [];
  const byKey = new Map<string, CohortProduct>();

  const priorityText = safeReadFile(DEFAULT_COHORT_CSV);
  if (priorityText) {
    sources.push(DEFAULT_COHORT_CSV);
    for (const row of parseCsv(priorityText)) {
      const productUrl = normalizeUrl(row.product_url || "");
      const handle = toStr(row.handle) || urlHandle(productUrl) || "";
      const key = handle || toStr(row.firestore_product_id) || toStr(row.shopify_product_id) || productUrl;
      if (!key) continue;
      byKey.set(key, {
        productKey: key,
        productName: toStr(row.product_name),
        adminId: toStr(row.firestore_product_id) || null,
        shopifyId: toStr(row.shopify_product_id) || null,
        handle: handle || null,
        productUrl: productUrl || null,
        category: toStr(row.category) || null,
        subcategory: toStr(row.subcategory) || null,
        vendorName: toStr(row.vendor_business_name) || null,
        vendorId: toStr(row.vendor_id) || null,
        editorialStatus: toStr(row.editorial_status) || null,
        publicationStatus: null,
        priorityRank: toNum(row.priority_rank) as number | null,
        priorityScore: toNum(row.priority_score) as number | null,
        notes: toStr(row.notes) || null,
        sourceEvidence: "vendor-seo-01/VENDOR_PRODUCT_PRIORITY.csv",
      });
    }
  } else {
    warnings.push(`Cohort source not found: ${DEFAULT_COHORT_CSV}`);
  }

  const trackerText = safeReadFile(DEFAULT_TRACKER_CSV);
  if (trackerText) {
    sources.push(DEFAULT_TRACKER_CSV);
    for (const row of parseCsv(trackerText)) {
      const name = toStr(row.product);
      // tracker has no handle/url; try join by shopify/admin/name
      let found: CohortProduct | undefined;
      for (const p of byKey.values()) {
        if ((toStr(row.shopify_id) && p.shopifyId === toStr(row.shopify_id)) || (toStr(row.admin_id) && p.adminId === toStr(row.admin_id))) { found = p; break; }
      }
      if (!found) {
        for (const p of byKey.values()) { if (lower(p.productName) === lower(name)) { found = p; break; } }
      }
      if (found) {
        found.publicationStatus = toStr(row.seo_editorial_status) || found.publicationStatus;
        found.sourceEvidence = `${found.sourceEvidence || ""}; vendor-seo-04-final-release-and-publication/PRODUCT_PUBLICATION_TRACKER.csv`.replace(/^; /, "");
        found.notes = [found.notes, toStr(row.remaining_reason) ? `Release note: ${toStr(row.remaining_reason)}` : ""].filter(Boolean).join(" | ") || null;
      } else if (name) {
        // include tracker-only product (e.g. duplicate/read-only row) so evidence is not lost
        const key = toStr(row.admin_id) || toStr(row.shopify_id) || lower(name);
        byKey.set(key, {
          productKey: key,
          productName: name,
          adminId: toStr(row.admin_id) || null,
          shopifyId: toStr(row.shopify_id) || null,
          handle: null,
          productUrl: null,
          category: null,
          subcategory: null,
          vendorName: null,
          vendorId: null,
          editorialStatus: null,
          publicationStatus: toStr(row.seo_editorial_status) || null,
          priorityRank: null,
          priorityScore: null,
          notes: toStr(row.remaining_reason) || null,
          sourceEvidence: "vendor-seo-04-final-release-and-publication/PRODUCT_PUBLICATION_TRACKER.csv",
        });
      }
    }
  } else {
    warnings.push(`Publication tracker not found: ${DEFAULT_TRACKER_CSV}`);
  }

  const inventoryText = safeReadFile(DEFAULT_PUBLICATION_INVENTORY_CSV);
  if (inventoryText) {
    sources.push(DEFAULT_PUBLICATION_INVENTORY_CSV);
    const inventoryRef = "vendor-seo-04-final-release-and-publication/UPDATED_VENDOR_PRODUCT_INVENTORY.csv";
    for (const row of parseCsv(inventoryText)) {
      const shopifyId = toStr(row.shopify_product_id);
      const adminId = toStr(row.firestore_product_id);
      const name = toStr(row.product_name);
      let found: CohortProduct | undefined;
      for (const p of byKey.values()) {
        if ((shopifyId && p.shopifyId === shopifyId) || (adminId && p.adminId === adminId)) { found = p; break; }
      }
      if (!found && name) {
        for (const p of byKey.values()) { if (lower(p.productName) === lower(name)) { found = p; break; } }
      }
      if (!found) continue;
      const productUrl = normalizeUrl(row.product_url || "");
      if (!found.handle && toStr(row.handle)) found.handle = toStr(row.handle);
      if (!found.productUrl && productUrl) found.productUrl = productUrl;
      if (!found.category && toStr(row.category)) found.category = toStr(row.category);
      if (!found.subcategory && toStr(row.subcategory)) found.subcategory = toStr(row.subcategory);
      if (!found.vendorName && toStr(row.vendor_business_name)) found.vendorName = toStr(row.vendor_business_name);
      if (!found.vendorId && toStr(row.vendor_id)) found.vendorId = toStr(row.vendor_id);
      if (!String(found.sourceEvidence || "").includes(inventoryRef)) {
        found.sourceEvidence = `${found.sourceEvidence || ""}; ${inventoryRef}`.replace(/^; /, "");
      }
    }
  } else {
    warnings.push(`Publication inventory not found: ${DEFAULT_PUBLICATION_INVENTORY_CSV}`);
  }

  // mark the 33 recently improved vendor products cohort (publication tracker rows excluding duplicate/read-only? tracker has 19; priority csv has 32)
  // business rule says 33 distinct editorially improved products (34 records including preserved duplicate). We'll expose both counts and include full cohort.
  const products = Array.from(byKey.values()).sort((a, b) => (a.priorityRank ?? 9999) - (b.priorityRank ?? 9999) || a.productName.localeCompare(b.productName));
  return { products, sources, warnings };
}

export function loadRetainedPilotEvidence(): {
  pageMetrics: SeoPageMetric[];
  queryMetrics: SeoQueryMetric[];
  snapshots: Array<{ key: string; metrics: SeoPageMetric["sessions"] extends any ? any : any }>;
  sources: string[];
  warnings: string[];
  dateRanges: Record<string, { start: string; end: string } | null>;
} {
  const warnings: string[] = [];
  const sources: string[] = [];
  const pageMetrics: SeoPageMetric[] = [];
  const queryMetrics: SeoQueryMetric[] = [];
  const dateRanges: Record<string, { start: string; end: string } | null> = {};

  const baselineText = safeReadFile(DEFAULT_BASELINE_JSON);
  if (baselineText) {
    sources.push(DEFAULT_BASELINE_JSON);
    try {
      const b = JSON.parse(baselineText);
      const periods = b.periods || {};
      for (const [k, v] of Object.entries(periods)) {
        if (Array.isArray(v) && v.length === 2) dateRanges[k] = { start: String(v[0]), end: String(v[1]) };
      }
      for (const p of b.pilot || []) {
        const url = normalizeUrl(p.url || "");
        const page = p.page || url;
        const ranges = (label: string) => {
          const r = dateRanges[label];
          return r ? { dateRangeStart: r.start, dateRangeEnd: r.end } : { dateRangeStart: null, dateRangeEnd: null };
        };
        for (const label of ["latest28", "previous28", "latest90", "previous90"] as const) {
          const m = p.page_metrics?.[label];
          if (!m) continue;
          pageMetrics.push({
            url,
            page,
            clicks: toNum(m.clicks),
            impressions: toNum(m.impressions),
            ctr: toNum(m.ctr),
            position: toNum(m.position),
            sourceType: "gsc",
            ...ranges(label),
          });
        }
        const q90 = p.current_target_query90;
        if (q90 && p.primary_target_query) {
          queryMetrics.push({
            query: toStr(p.primary_target_query),
            url,
            clicks: toNum(q90.clicks),
            impressions: toNum(q90.impressions),
            ctr: toNum(q90.ctr),
            position: toNum(q90.position),
            sourceType: "gsc",
            ...(dateRanges.latest90 ? { dateRangeStart: dateRanges.latest90.start, dateRangeEnd: dateRanges.latest90.end } : {}),
          });
        }
      }
    } catch (e: any) {
      warnings.push(`Failed to parse baseline JSON: ${e?.message || String(e)}`);
    }
  } else {
    warnings.push(`Baseline JSON not found: ${DEFAULT_BASELINE_JSON}`);
  }

  const pilotText = safeReadFile(DEFAULT_PILOT_CSV);
  if (pilotText) {
    sources.push(DEFAULT_PILOT_CSV);
    const rows = parseCsv(pilotText);
    if (!rows.length) warnings.push("Pilot CSV had no rows.");
  } else {
    warnings.push(`Pilot CSV not found: ${DEFAULT_PILOT_CSV}`);
  }

  return { pageMetrics, queryMetrics, snapshots: [], sources, warnings, dateRanges };
}

export type ImportedEvidencePayload = {
  sourceType: EvidenceSourceType;
  sourceLabel: string;
  dateRangeStart?: string | null;
  dateRangeEnd?: string | null;
  timezone?: string | null;
  sourceIdentity?: string | null;
  notes?: string;
  isTestFixture?: boolean;
  rows: Array<Record<string, unknown>>;
  format: "json" | "csv";
};

const SUPPORTED_IMPORT_EXTS = new Set([".csv", ".json"]);
const ALLOWED_SOURCE_TYPES = new Set(["gsc","ga4","bing","technical_seo","internal_analytics","product_catalog","manual_import","test_fixture"]);

export function parseImportedEvidence(content: string, filename: string, meta: Partial<ImportedEvidencePayload>): ImportedEvidencePayload {
  const ext = path.extname(filename).toLowerCase();
  if (!SUPPORTED_IMPORT_EXTS.has(ext) && meta.format !== "csv" && meta.format !== "json") {
    throw Object.assign(new Error("Unsupported evidence format. Use CSV or JSON."), { status: 400, code: "unsupported_format" });
  }
  const isCsv = ext === ".csv" || meta.format === "csv";
  let rows: Array<Record<string, unknown>> = [];
  if (isCsv) {
    rows = parseCsv(content) as Array<Record<string, unknown>>;
  } else {
    let parsed: any;
    try { parsed = JSON.parse(content); } catch (e: any) { throw Object.assign(new Error(`Invalid JSON evidence file: ${e?.message || "parse error"}`), { status: 400, code: "invalid_json" }); }
    if (Array.isArray(parsed)) rows = parsed as Array<Record<string, unknown>>;
    else if (Array.isArray(parsed?.rows)) rows = parsed.rows;
    else if (Array.isArray(parsed?.data)) rows = parsed.data;
    else if (Array.isArray(parsed?.pageMetrics)) rows = parsed.pageMetrics;
    else if (parsed && typeof parsed === "object") rows = [parsed];
    else throw Object.assign(new Error("Unsupported JSON evidence structure. Provide an array of row objects or {rows:[...] }."), { status: 400, code: "unsupported_json_shape" });
  }
  if (!Array.isArray(rows) || rows.length === 0) throw Object.assign(new Error("Evidence file contains no rows."), { status: 400, code: "empty_evidence" });
  // reject primitive/null rows early (prevents poisoning)
  const badIndex = rows.findIndex((r) => !r || typeof r !== "object" || Array.isArray(r));
  if (badIndex >= 0) throw Object.assign(new Error(`Invalid evidence row at index ${badIndex + 1}: expected object.`), { status: 400, code: "invalid_row_shape" });

  const requestedSourceType = meta.sourceType ? lower(meta.sourceType) : "";
  if (requestedSourceType && !ALLOWED_SOURCE_TYPES.has(requestedSourceType)) throw Object.assign(new Error("Unknown sourceType."), { status: 400, code: "invalid_source_type" });
  const sourceType = (ALLOWED_SOURCE_TYPES.has(requestedSourceType) ? requestedSourceType : inferSourceType(filename, rows)) as EvidenceSourceType;
  const start = toStr(meta.dateRangeStart) || null;
  const end = toStr(meta.dateRangeEnd) || null;
  if (start && !isIsoDate(start)) throw Object.assign(new Error("dateRangeStart must be a valid ISO date."), { status: 400, code: "invalid_date_range" });
  if (end && !isIsoDate(end)) throw Object.assign(new Error("dateRangeEnd must be a valid ISO date."), { status: 400, code: "invalid_date_range" });
  if (start && end && start > end) throw Object.assign(new Error("dateRangeStart must be <= dateRangeEnd."), { status: 400, code: "invalid_date_range" });
  const tz = toStr(meta.timezone) || null;
  if (tz && !normalizeTimezone(tz)) throw Object.assign(new Error("timezone must be a recognized IANA timezone."), { status: 400, code: "invalid_timezone" });

  // format-specific required fields sanity checks
  const keys = Object.keys((rows[0] || {}) as any).map((k) => lower(k));
  const hasUrl = keys.some((k) => ["url","page","landingpage","landing_page","pagepath","page_path"].includes(k));
  const hasQuery = keys.some((k) => ["query","searchquery","search_query"].includes(k));
  const hasGscMetrics = keys.some((k) => ["clicks","impressions","ctr","position","averageposition","average_position"].includes(k));
  const hasGaMetrics = keys.some((k) => ["sessions","engagedsessions","engaged_sessions","engagementrate","engagement_rate","conversions"].includes(k));
  if (!hasUrl && !hasQuery) throw Object.assign(new Error("Unsupported or ambiguous evidence format: rows must include a URL/page or query identifier column."), { status: 400, code: "missing_identity_column" });
  if ((sourceType === "gsc" || sourceType === "bing") && !hasGscMetrics) throw Object.assign(new Error(`Unsupported ${sourceType.toUpperCase()} export: expected clicks/impressions/ctr/position columns.`), { status: 400, code: "missing_metric_columns" });
  if (sourceType === "ga4" && !hasGaMetrics) throw Object.assign(new Error("Unsupported GA4 export: expected sessions/engaged sessions/conversions columns."), { status: 400, code: "missing_metric_columns" });

  return {
    sourceType,
    sourceLabel: meta.sourceLabel || filename,
    dateRangeStart: start,
    dateRangeEnd: end,
    timezone: tz ? normalizeTimezone(tz) : (sourceType === "gsc" ? "America/Los_Angeles" : null),
    sourceIdentity: toStr(meta.sourceIdentity) || null,
    notes: meta.notes || "",
    isTestFixture: Boolean(meta.isTestFixture) || sourceType === "test_fixture",
    rows,
    format: isCsv ? "csv" : "json",
  };
}

function inferSourceType(name: string, rows: Array<Record<string, unknown>>): EvidenceSourceType {
  const n = lower(name);
  if (n.includes("fixture") || n.includes("test")) return "test_fixture";
  if (n.includes("gsc") || n.includes("search_console") || n.includes("search console")) return "gsc";
  if (n.includes("ga4") || n.includes("analytics")) return "ga4";
  if (n.includes("bing")) return "bing";
  if (n.includes("technical") || n.includes("crawl")) return "technical_seo";
  const first = rows[0] || {};
  const keys = Object.keys(first).map((k) => k.toLowerCase());
  const hasSearch = keys.includes("impressions") || keys.includes("position") || keys.includes("ctr") || keys.includes("clicks");
  const hasGa = keys.includes("sessions") || keys.includes("engagedsessions") || keys.includes("engaged_sessions");
  if (hasGa && !hasSearch) return "ga4";
  if (hasSearch && !hasGa) return "gsc";
  return "manual_import";
}

const pick = (r: Record<string, unknown>, keys: string[]) => {
  for (const k of keys) {
    if (Object.prototype.hasOwnProperty.call(r, k)) return r[k];
    // case-insensitive fallback
    const found = Object.keys(r).find((rk) => rk.toLowerCase() === k.toLowerCase());
    if (found) return (r as any)[found];
  }
  return undefined;
};

// This local slice accepts page/day totals and query-page rows, not implicit
// dimensional partitions. Unknown columns are rejected rather than dropped.
const IMPORT_COLUMNS = new Set([
  "url", "page", "landingpage", "landing_page", "pagepath", "page_path", "landing page",
  "query", "searchquery", "search_query", "date", "day", "clicks", "impressions", "ctr",
  "position", "averageposition", "average_position", "sessions", "engagedsessions", "engaged_sessions", "engaged sessions",
  "engagementrate", "engagement_rate", "conversions", "notes", "note",
]);

const normalizeRowDate = (v: unknown): string | null => {
  return isIsoDate(v) ? toStr(v) : null;
};

export function normalizeEvidenceRows(payload: ImportedEvidencePayload): { pageMetrics: SeoPageMetric[]; queryMetrics: SeoQueryMetric[]; warnings: string[]; errors: string[] } {
  const pageMetrics: SeoPageMetric[] = [];
  const queryMetrics: SeoQueryMetric[] = [];
  const warnings: string[] = [];
  const errors: string[] = [];
  rowsLoop: for (let i = 0; i < payload.rows.length; i++) {
    const rawRow = payload.rows[i];
    if (!rawRow || typeof rawRow !== "object" || Array.isArray(rawRow)) {
      errors.push(`Row ${i + 1}: must be an object.`);
      continue;
    }
    const r = rawRow as Record<string, unknown>;
    const url = normalizeUrl(toStr(pick(r, ["url", "page", "landingPage", "landing_page", "pagePath", "page_path", "Landing Page"])));
    const query = toStr(pick(r, ["query", "searchQuery", "search_query", "Query"]));
    const rowDate = normalizeRowDate(pick(r, ["date", "day", "Date"]));
    const rawDate = pick(r, ["date", "day", "Date"]);
    if (!isBlank(rawDate) && !rowDate) { errors.push(`Row ${i + 1}: invalid calendar date.`); continue; }
    if (rowDate && ((payload.dateRangeStart && rowDate < payload.dateRangeStart) || (payload.dateRangeEnd && rowDate > payload.dateRangeEnd))) { errors.push(`Row ${i + 1}: date outside declared reporting window.`); continue; }
    const unsupported = Object.keys(r).filter(k => !IMPORT_COLUMNS.has(k.toLowerCase()));
    if (unsupported.length) { errors.push(`Row ${i + 1}: unsupported dimensional/unknown columns (${unsupported.join(", ")}); provide page/day totals or query-page rows.`); continue; }
    const dateRangeStart = rowDate || payload.dateRangeStart || null;
    const dateRangeEnd = rowDate || payload.dateRangeEnd || null;

    const clicksR = parseMetricNumber(pick(r, ["clicks", "Clicks"]), "clicks");
    const impressionsR = parseMetricNumber(pick(r, ["impressions", "Impressions"]), "impressions");
    const ctrR = normalizeCtr(pick(r, ["ctr", "CTR"]));
    const positionR = parseMetricNumber(pick(r, ["position", "averagePosition", "average_position", "Position"]), "position");
    const sessionsR = parseMetricNumber(pick(r, ["sessions", "Sessions"]), "sessions");
    const engagedSessionsR = parseMetricNumber(pick(r, ["engagedSessions", "engaged_sessions", "Engaged sessions"]), "engagedSessions");
    const engagementRateR = normalizeRate(pick(r, ["engagementRate", "engagement_rate"]), "engagementRate");
    const conversionsR = parseMetricNumber(pick(r, ["conversions", "Conversions"]), "conversions");
    for (const [k, rr] of Object.entries({ clicks: clicksR, impressions: impressionsR, ctr: ctrR, position: positionR, sessions: sessionsR, engagedSessions: engagedSessionsR, engagementRate: engagementRateR, conversions: conversionsR })) {
      if ((rr as any).invalid) warnings.push(`Row ${i + 1}: ${(rr as any).invalid} (treated as unknown).`);
    }
    const clicks = clicksR.invalid ? null : clicksR.value;
    const impressions = impressionsR.invalid ? null : impressionsR.value;
    const ctr = ctrR.invalid ? null : ctrR.value;
    const position = positionR.invalid ? null : positionR.value;
    const sessions = sessionsR.invalid ? null : sessionsR.value;
    const engagedSessions = engagedSessionsR.invalid ? null : engagedSessionsR.value;
    const engagementRate = engagementRateR.invalid ? null : engagementRateR.value;
    const conversions = conversionsR.invalid ? null : conversionsR.value;

    // Validate ranges (non-negative counts; ctr/engagement in 0-1 handled above)
    if (clicks !== null && clicks < 0) { warnings.push(`Row ${i + 1}: clicks negative; treated as unknown.`); }
    if (impressions !== null && impressions < 0) { warnings.push(`Row ${i + 1}: impressions negative; treated as unknown.`); }
    if (sessions !== null && sessions < 0) { warnings.push(`Row ${i + 1}: sessions negative; treated as unknown.`); }
    if (engagedSessions !== null && engagedSessions < 0) { warnings.push(`Row ${i + 1}: engagedSessions negative; treated as unknown.`); }

    const safeClicks = clicks !== null && clicks >= 0 ? clicks : null;
    const safeImpr = impressions !== null && impressions >= 0 ? impressions : null;
    const safeSessions = sessions !== null && sessions >= 0 ? sessions : null;
    const safeEngaged = engagedSessions !== null && engagedSessions >= 0 ? engagedSessions : null;

    const hasSearchMetrics = safeClicks !== null || safeImpr !== null || ctr !== null || position !== null;
    const hasGaMetrics = safeSessions !== null || safeEngaged !== null || engagementRate !== null || conversions !== null;
    if (query && hasSearchMetrics) {
      queryMetrics.push({ query, url: url || undefined, clicks: safeClicks, impressions: safeImpr, ctr, position, sourceType: payload.sourceType, dateRangeStart, dateRangeEnd, rowIndex: i + 1 } as any);
    }
    // Keep query-page rows separate from page totals to avoid grain double-counting.
    if (url && !query) {
      pageMetrics.push({ url, page: url, clicks: safeClicks, impressions: safeImpr, ctr, position, sessions: safeSessions, engagedSessions: safeEngaged, engagementRate, conversions, sourceType: payload.sourceType, dateRangeStart, dateRangeEnd, rowIndex: i + 1, sourceIdentity: payload.sourceIdentity || null, timezone: normalizeTimezone(payload.timezone), grain: rowDate ? "page_day" : "page_window", dimensions: {} });
    }
    if (url && query && hasGaMetrics && !hasSearchMetrics) {
      // GA4 page+query-like row without search metrics: keep as page metric only when no query-search grain.
      pageMetrics.push({ url, page: url, clicks: safeClicks, impressions: safeImpr, ctr, position, sessions: safeSessions, engagedSessions: safeEngaged, engagementRate, conversions, sourceType: payload.sourceType, dateRangeStart, dateRangeEnd, rowIndex: i + 1 } as any);
    }
    if (!url && !query) {
      warnings.push(`Row ${i + 1}: skipped row with no URL/query identifier.`);
    }
  }
  return { pageMetrics, queryMetrics, warnings, errors };
}

function classifyOpportunity(p: CohortProduct, m: (SeoPageMetric & { hasSearchMetrics?: boolean; hasAnalyticsMetrics?: boolean }) | undefined): { type: string; band: "high" | "medium" | "low"; score: number; why: string[] } {
  const why: string[] = [];
  let score = Math.min(100, Math.max(0, (p.priorityScore ?? 40)));
  let type = "content_refresh";
  const impressions = m?.impressions ?? null;
  const clicks = m?.clicks ?? null;
  const position = m?.position ?? null;
  const sessions = m?.sessions ?? null;
  const hasSearch = !!m?.hasSearchMetrics || clicks !== null || impressions !== null || position !== null || m?.ctr !== null;
  const hasAnalytics = !!m?.hasAnalyticsMetrics || sessions !== null || m?.engagedSessions !== null;

  if (!hasSearch && !hasAnalytics) {
    type = "measurement_gap";
    score = Math.max(score, 55);
    why.push("No matched page metrics found for this URL in selected evidence; performance is unknown (not zero).");
  } else if (!hasSearch && hasAnalytics) {
    type = "measurement_gap";
    score = Math.max(score, 52);
    why.push("GA4/analytics metrics exist but search metrics (clicks/impressions/position/CTR) are unknown; do not infer search visibility.");
  } else {
    // search metrics observed
    if (impressions !== null && clicks !== null && impressions >= 10 && clicks === 0) {
      type = "ctr_optimization"; score += 12;
      why.push("Observed search metrics show impressions with zero clicks in the selected evidence window; snippet relevance may be weak.");
    } else if (position !== null && impressions !== null && position > 8 && position <= 20 && impressions > 0) {
      type = "striking_distance"; score += 14;
      why.push("Observed average position is in striking distance (roughly 8-20) with existing impressions.");
    } else if (impressions !== null && clicks !== null && impressions === 0 && clicks === 0) {
      type = "indexing_or_discovery"; score += 6;
      why.push("Observed search metrics show zero impressions and zero clicks in selected window; verify indexing/canonical/internal links before rewriting copy.");
    } else if (impressions === null && clicks === null && position === null) {
      type = "measurement_gap"; score = Math.max(score, 52);
      why.push("Search metric fields are missing/unknown; cannot classify CTR/indexing opportunity without observed metrics.");
    } else {
      type = "content_refresh";
      why.push("Observed metrics do not show a clear CTR/striking-distance/indexing pattern; keep recommendation conservative.");
    }
    if (hasAnalytics && !hasSearch) {
      why.push("Analytics sessions exist while search metrics are missing/unknown; confirm attribution/source mapping before assuming search performance.");
    }
  }
  if (isRecentlyImprovedOrPreserved(p)) { score -= 10; why.push("Recently improved/preserved/published product evidence exists; avoid rewriting without fresh supporting evidence."); }
  if (lower(p.editorialStatus) === "prepared") { why.push("Editorial content is prepared but performance evidence should drive the next change."); }
  if (isDuplicateBlockedState(p)) { score -= 20; why.push("Explicit duplicate/canonical blocker present; resolve identity before SEO changes."); }
  const band: "high" | "medium" | "low" = score >= 75 ? "high" : score >= 55 ? "medium" : "low";
  return { type, band, score: Math.max(0, Math.min(100, Math.round(score))), why };
}

function buildRecommendation(p: CohortProduct, m: SeoPageMetric | undefined, cls: ReturnType<typeof classifyOpportunity>): { recommendation: string; actions: string[] } {
  const actions: string[] = [];
  const name = p.productName;
  if (cls.type === "striking_distance") {
    actions.push(`Review current title/meta for ${name} against observed query/page evidence and add missing factual modifiers (plan type, platform, use case) only when verified.`);
    actions.push("Strengthen internal links from relevant category/comparison pages using existing anchor patterns.");
  } else if (cls.type === "ctr_optimization") {
    actions.push(`Test a clearer search snippet for ${name}: specific outcome/use case + brand/product name; keep claims factual.`);
    actions.push("Check SERP/title truncation and ensure meta description reflects on-page value.");
  } else if (cls.type === "indexing_or_discovery") {
    actions.push(`Verify indexability/canonical/sitemap/internal-link inclusion for ${name} before content changes.`);
    actions.push("Collect corroborating crawl/index coverage evidence; do not treat zero observed metrics alone as definitive deindexing.");
  } else {
    actions.push(`Collect/confirm page-level search and analytics evidence for ${name} before editing; prioritize measurement join by exact URL/handle and reporting period.`);
    actions.push("Do not apply CTR/indexing/content rewrite recommendations until observed metrics confirm the issue.");
  }
  if (isRecentlyImprovedOrPreserved(p)) actions.push("Do not republish recently improved/preserved/verified fields unless fresh supporting evidence confirms a new issue.");
  return { recommendation: actions[0], actions };
}

export function buildSeoProposalDraft(op: SeoOpportunity, product: CohortProduct): SeoProposalDraft {
  const handle = product.handle || urlHandle(product.productUrl || "") || "product-handle";
  const url = product.productUrl || `https://itmart24.com/products/${handle}`;
  const currentTitle = "";
  const currentDescription = "";
  const proposedTitle = `${product.productName} | Features, Use Cases & Pricing | ITMart24`.slice(0, 70);
  const proposedDescription = `Explore ${product.productName} on ITMart24: key features, use cases, pricing context, and buyer considerations. Verify current vendor details before purchase.`.slice(0, 160);
  const now = new Date().toISOString();
  const sourceTypes = (op.contributingSourceTypes && op.contributingSourceTypes.length ? op.contributingSourceTypes : []).join(", ") || "unknown";
  const periods = (op.reportingPeriods || []).map((p: any) => `${p.sourceType}:${p.dateRangeStart || "?"}..${p.dateRangeEnd || "?"}${p.timezone ? ` (${p.timezone})` : ""}`);
  const historicalSource = op.isTestFixtureDerived
    ? `TEST FIXTURE evidence (${sourceTypes}) - not genuine business data.`
    : `Imported/retained evidence (${sourceTypes})${periods.length ? `; periods: ${periods.join(" | ")}` : ""}`;
  const proposal: SeoProposal = {
    proposalId: `age-seo-${product.productKey}-${Date.now()}`,
    schemaVersion: 1,
    resourceType: "product",
    resourceId: product.shopifyId || product.adminId || product.productKey,
    shopifyId: product.shopifyId ? Number(product.shopifyId) : null,
    existingUrl: url,
    expectedResourceIdentity: { name: product.productName, handle },
    baselineSource: "AI Growth Engine SEO Intelligence (retained evidence/manual review required; live Shopify baseline not fetched)",
    baselineRetrievedAt: now,
    baselineRevisionOrFingerprint: null,
    currentSeo: {
      title: { kind: "unknown" },
      description: { kind: "unknown" },
      body: { kind: "unknown" },
    },
    proposedSeo: {
      title: proposedTitle,
      description: proposedDescription,
    },
    selectedFieldChanges: ["seo.title", "seo.description"],
    bodyChangeApproved: false,
    targetQueries: [],
    searchIntent: "Commercial investigation / buyer evaluation",
    historicalPerformance: {
      scope: "page",
      period: periods.length ? periods.join(" | ") : (op.metrics.clicks === null && op.metrics.impressions === null ? "unknown" : "selected evidence window"),
      source: historicalSource,
      clicks: op.metrics.clicks,
      impressions: op.metrics.impressions,
      ctr: op.metrics.ctr,
      averagePosition: op.metrics.position,
    },
    factualSources: [],
    unknownInformation: [
      "Current live Shopify title/meta/body not fetched in this local analysis run.",
      "Current indexed/canonical status not live-checked in this run.",
      "Any pricing/claim changes require verified source before publication.",
      ...op.unknowns,
    ],
    reviewDecisions: {
      "seo.title": "pending",
      "seo.description": "pending",
    },
    proposalStatus: "draft",
    exportTimestamp: null,
  };

  let validator: SeoProposalDraft["validator"] = { valid: false, errors: [], warnings: [] };
  try {
    const result = validateSeoProposal(proposal, {}, "admin");
    validator = { valid: result.valid, errors: result.errors, warnings: result.warnings };
  } catch (e: any) {
    validator = { valid: false, errors: [{ field: "proposal", code: "validator_error", message: e?.message || "Validation failed" }], warnings: [] };
  }

  return {
    id: newId("proposal"),
    opportunityId: op.id,
    assignmentId: op.assignmentId,
    productKey: op.productKey,
    productName: op.productName,
    status: "needs_review",
    createdAt: now,
    updatedAt: now,
    evidenceRefs: [],
    recommendation: op.recommendation,
    rationale: op.whyImportant,
    unknowns: proposal.unknownInformation,
    targetFields: ["seo.title", "seo.description"],
    before: { seo: { title: currentTitle || null, description: currentDescription || null }, note: "Current live values not fetched; baseline marked unknown." },
    after: { seo: { title: proposedTitle, description: proposedDescription } },
    seoProposal: proposal as unknown as Record<string, unknown>,
    validator,
    reviewNotes: null,
  };
}


export function buildEvidenceRecord(payload: ImportedEvidencePayload, validationWarnings: string[] = []): EvidenceRecord {
  return {
    id: newId("evidence"),
    sourceType: payload.sourceType,
    sourceLabel: payload.sourceLabel,
    importedAt: new Date().toISOString(),
    dateRangeStart: payload.dateRangeStart ?? null,
    dateRangeEnd: payload.dateRangeEnd ?? null,
    timezone: payload.timezone ?? null,
    sourceIdentity: payload.sourceIdentity ?? null,
    notes: payload.notes || "",
    isTestFixture: Boolean(payload.isTestFixture) || payload.sourceType === "test_fixture",
    rowCount: payload.rows.length,
    validationWarnings,
  };
}

export function storeImportedEvidence(state: AiGrowthEngineState, payload: ImportedEvidencePayload): { evidence: EvidenceRecord; warnings: string[] } {
  const normalized = normalizeEvidenceRows(payload);
  if (normalized.errors.length) {
    throw Object.assign(new Error(`Evidence import rejected: ${normalized.errors.slice(0, 3).join(" ")}`), { status: 400, code: "invalid_evidence_rows", details: { errors: normalized.errors.slice(0, 20) } });
  }
  const importIdentity = (p: any, rows: unknown) => ({ sourceType:p.sourceType,sourceLabel:p.sourceLabel,sourceIdentity:p.sourceIdentity || null,timezone:p.timezone || null,dateRangeStart:p.dateRangeStart || null,dateRangeEnd:p.dateRangeEnd || null,notes:p.notes || "",isTestFixture:Boolean(p.isTestFixture)||p.sourceType==="test_fixture",rows });
  const importHash=(v:unknown)=>crypto.createHash("sha256").update(JSON.stringify(v,(_key,value)=>value&&typeof value==="object"&&!Array.isArray(value)?Object.fromEntries(Object.keys(value).sort().map(k=>[k,value[k]])):value)).digest("hex");
  const importFingerprint = importHash(importIdentity(payload,payload.rows));
  if (growthStorageMode() === "postgres") {
    const existing=state.evidence.find(e=>e.importFingerprint===importFingerprint || importHash(importIdentity(e,(e as any)._rows))===importFingerprint);
    if (existing) { existing.importFingerprint=importFingerprint; return {evidence:existing,warnings:normalized.warnings}; }
  }
  const evidence = buildEvidenceRecord(payload, normalized.warnings.slice(0, 50));
  if (growthStorageMode() === "postgres") evidence.importFingerprint=importFingerprint;
  (evidence as any)._rows = payload.rows; // persisted in state JSON for local functional workflow
  state.evidence.unshift(evidence);
  appendActivity(state, { agentId: "seo_intelligence", level: "info", event: "evidence_imported", message: `Imported ${payload.sourceType} evidence: ${payload.sourceLabel} (${payload.rows.length} rows)${evidence.isTestFixture ? " [TEST FIXTURE]" : ""}`, details: { evidenceId: evidence.id, sourceType: payload.sourceType, isTestFixture: evidence.isTestFixture, warningCount: normalized.warnings.length } });
  return { evidence, warnings: normalized.warnings };
}

function getEvidenceRows(state: AiGrowthEngineState): Array<{ evidence: EvidenceRecord; rows: Array<Record<string, unknown>> }> {
  return state.evidence.map((e) => ({ evidence: e, rows: Array.isArray((e as any)._rows) ? ((e as any)._rows as Array<Record<string, unknown>>) : [] }));
}

type MetricWithProvenance = SeoPageMetric & { evidenceId?: string; evidenceLabel?: string; isTestFixture?: boolean; timezone?: string | null };

function collectMetrics(state: AiGrowthEngineState, opts: { includeRetained: boolean; includeTestFixtures: boolean; evidenceIds?: string[] | null }): { pageMetrics: MetricWithProvenance[]; queryMetrics: SeoQueryMetric[]; sources: string[]; warnings: string[]; contributingEvidence: EvidenceRecord[] } {
  const pageMetrics: MetricWithProvenance[] = [];
  const queryMetrics: SeoQueryMetric[] = [];
  const sources: string[] = [];
  const warnings: string[] = [];
  const contributingEvidence: EvidenceRecord[] = [];

  if (opts.includeRetained) {
    const retained = loadRetainedPilotEvidence();
    pageMetrics.push(...retained.pageMetrics.map((m) => ({ ...m, evidenceId: "retained:phase-4a-baseline", evidenceLabel: "Retained phase-4a SEO_GROWTH_BASELINE.json", sourceIdentity: "https://itmart24.com/:web", isTestFixture: false, timezone: "America/Los_Angeles", grain: "page_window" as const, dimensions: {} })));
    queryMetrics.push(...retained.queryMetrics);
    sources.push(...retained.sources);
    warnings.push(...retained.warnings);
  }

  const selectedIds = Array.isArray(opts.evidenceIds) ? new Set(opts.evidenceIds) : null;
  for (const { evidence, rows } of getEvidenceRows(state)) {
    if (selectedIds && !selectedIds.has(evidence.id)) continue;
    const fixture = isTestFixtureEvidence(evidence);
    if (fixture && !opts.includeTestFixtures) {
      warnings.push(`Excluded test fixture evidence from analysis: ${evidence.sourceLabel} (${evidence.id}).`);
      continue;
    }
    if (!rows.length) { warnings.push(`Evidence ${evidence.sourceLabel} has no stored rows; skipped.`); continue; }
    const payload: ImportedEvidencePayload = {
      sourceType: evidence.sourceType,
      sourceLabel: evidence.sourceLabel,
      dateRangeStart: evidence.dateRangeStart,
      dateRangeEnd: evidence.dateRangeEnd,
      timezone: evidence.timezone,
      sourceIdentity: evidence.sourceIdentity,
      notes: evidence.notes,
      isTestFixture: fixture,
      rows,
      format: "json",
    };
    const normalized = normalizeEvidenceRows(payload);
    if (normalized.errors.length) {
      warnings.push(`${evidence.sourceLabel}: import has invalid rows and was excluded from analysis (${normalized.errors[0]}).`);
      continue;
    }
    pageMetrics.push(...normalized.pageMetrics.map((m) => ({ ...m, evidenceId: evidence.id, evidenceLabel: evidence.sourceLabel, isTestFixture: fixture, timezone: evidence.timezone ?? payload.timezone ?? null })));
    queryMetrics.push(...normalized.queryMetrics);
    contributingEvidence.push(evidence);
    sources.push(`import:${evidence.sourceLabel}${fixture ? " [TEST FIXTURE]" : ""}`);
    warnings.push(...normalized.warnings.map((w) => `${evidence.sourceLabel}: ${w}`));
  }
  return { pageMetrics, queryMetrics, sources: Array.from(new Set(sources)), warnings: Array.from(new Set(warnings)).slice(0, 100), contributingEvidence };
}

const hashInput = (v: unknown) => crypto.createHash("sha256").update(JSON.stringify(v)).digest("hex");

export function runSeoAnalysis(input: {
  assignmentTitle?: string;
  includeRetainedEvidence?: boolean;
  includeTestFixtures?: boolean;
  maxProducts?: number;
  evidenceIds?: string[];
  requestedBy?: string | null;
  dryRun?: boolean;
  idempotencyKey?: string | null;
  monitoringMinimumImpressions?: number; // internal worker policy; not a public route option
}): { assignment: AgentAssignment; job: AgentJob; opportunities: SeoOpportunity[]; proposals: SeoProposalDraft[]; warnings: string[]; sources: string[]; reused?: boolean } {
  const committed = readState();
  // All successful outputs and supersession changes are staged off the committed snapshot.
  const state: AiGrowthEngineState = JSON.parse(JSON.stringify(committed));
  const config = getConfig(state, "seo_intelligence");
  if (!config.enabled) throw Object.assign(new Error("SEO Intelligence agent is disabled in configuration."), { status: 400 });

  const includeRetained = input.includeRetainedEvidence !== false;
  const includeTestFixtures = input.includeTestFixtures === true; // default exclude fixtures from genuine analysis
  const requestedEvidenceIds = Array.isArray(input.evidenceIds) ? Array.from(new Set(input.evidenceIds.map((v) => toStr(v)).filter(Boolean))) : null;
  if (requestedEvidenceIds) {
    const known = new Set(state.evidence.map((e) => e.id));
    const missing = requestedEvidenceIds.filter((id) => !known.has(id));
    if (missing.length) throw Object.assign(new Error(`Unknown evidenceIds: ${missing.join(", ")}`), { status: 400, code: "unknown_evidence_ids" });
  }

  const cohort = loadRetainedCohort();
  const maxProducts = Math.max(1, Math.min(input.maxProducts ?? cohort.products.length, 200));
  const selected = cohort.products.slice(0, maxProducts);

  const effectiveEvidence = (requestedEvidenceIds ? state.evidence.filter((e) => requestedEvidenceIds.includes(e.id)) : state.evidence)
    .filter((e) => includeTestFixtures || !isTestFixtureEvidence(e));
  const evidenceIdsUsed = effectiveEvidence.map((e) => e.id);

  const inputFingerprint = hashInput({
    algorithmVersion: 2,
    monitoringMinimumImpressions: input.monitoringMinimumImpressions,
    agent: "seo_intelligence",
    includeRetained,
    includeTestFixtures,
    maxProducts,
    cohort: selected,
    evidence: effectiveEvidence.map((e) => ({ ...e, _rows: (e as any)._rows || [] })).sort((a,b)=>a.id.localeCompare(b.id)),
    retained: includeRetained ? loadRetainedPilotEvidence() : null,
  });

  const idempotencyKey = toStr(input.idempotencyKey) || null;
  // Bind keys to the request, then preserve its first evidence snapshot. An omitted
  // selection means all imports at first execution, not all imports at every retry.
  const requestFingerprint = hashInput({
    monitoringMinimumImpressions: input.monitoringMinimumImpressions,
    includeRetained, includeTestFixtures, maxProducts: input.maxProducts ?? null,
    evidenceIds: requestedEvidenceIds === null ? null : [...requestedEvidenceIds].sort(),
  });
  const boundAssignment = idempotencyKey ? state.assignments.find(a => a.agentId === "seo_intelligence" && a.idempotencyKey === idempotencyKey) : undefined;
  if (boundAssignment && boundAssignment.requestFingerprint !== requestFingerprint) throw Object.assign(new Error("Idempotency key is already bound to different analysis inputs."), { status: 409, code: "idempotency_conflict" });
  if (boundAssignment && boundAssignment.status !== "completed") throw Object.assign(new Error("The previous execution for this key did not complete. Use a new key for a new attempt."), { status: 409, code: "idempotency_previous_failure" });
  // A stable retry returns its original completion, even after another run supersedes it.
  const existingAssignment = boundAssignment || (!idempotencyKey ? state.assignments.find(a => a.agentId === "seo_intelligence" && a.inputFingerprint === inputFingerprint && a.status === "completed") : undefined);
  if (existingAssignment) {
    const existingJob = state.jobs.find((j) => j.assignmentId === existingAssignment.id && j.status === "completed");
    if (!existingJob) throw Object.assign(new Error("Completed assignment has no matching completed job."), { status: 500, code: "inconsistent_execution" });
    const existingOpps = state.opportunities.filter((o) => o.assignmentId === existingAssignment.id);
    const existingProps = state.proposals.filter((p) => p.assignmentId === existingAssignment.id);
    appendActivity(state, { agentId: "seo_intelligence", assignmentId: existingAssignment.id, jobId: existingJob?.id || null, level: "info", event: "assignment_reused", message: "Reused existing completed SEO analysis for identical input/evidence fingerprint (no duplicate opportunities/proposals created).", details: { inputFingerprint } });
    if (!input.dryRun) writeState(state);
    return { assignment: existingAssignment, job: existingJob as AgentJob, opportunities: existingOpps, proposals: existingProps, warnings: ["Reused existing completed analysis for identical input; no duplicate results created."], sources: [], reused: true };
  }

  const metrics = collectMetrics(state, { includeRetained, includeTestFixtures, evidenceIds: requestedEvidenceIds });
  const aggregated = mergePageMetrics(metrics.pageMetrics);
  const metricMap = aggregated.metrics;
  const warnings = [...cohort.warnings, ...metrics.warnings, ...aggregated.warnings];
  const sources = [...cohort.sources, ...metrics.sources];
  const contributingEvidence = metrics.contributingEvidence;
  const isFixtureDerived = includeTestFixtures && contributingEvidence.some((e) => isTestFixtureEvidence(e));
  const hasGenuineEvidence = includeRetained || contributingEvidence.some((e) => !isTestFixtureEvidence(e));
  const fixtureOnlyBlocked = !hasGenuineEvidence && !includeTestFixtures;
  if (fixtureOnlyBlocked) {
    warnings.push("No genuine evidence available (test fixtures excluded by default). No opportunities/proposals generated.");
  }

  const today = new Date().toISOString().slice(0, 10);
  const jobsToday = state.jobs.filter((j) => j.agentId === "seo_intelligence" && j.createdAt.slice(0, 10) === today && j.status !== "failed").length;
  if (jobsToday >= config.dailyJobLimit) throw Object.assign(new Error(`Daily job limit reached (${config.dailyJobLimit}).`), { status: 429, code: "daily_limit" });

  const assignmentId = newId("assign");
  const jobId = newId("job");
  const now = new Date().toISOString();
  const assignment: AgentAssignment = {
    id: assignmentId,
    agentId: "seo_intelligence",
    title: input.assignmentTitle || `SEO Intelligence analysis (${today})`,
    status: "running",
    createdAt: now,
    updatedAt: now,
    requestedBy: input.requestedBy || null,
    evidenceIds: [...contributingEvidence.map(e => e.id), ...(includeRetained ? ["retained:phase-4a-baseline"] : [])],
    cohortSize: selected.length,
    configSnapshot: { ...config, includeRetainedEvidence: includeRetained },
    summary: null,
    inputFingerprint,
    idempotencyKey,
    requestFingerprint,
    includeTestFixtures,
    isTestFixtureDerived: isFixtureDerived,
    provenanceStatus: isFixtureDerived ? "fixture" : hasGenuineEvidence ? "genuine" : "unclassified",
    supersededByAssignmentId: null,
  };
  const job: AgentJob = {
    id: jobId,
    assignmentId,
    agentId: "seo_intelligence",
    jobType: "seo_analysis",
    status: "running",
    createdAt: now,
    startedAt: now,
    updatedAt: now,
    progress: 10,
    message: "Loaded evidence and cohort",
    metrics: { evidenceRecords: contributingEvidence.length + (includeRetained ? 1 : 0), productsAnalyzed: 0, opportunitiesFound: 0, proposalsGenerated: 0 },
    inputFingerprint,
    includeTestFixtures,
    isTestFixtureDerived: isFixtureDerived,
    provenanceStatus: assignment.provenanceStatus,
  };

  const commitSuccess = () => {
    for (const a of state.assignments) {
      if (assignment.provenanceStatus !== "unclassified" && a.agentId === "seo_intelligence" && a.status === "completed" && !a.supersededByAssignmentId && a.provenanceStatus === assignment.provenanceStatus && Boolean(a.includeTestFixtures) === includeTestFixtures) {
        a.supersededByAssignmentId = assignmentId;
        a.updatedAt = now;
      }
    }
    state.assignments.unshift(assignment); state.jobs.unshift(job);
    if (!input.dryRun) writeState(state);
  };

  appendActivity(state, { agentId: "seo_intelligence", assignmentId, jobId, level: "info", event: "assignment_started", message: `Started SEO analysis for ${selected.length} products.`, details: { includeRetainedEvidence: includeRetained, includeTestFixtures, evidenceCount: contributingEvidence.length, evidenceIds: evidenceIdsUsed } });

  try {
    const opportunities: SeoOpportunity[] = [];
    const proposals: SeoProposalDraft[] = [];
    if (fixtureOnlyBlocked) {
      // persist an auditable empty completed run, no fabricated business opportunities
      job.status = "completed"; job.completedAt = now; job.updatedAt = now; job.progress = 100; job.message = "No genuine evidence available after fixture exclusion; no opportunities/proposals generated."; job.metrics = { evidenceRecords: 0, productsAnalyzed: 0, opportunitiesFound: 0, proposalsGenerated: 0 };
      assignment.status = "completed"; assignment.updatedAt = now; assignment.summary = job.message;
      appendActivity(state, { agentId: "seo_intelligence", assignmentId, jobId, level: "warn", event: "assignment_completed_no_genuine_evidence", message: job.message, details: { inputFingerprint } });
      commitSuccess();
      return { assignment, job, opportunities, proposals, warnings, sources, reused: false };
    }

    for (const product of selected) {
      const url = normalizeUrl(product.productUrl || (product.handle ? `https://itmart24.com/products/${product.handle}` : ""));
      const metric = url ? (metricMap.get(url) as any) : undefined;
      let cls = classifyOpportunity(product, metric);
      if(input.monitoringMinimumImpressions && (metric?.impressions===null || metric?.impressions===undefined || metric.impressions<input.monitoringMinimumImpressions)) {
        cls={type:"measurement_gap",band:"low",score:40,why:["Scheduled monitoring minimum search evidence is not met. Preserve recently improved content and collect further measurements."]};
      }
      const rec = buildRecommendation(product, metric, cls);
      const unknowns: string[] = [];
      if (!url) unknowns.push("Product URL/handle missing; cannot join page metrics reliably.");
      if (!metric) unknowns.push("No matching page metric row found for this URL in selected evidence (unknown, not zero).");
      if (metric && !metric.hasSearchMetrics) unknowns.push("Search metrics (clicks/impressions/CTR/position) missing or unknown for matched evidence.");
      if (metric && metric.clicks === null && metric.impressions === null && metric.position === null && metric.ctr === null) unknowns.push("Clicks/impressions/CTR/position missing in matched evidence.");
      const contributingEvidenceIds = Array.from(new Set(((metric?.evidenceIds || []) as any[]).filter(Boolean))).map(String);
      const contributingSourceTypes = Array.from(new Set(((metric?.sourceTypes || (metric?.sourceType ? [metric.sourceType] : [])) as any[]).filter(Boolean))).map(String) as EvidenceSourceType[];
      const reportingPeriods = metric?.reportingPeriods || [];
      const evidenceSummary = [
        ...sources.slice(0, 8).map((s) => `Available evidence: ${s}`),
        metric ? `Matched metrics (${contributingSourceTypes.join("+") || metric.sourceType}${metric.dateRangeStart || metric.dateRangeEnd ? ` ${metric.dateRangeStart || "?"} to ${metric.dateRangeEnd || "?"}` : ""}): clicks=${metric.clicks ?? "unknown"}, impressions=${metric.impressions ?? "unknown"}, ctr=${metric.ctr ?? "unknown"}, position=${metric.position ?? "unknown"}, sessions=${metric.sessions ?? "unknown"}, engagedSessions=${metric.engagedSessions ?? "unknown"}.` : "Matched metrics: none (unknown).",
      ];
      if (isFixtureDerived) evidenceSummary.push("Contains TEST FIXTURE derived evidence; not a genuine business result.");

      const op: SeoOpportunity = {
        id: newId("opp"),
        assignmentId,
        productKey: product.productKey,
        productName: product.productName,
        productUrl: url || null,
        priorityScore: cls.score,
        priorityBand: cls.band,
        opportunityType: cls.type,
        title: `${product.productName}: ${cls.type.replace(/_/g, " ")}`,
        whyImportant: cls.why.join(" ") || "Prioritized from retained cohort evidence.",
        evidenceSummary,
        metrics: {
          clicks: metric?.clicks ?? null,
          impressions: metric?.impressions ?? null,
          ctr: metric?.ctr ?? null,
          position: metric?.position ?? null,
          sessions: metric?.sessions ?? null,
          engagedSessions: metric?.engagedSessions ?? null,
        },
        unknowns,
        recommendation: rec.recommendation,
        proposedActions: rec.actions,
        measurementStatus: metric && (metric.hasSearchMetrics || metric.hasAnalyticsMetrics) ? "baseline_recorded" : "unknown",
        baselineSnapshotId: null,
        provenanceStatus: assignment.provenanceStatus,
        primarySearchSourceType: metric?.primarySearchSourceType || null,
        availableEvidenceIds: metric?.availableEvidenceIds || [],
        discardedEvidence: metric?.discardedEvidence || [],
        sourceBreakdown: metric?.sourceBreakdown || [],
        metricProvenance: metric?.metricProvenance || {},
        contributingEvidenceIds,
        contributingSourceTypes,
        reportingPeriods: reportingPeriods as any,
        isTestFixtureDerived: isFixtureDerived || Boolean((metric?.sourceRows||[]).some((r:any)=>String(r.sourceLabel||"").toLowerCase().includes("fixture"))),
        latestComparison: null,
      };
      opportunities.push(op);

      const duplicateBlocked = isDuplicateBlockedState(product);
      const recentlyImproved = isRecentlyImprovedOrPreserved(product);
      // Do not generate rewrite proposals for explicit duplicate blockers, and do not recommend rewrites for recently improved/preserved products without meaningful fresh observed issue.
      const hasMeaningfulEvidence = !!metric && ((metric.hasSearchMetrics && ((metric.impressions ?? 0) > 0 || (metric.clicks ?? 0) > 0 || metric.position !== null)) || (metric.hasAnalyticsMetrics && ((metric.sessions ?? 0) > 0)));
      const allowProposal = !duplicateBlocked && (!recentlyImproved || (hasMeaningfulEvidence && cls.type !== "content_refresh" && cls.type !== "measurement_gap"));
      if (allowProposal && !(input.monitoringMinimumImpressions && cls.type === "measurement_gap")) {
        const proposal = buildSeoProposalDraft(op, product);
        proposal.evidenceRefs = contributingEvidenceIds;
        proposal.provenanceStatus = assignment.provenanceStatus;
        proposal.isTestFixtureDerived = op.isTestFixtureDerived;
        proposal.contributingSourceTypes = contributingSourceTypes;
        proposal.reportingPeriods = reportingPeriods as any;
        if (op.isTestFixtureDerived) {
          proposal.unknowns = Array.from(new Set([...(proposal.unknowns || []), "Derived from TEST FIXTURE evidence; do not treat as genuine business recommendation."]));
          proposal.rationale = `[TEST FIXTURE] ${proposal.rationale}`;
        }
        if (cls.type === "measurement_gap") {
          proposal.recommendation = `Evidence-first: confirm page-level search/analytics metrics for this exact URL before applying metadata changes. Draft kept for review only.`;
          proposal.unknowns = Array.from(new Set([...(proposal.unknowns || []), "No matching observed page-level metrics found in selected evidence; measurement gap remains."]));
        }
        if (recentlyImproved && !hasMeaningfulEvidence) {
          proposal.recommendation = `Recently improved/preserved product: do not rewrite without fresh supporting evidence. ${proposal.recommendation}`;
          proposal.unknowns = Array.from(new Set([...(proposal.unknowns || []), "Recently improved/preserved/published product - avoid re-optimization without fresh evidence."]));
        }
        proposals.push(proposal);
      }
    }

    opportunities.sort((a, b) => b.priorityScore - a.priorityScore);
    const topOps = opportunities.slice(0, 100);

    const snapshots: MeasurementSnapshot[] = topOps.filter((o) => o.measurementStatus === "baseline_recorded").map((o) => {
      const metric = (o.productUrl ? metricMap.get(normalizeUrl(o.productUrl)) : undefined) as any;
      const sourceEvidenceIds = Array.from(new Set(((metric?.evidenceIds || o.contributingEvidenceIds || []) as string[]).filter(Boolean)));
      const sourceTypes = Array.from(new Set(((metric?.sourceTypes || o.contributingSourceTypes || []) as EvidenceSourceType[]).filter(Boolean)));
      return {
        id: newId("snap"),
        assignmentId,
        productKey: o.productKey,
        capturedAt: now,
        sourceEvidenceIds,
        ...commonReportingWindow(metric?.reportingPeriods || []),
        reportingPeriods: metric?.reportingPeriods || [],
        metricProvenance: metric?.metricProvenance || {},
        primarySearchSourceType: metric?.primarySearchSourceType || null,
        provenanceStatus: assignment.provenanceStatus,
        sourceTypes,
        isTestFixtureDerived: Boolean(o.isTestFixtureDerived),
        metrics: { ...o.metrics },
      };
    });
    const snapByProduct = new Map(snapshots.map((s) => [s.productKey, s.id]));
    for (const o of topOps) { o.baselineSnapshotId = snapByProduct.get(o.productKey) || null; }

    job.status = "completed";
    job.completedAt = new Date().toISOString();
    job.updatedAt = job.completedAt;
    job.progress = 100;
    job.message = `Analysis completed. ${topOps.length} opportunities, ${proposals.length} proposals.${isFixtureDerived ? " TEST FIXTURE derived." : ""}`;
    job.metrics = { evidenceRecords: contributingEvidence.length + (includeRetained ? 1 : 0), productsAnalyzed: selected.length, opportunitiesFound: topOps.length, proposalsGenerated: proposals.length };

    assignment.status = "completed";
    assignment.updatedAt = job.completedAt;
    assignment.summary = `Analyzed ${selected.length} cohort products using ${sources.length} evidence source(s). Generated ${topOps.length} prioritized opportunities and ${proposals.length} reviewable proposals. No live publication performed.${isFixtureDerived ? " TEST FIXTURE derived - not genuine business output." : ""}`;

    appendUsage(state, { agentId: "seo_intelligence", assignmentId, provider: null, model: null, operation: "deterministic_seo_analysis", requests: 0, inputTokens: 0, outputTokens: 0, estimatedCostUsd: 0, actualCostUsd: 0, note: "No paid AI/provider API call made. Deterministic local evidence analysis only." });
    appendActivity(state, { agentId: "seo_intelligence", assignmentId, jobId, level: "info", event: "assignment_completed", message: assignment.summary || "Completed", details: { opportunities: topOps.length, proposals: proposals.length, warnings: warnings.length, inputFingerprint, isTestFixtureDerived: isFixtureDerived } });

    state.opportunities.unshift(...topOps);
    state.proposals.unshift(...proposals);
    state.snapshots.unshift(...snapshots);

    commitSuccess();
    return { assignment, job, opportunities: topOps, proposals, warnings, sources };
  } catch (e: any) {
    const failedState: AiGrowthEngineState = JSON.parse(JSON.stringify(committed));
    const failedAt = new Date().toISOString();
    const failedJob: AgentJob = { ...job, status: "failed", updatedAt: failedAt, completedAt: failedAt, progress: 0, error: e?.message || String(e), message: "Analysis failed; staged successful outputs were not committed.", metrics: { ...job.metrics, opportunitiesFound: 0, proposalsGenerated: 0 } };
    const failedAssignment: AgentAssignment = { ...assignment, status: "failed", updatedAt: failedAt, summary: null, error: failedJob.error, supersededByAssignmentId: null };
    failedState.assignments.unshift(failedAssignment); failedState.jobs.unshift(failedJob);
    appendActivity(failedState, { agentId: "seo_intelligence", assignmentId, jobId, level: "error", event: "assignment_failed", message: failedJob.error || "Analysis failed", details: { inputFingerprint } });
    if (!input.dryRun) writeState(failedState);
    throw e;
  }
}

export function getSeoOverview(opts: VisibilityOptions = {}) {
  const state = readState();
  const cohort = loadRetainedCohort();
  const retained = loadRetainedPilotEvidence();
  const includeTestFixtures = opts.includeTestFixtures === true;
  const visibleAssignments = state.assignments.filter(a => a.agentId === "seo_intelligence" && isVisible(a, opts));
  const visibleJobs = state.jobs.filter(j => j.agentId === "seo_intelligence" && isVisible(j, opts));
  const currentIds = currentAssignmentIds(state, opts);
  const currentOpportunities = state.opportunities.filter(o => isVisible(o, opts) && currentIds.has(o.assignmentId));
  const currentProposals = state.proposals.filter(p => isVisible(p, opts) && currentIds.has(p.assignmentId));
  const nowMs = Date.now();
  const cache = state.analyticsCache || [];
  const cacheCount = (provider: AnalyticsProviderId) => cache.filter((e) => e.provider === provider && new Date(e.expiresAt).getTime() > nowMs).length;
  const gscStatus = buildProviderStatus("gsc", state.analyticsStatus?.gsc, cacheCount("gsc"));
  const ga4Status = buildProviderStatus("ga4", state.analyticsStatus?.ga4, cacheCount("ga4"));
  return {
    counts: {
      evidence: state.evidence.filter(e => includeTestFixtures || !isTestFixtureEvidence(e)).length,
      assignments: visibleAssignments.length, jobs: visibleJobs.length,
      proposals: currentProposals.length, opportunities: currentOpportunities.length,
      activity: state.activity.length, fixtureDerivedExcluded: !includeTestFixtures,
      quarantinedOutputs: state.opportunities.filter(o => o.provenanceStatus === "unclassified").length,
    },
    agent: {
      id: "seo_intelligence",
      name: "SEO Intelligence Agent",
      status: "functional",
      implementation: "AI-GROWTH-ENGINE-01 local vertical slice",
    },
    cohort: {
      count: cohort.products.length,
      sources: cohort.sources,
      warnings: cohort.warnings,
      products: cohort.products,
    },
    retainedEvidence: {
      sources: retained.sources,
      warnings: retained.warnings,
      dateRanges: retained.dateRanges,
      pageMetricRows: retained.pageMetrics.length,
      queryMetricRows: retained.queryMetrics.length,
    },
    importedEvidence: state.evidence.map((e: any) => { const { _rows, ...rest } = e || {}; return { ...rest, hasRows: Array.isArray(_rows) && _rows.length > 0, isTestFixture: isTestFixtureEvidence(e) }; }),
    recentAssignments: visibleAssignments.slice(0, 10),
    recentJobs: visibleJobs.slice(0, 10),
    opportunities: currentOpportunities.slice(0, 20),
    proposals: currentProposals.slice(0, 20),
    integrationStatus: {
      gsc: `Google Search Console read-only MCP runtime: ${gscStatus.connectionStatus}; existing property ${gscStatus.propertyIdentity}; configured=${gscStatus.configured}, authorized=${gscStatus.liveRetrievalAuthorized}; last success ${gscStatus.lastSuccessfulRetrievalAt || "never"}; retained evidence/import remains supported`,
      ga4: `Google Analytics 4 read-only MCP runtime: ${ga4Status.connectionStatus}; property ${ga4Status.propertyIdentity}; configured=${ga4Status.configured}, authorized=${ga4Status.liveRetrievalAuthorized}; last success ${ga4Status.lastSuccessfulRetrievalAt || "never"}; retained evidence/import remains supported`,
      bing: "not_directly_connected_from_admin_backend; manual/import workflow only",
      technicalSeo: "existing local tool/MCP evidence only; no admin runtime connector",
      internalAnalytics: "existing admin analytics available in app; SEO agent uses imported/retained/live read-only evidence in this slice",
      aiCalls: "disabled_for_this_assignment",
    },
    notes: [
      "Test fixtures are excluded from genuine analysis/counts by default.",
      "Current actionable counts show latest non-superseded completed assignment results only; history is preserved.",
      "Live provider retrieval is bounded to the retained cohort (max 33 products), read-only, cached, and requires explicit environment authorization.",
    ],
  };
}

export function getAnalyticsStatus() {
  const state = readState();
  const now = Date.now();
  const cache = state.analyticsCache || [];
  const cacheCount = (provider: AnalyticsProviderId) => cache.filter((e) => e.provider === provider && new Date(e.expiresAt).getTime() > now).length;
  const gsc = buildProviderStatus("gsc", state.analyticsStatus?.gsc, cacheCount("gsc"));
  const ga4 = buildProviderStatus("ga4", state.analyticsStatus?.ga4, cacheCount("ga4"));
  return {
    checkedAt: new Date(now).toISOString(),
    liveRetrievalAuthorized: isLiveAnalyticsEnabled(),
    cacheTtlMinutes: getAnalyticsCacheTtlMinutes(),
    maxProducts: MAX_COHORT_PRODUCTS,
    maxDateRangeDays: maxDateRangeDays(),
    providers: { gsc, ga4 },
    disclosure: "Live GSC and GA4 metrics remain provider-specific and keep their native grains; missing rows are unknown, not zero. GA4 sessions are not contrasted as demand against GSC impressions, and topline clicks do not represent interactions with organic search results.",
  };
}

export interface RefreshSeoAnalyticsInput {
  startDate?: unknown;
  endDate?: unknown;
  maxProducts?: unknown;
  sources?: unknown;
  forceRefresh?: unknown;
  requestedBy?: unknown;
}

type RefreshSourceResult = {
  provider: AnalyticsProviderId;
  status: "success" | "error" | "cached";
  cached: boolean;
  rows?: Array<Record<string, unknown>>;
  warnings: string[];
  requestCount: number;
  attemptedRequestCount: number;
  successfulRequestCount: number;
  failedRequestCount: number;
  metadata: Record<string, unknown>;
  timezone?: string | null;
  evidenceId?: string | null;
  reusedEvidence?: boolean;
  error?: string;
  code?: string;
};

const refreshHttpError = (code: string, message: string, status = 400): never => {
  const err: any = new Error(message);
  err.code = code;
  err.status = status;
  throw err;
};

const analyticsSourceIdentity: Record<AnalyticsProviderId, string> = { gsc: GSC_SOURCE_IDENTITY, ga4: GA4_SOURCE_IDENTITY };
const emptyAccounting = () => ({ attemptedRequestCount: 0, successfulRequestCount: 0, failedRequestCount: 0 });

function validateAnalyticsRange(startRaw: unknown, endRaw: unknown): { startDate: string; endDate: string; days: number } {
  const startDate = toStr(startRaw);
  const endDate = toStr(endRaw);
  if (!startDate || !endDate) refreshHttpError("invalid_date_range", "startDate and endDate are required in YYYY-MM-DD format.", 400);
  if (!isIsoDate(startDate) || !isIsoDate(endDate)) refreshHttpError("invalid_date_range", "startDate and endDate must be valid YYYY-MM-DD dates.", 400);
  if (startDate > endDate) refreshHttpError("invalid_date_range", "startDate must not be after endDate.", 400);
  const days = Math.floor((Date.parse(`${endDate}T00:00:00Z`) - Date.parse(`${startDate}T00:00:00Z`)) / 86400000) + 1;
  if (days > maxDateRangeDays()) refreshHttpError("date_range_too_large", `Date range must not exceed ${maxDateRangeDays()} days.`, 400);
  const todayUtc = new Date().toISOString().slice(0, 10);
  if (endDate > todayUtc) refreshHttpError("end_date_in_future", "endDate must not be later than today in UTC.", 400);
  return { startDate, endDate, days };
}

export async function refreshSeoAnalytics(input: RefreshSeoAnalyticsInput) {
  const range = validateAnalyticsRange(input.startDate, input.endDate);
  const suppliedSources = input.sources === undefined || input.sources === null ? ["gsc", "ga4"] : input.sources;
  if (!Array.isArray(suppliedSources) || suppliedSources.length === 0) refreshHttpError("invalid_sources", "sources must be a non-empty array containing gsc and/or ga4.", 400);
  const rawSources: unknown[] = suppliedSources as unknown[];
  const sources: AnalyticsProviderId[] = [];
  for (const raw of rawSources) {
    const source = toStr(raw).toLowerCase();
    if (source !== "gsc" && source !== "ga4") refreshHttpError("invalid_sources", "sources may only contain gsc and/or ga4.", 400);
    if (!sources.includes(source as AnalyticsProviderId)) sources.push(source as AnalyticsProviderId);
  }
  if (sources.length > 2) refreshHttpError("invalid_sources", "sources may only contain gsc and/or ga4.", 400);

  const requestedMaxRaw = input.maxProducts;
  const requestedMax = requestedMaxRaw === undefined || requestedMaxRaw === null || requestedMaxRaw === "" ? MAX_COHORT_PRODUCTS : Number(requestedMaxRaw);
  if (!Number.isInteger(requestedMax) || requestedMax < 1 || requestedMax > MAX_COHORT_PRODUCTS) {
    refreshHttpError("invalid_max_products", `maxProducts must be an integer between 1 and ${MAX_COHORT_PRODUCTS}.`, 400);
  }
  const forceRefresh = input.forceRefresh === true;
  const startedMs = Date.now();
  const checkedAt = new Date(startedMs).toISOString();
  const planned = readState();
  const cohort = loadRetainedCohort();
  const selected = cohort.products.slice(0, requestedMax);
  const productUrlPattern = /^https?:\/\/[^/]+\/products\/[^/]+$/i;
  const cohortUrls = Array.from(new Set(selected
    .map((p) => normalizeUrl(p.productUrl || (p.handle ? `https://itmart24.com/products/${p.handle}` : "")))
    .filter((u) => productUrlPattern.test(u))));
  if (!cohortUrls.length) refreshHttpError("cohort_unavailable", "The retained product cohort did not yield any product URLs for analytics retrieval.", 409);
  const cohortFingerprint = hashInput({ urls: cohortUrls.slice().sort(), maxProducts: requestedMax });
  const cacheTtlMs = getAnalyticsCacheTtlMinutes() * 60 * 1000;
  const keyFor = (provider: AnalyticsProviderId) => hashInput({ provider, startDate: range.startDate, endDate: range.endDate, cohortFingerprint, queryVersion: ANALYTICS_QUERY_VERSIONS[provider] });
  const cacheSnapshot = planned.analyticsCache || [];
  const existingEvidenceSnapshot = planned.evidence || [];
  const results: RefreshSourceResult[] = [];

  for (const provider of sources) {
    let key = keyFor(provider);
    const cacheEntry = cacheSnapshot.find((e) => e.key === key && e.provider === provider) || null;
    const cacheValid = !!cacheEntry
      && !forceRefresh
      && cacheTtlMs > 0
      && new Date(cacheEntry.expiresAt).getTime() > startedMs
      && (!cacheEntry.evidenceId || existingEvidenceSnapshot.some((e) => e.id === cacheEntry.evidenceId));
    if (cacheValid && cacheEntry) {
      results.push({
        provider, status: "cached", cached: true, warnings: cacheEntry.warnings || [], requestCount: 0,
        ...emptyAccounting(),
        metadata: cacheEntry.metadata || {}, evidenceId: cacheEntry.evidenceId || null, reusedEvidence: true,
        timezone: cacheEntry.timezone ?? null,
      });
      continue;
    }

    if (!isLiveAnalyticsEnabled()) {
      results.push({
        provider, status: "error", cached: false, warnings: [],
        requestCount: 0, ...emptyAccounting(), metadata: {}, evidenceId: null,
        error: "Live Google provider retrieval is disabled. Explicit owner authorization and AI_GROWTH_LIVE_ANALYTICS_ENABLED=true are required before any provider call.",
        code: "live_analytics_disabled",
      });
      continue;
    }

    try {
      const fetched = await fetchAnalyticsProvider(provider, { startDate: range.startDate, endDate: range.endDate, cohortUrls });
      const verifiedTimezone = provider === "gsc" ? GSC_TIMEZONE : toStr(fetched.metadata.reportingTimezone);
      const reportingPlan = providerReportingPlan.getStore();
      if (reportingPlan && verifiedTimezone) {
        Object.assign(range, validateAnalyticsRange(reportingPlan.range(verifiedTimezone).startDate, reportingPlan.range(verifiedTimezone).endDate));
        key = keyFor(provider);
      }
      if (!verifiedTimezone || !normalizeTimezone(verifiedTimezone) || (provider === "ga4" && fetched.metadata.timezoneVerified !== true)) {
        results.push({
          provider, status: "error", cached: false, warnings: [],
          requestCount: fetched.requestCount,
          attemptedRequestCount: fetched.attemptedRequestCount,
          successfulRequestCount: fetched.successfulRequestCount,
          failedRequestCount: fetched.failedRequestCount,
          metadata: fetched.metadata, evidenceId: null,
          error: provider === "ga4"
            ? "Google Analytics 4 retrieval did not return an authoritative verified reporting timezone; no evidence was stored."
            : "Google Search Console retrieval did not return a valid reporting timezone; no evidence was stored.",
          code: provider === "ga4" ? "ga4_timezone_unavailable" : "gsc_timezone_unavailable",
        });
        continue;
      }
      results.push({
        provider, status: "success", cached: false,
        rows: fetched.rows, warnings: fetched.warnings, requestCount: fetched.attemptedRequestCount,
        attemptedRequestCount: fetched.attemptedRequestCount,
        successfulRequestCount: fetched.successfulRequestCount,
        failedRequestCount: fetched.failedRequestCount,
        metadata: fetched.metadata, timezone: verifiedTimezone, evidenceId: null, reusedEvidence: false,
      });
    } catch (error: any) {
      const accounting = getAnalyticsErrorAccounting(error) || emptyAccounting();
      results.push({
        provider, status: "error", cached: false, warnings: [],
        requestCount: accounting.attemptedRequestCount,
        attemptedRequestCount: accounting.attemptedRequestCount,
        successfulRequestCount: accounting.successfulRequestCount,
        failedRequestCount: accounting.failedRequestCount,
        metadata: {}, evidenceId: null,
        error: sanitizeProviderMessage(error?.message || "Provider retrieval failed."),
        code: toStr(error?.code) || "provider_error",
      });
    }
  }

  const needsCommit = results.some((r) => r.status !== "cached");
  if (needsCommit) {
    const nowIso = new Date().toISOString();
    updateState((state) => {
      state.analyticsStatus = state.analyticsStatus && typeof state.analyticsStatus === "object" ? state.analyticsStatus : {};
      state.analyticsCache = Array.isArray(state.analyticsCache) ? state.analyticsCache : [];
      for (const result of results) {
        if (result.status === "cached") continue;
        const provider = result.provider;
        const key = keyFor(provider);
        const previous = state.analyticsStatus[provider];
        if (result.status === "error") {
          state.analyticsStatus[provider] = {
            ...(previous || { provider }),
            provider,
            lastAttemptAt: nowIso,
            lastError: truncateText(result.error || "Provider retrieval failed.", 500),
            lastDateRangeStart: range.startDate,
            lastDateRangeEnd: range.endDate,
            lastWarnings: [],
            lastRequestCount: result.attemptedRequestCount,
            lastAttemptedRequestCount: result.attemptedRequestCount,
            lastSuccessfulRequestCount: result.successfulRequestCount,
            lastFailedRequestCount: result.failedRequestCount,
            ...(provider === "ga4" ? { lastVerifiedTimezone: null } : {}),
          };
          appendActivity(state, {
            agentId: "seo_intelligence", assignmentId: null, jobId: null, level: "error", event: `${provider}_analytics_refresh_failed`,
            message: `${provider.toUpperCase()} live analytics retrieval failed for ${range.startDate}..${range.endDate}; no evidence was stored.`,
            details: {
              provider, code: result.code || "provider_error", startDate: range.startDate, endDate: range.endDate,
              error: result.error || null, attemptedRequestCount: result.attemptedRequestCount,
              successfulRequestCount: result.successfulRequestCount, failedRequestCount: result.failedRequestCount,
              liveRetrievalAuthorized: isLiveAnalyticsEnabled(),
            },
          });
          continue;
        }

        const fetchWarnings = Array.isArray(result.warnings) ? result.warnings : [];
        const rows = Array.isArray(result.rows) ? result.rows : [];
        const sourceTimezone = toStr(result.timezone);
        if (!sourceTimezone || !normalizeTimezone(sourceTimezone)) {
          result.status = "error";
          result.error = `${provider.toUpperCase()} retrieval did not return a verified reporting timezone; no evidence was stored.`;
          result.code = `${provider}_timezone_unavailable`;
          state.analyticsStatus[provider] = {
            ...(previous || { provider }),
            provider,
            lastAttemptAt: nowIso,
            lastError: result.error,
            lastDateRangeStart: range.startDate,
            lastDateRangeEnd: range.endDate,
            lastWarnings: [],
            lastRequestCount: result.attemptedRequestCount,
            lastAttemptedRequestCount: result.attemptedRequestCount,
            lastSuccessfulRequestCount: result.successfulRequestCount,
            lastFailedRequestCount: result.failedRequestCount,
            ...(provider === "ga4" ? { lastVerifiedTimezone: null } : {}),
          };
          continue;
        }
        let evidenceId: string | null = null;
        let reusedEvidence = false;
        if (rows.length > 0) {
          const dataFingerprint = hashInput({ provider, rows });
          const existing = state.evidence.find((e) => e.retrievalKey === key && e.dataFingerprint === dataFingerprint);
          if (existing) {
            evidenceId = existing.id;
            reusedEvidence = true;
          } else {
            const sourceLabel = `${provider === "gsc" ? "GSC" : "GA4"} live retrieval ${range.startDate}..${range.endDate}`;
            const notes = [
              `Live read-only ${provider === "gsc" ? "Google Search Console" : "Google Analytics 4"} MCP retrieval via existing provider connector.`,
              `Cohort products requested: ${selected.length}; cohort product URLs queried: ${cohortUrls.length}; provider requests attempted ${result.attemptedRequestCount}, successful ${result.successfulRequestCount}, failed ${result.failedRequestCount}.`,
              `Retrieved at ${nowIso}; date range ${range.startDate}..${range.endDate}; source identity ${analyticsSourceIdentity[provider]}; query version ${ANALYTICS_QUERY_VERSIONS[provider]}; verified reporting timezone ${sourceTimezone}.`,
              ...(provider === "ga4" ? ["GA4 reporting timezone was validated against get_property_details.time_zone and run_report.metadata.time_zone."] : []),
              ...fetchWarnings,
            ];
            const stored = storeImportedEvidence(state, {
              sourceType: provider,
              sourceLabel,
              sourceIdentity: analyticsSourceIdentity[provider],
              timezone: sourceTimezone,
              dateRangeStart: range.startDate,
              dateRangeEnd: range.endDate,
              notes: notes.join(" "),
              rows,
              format: "json",
            });
            const record = stored.evidence;
            record.retrievalKey = key;
            record.dataFingerprint = dataFingerprint;
            record.retrievedAt = nowIso;
            record.providerRequestCount = result.attemptedRequestCount;
            evidenceId = record.id;
          }
        } else {
          fetchWarnings.push(`No ${provider === "gsc" ? "Google Search Console" : "Google Analytics 4"} rows were returned or matched the exact cohort; no evidence record was created. Missing rows are unknown, not zero.`);
        }
        result.evidenceId = evidenceId;
        result.reusedEvidence = reusedEvidence;
        result.warnings = Array.from(new Set(fetchWarnings));

        const expiresAt = cacheTtlMs > 0 ? new Date(Date.now() + cacheTtlMs).toISOString() : new Date(Date.now()).toISOString();
        const entry: AnalyticsCacheEntry = {
          key,
          provider,
          startDate: range.startDate,
          endDate: range.endDate,
          cohortFingerprint,
          evidenceId,
          fetchedAt: nowIso,
          expiresAt,
          rowCount: rows.length,
          requestCount: result.attemptedRequestCount,
          attemptedRequestCount: result.attemptedRequestCount,
          successfulRequestCount: result.successfulRequestCount,
          failedRequestCount: result.failedRequestCount,
          queryVersion: ANALYTICS_QUERY_VERSIONS[provider],
          timezone: sourceTimezone,
          warnings: result.warnings.slice(0, 20),
          metadata: result.metadata || {},
        };
        state.analyticsCache = [entry, ...state.analyticsCache.filter((e) => e.key !== key)].slice(0, 50);
        state.analyticsStatus[provider] = {
          ...(previous || { provider }),
          provider,
          lastAttemptAt: nowIso,
          lastSuccessfulRetrievalAt: nowIso,
          lastError: null,
          lastDateRangeStart: range.startDate,
          lastDateRangeEnd: range.endDate,
          lastRowCount: rows.length,
          lastWarnings: result.warnings.slice(0, 20),
          lastRequestCount: result.attemptedRequestCount,
          lastAttemptedRequestCount: result.attemptedRequestCount,
          lastSuccessfulRequestCount: result.successfulRequestCount,
          lastFailedRequestCount: result.failedRequestCount,
          lastVerifiedTimezone: sourceTimezone,
          lastSourceIdentity: analyticsSourceIdentity[provider],
          lastEvidenceId: evidenceId,
        };
        appendUsage(state, {
          agentId: "seo_intelligence", assignmentId: null, provider: provider === "gsc" ? "google_search_console" : "google_analytics",
          model: null, operation: "cohort_analytics_retrieval", requests: result.attemptedRequestCount,
          inputTokens: 0, outputTokens: 0, estimatedCostUsd: 0, actualCostUsd: 0,
          note: `Read-only ${provider.toUpperCase()} MCP retrieval for cohort ${range.startDate}..${range.endDate}; no paid AI call.`,
        });
        appendActivity(state, {
          agentId: "seo_intelligence", assignmentId: null, jobId: null, level: "info", event: `${provider}_analytics_refreshed`,
          message: `${provider.toUpperCase()} live analytics retrieved for ${range.startDate}..${range.endDate}: ${rows.length} normalized row(s), ${result.attemptedRequestCount} provider request(s) attempted (${result.successfulRequestCount} successful, ${result.failedRequestCount} failed).`,
          details: {
            provider, startDate: range.startDate, endDate: range.endDate, rowCount: rows.length,
            requestCount: result.attemptedRequestCount, attemptedRequestCount: result.attemptedRequestCount,
            successfulRequestCount: result.successfulRequestCount, failedRequestCount: result.failedRequestCount,
            warnings: result.warnings.length, evidenceId, reusedEvidence, timezone: sourceTimezone,
            metadata: result.metadata || {}, liveRetrievalAuthorized: true,
          },
        });
      }
      return state;
    });
  }

  const httpStatus = results.some((r) => r.code === "live_analytics_disabled") ? 409 : 200;
  return {
    ok: results.every((r) => r.status !== "error"),
    httpStatus,
    startDate: range.startDate,
    endDate: range.endDate,
    days: range.days,
    checkedAt,
    cohort: {
      productsRequested: selected.length,
      productUrls: cohortUrls.length,
      cohortFingerprint,
      sources: cohort.sources,
      warnings: cohort.warnings,
    },
    results,
    cachedCount: results.filter((r) => r.status === "cached").length,
    errorCount: results.filter((r) => r.status === "error").length,
    successCount: results.filter((r) => r.status === "success").length,
    liveRetrievalAuthorized: isLiveAnalyticsEnabled(),
    requestedBy: toStr(input.requestedBy) || null,
  };
}

function truncateText(value: unknown, max: number): string {
  const text = sanitizeProviderMessage(value);
  return text.length > max ? `${text.slice(0, max - 1)}...` : text;
}

export function listAssignments(opts: VisibilityOptions = {}) {
  let rows = readState().assignments.filter(a => isVisible(a, opts));
  if (opts.currentOnly) rows = rows.filter((a:any)=>!a.supersededByAssignmentId);
  return rows;
}
export function listJobs(opts: VisibilityOptions = {}) {
  return readState().jobs.filter(j => isVisible(j, opts));
}
export function listEvidence() {
  return readState().evidence.map((e: any) => {
    const { _rows, ...rest } = e || {};
    return { ...rest, isTestFixture: isTestFixtureEvidence(e), hasRows: Array.isArray(_rows) && _rows.length > 0 };
  });
}
export function listProposals(opts: VisibilityOptions = {}) {
  const state = readState();
  let rows = state.proposals.filter(p => isVisible(p, opts));
  if (opts.currentOnly !== false) {
    const currentIds = currentAssignmentIds(state, opts);
    rows = rows.filter((p:any)=>currentIds.has(p.assignmentId));
  }
  return rows;
}
export function listOpportunities(opts: VisibilityOptions = {}) {
  const state = readState();
  let rows = state.opportunities.filter(o => isVisible(o, opts));
  if (opts.currentOnly !== false) {
    const currentIds = currentAssignmentIds(state, opts);
    rows = rows.filter((o:any)=>currentIds.has(o.assignmentId));
  }
  return rows;
}
export function listActivity() { return readState().activity; }
export function listUsage() { return readState().usage; }
export function listConfigs() { return readState().configs; }

export function setConfig(agentId: any, patch: any) {
  return updateState((state) => {
    if(patch.aiGeneration!==undefined){
      const previous=generationConfig(state.configs.find(c=>c.agentId===agentId));
      if(patch.expectedGenerationRevision!==previous.revision)throw generationError("generation_config_conflict","Reload generation settings before saving.");
      patch={...patch,aiGeneration:validateGenerationConfig({...patch.aiGeneration,revision:previous.revision+1})};delete patch.expectedGenerationRevision;
    }
    upsertConfig(state, agentId, patch);
    appendActivity(state, { agentId: agentId === "seo_intelligence" ? "seo_intelligence" : "system", level: "info", event: "config_updated", message: `Updated config for ${agentId}.` });
    return state;
  });
}

export function importEvidence(content: string, filename: string, meta: Partial<ImportedEvidencePayload>) {
  const payload = parseImportedEvidence(content, filename, meta);
  let createdId = "";
  updateState((state) => { createdId=storeImportedEvidence(state, payload).evidence.id; return state; });
  const state = readState();
  const created = state.evidence.find(e=>e.id===createdId)!;
  return { evidence: created, payloadSummary: { sourceType: payload.sourceType, rows: payload.rows.length, dateRangeStart: payload.dateRangeStart, dateRangeEnd: payload.dateRangeEnd, isTestFixture: payload.isTestFixture || false }, warnings: [] as string[] };
}

export function reviewProposal(id: string, status: "approved" | "rejected" | "needs_review", reviewNotes?: string, expectedRevision?: number) {
  return updateState((state) => {
    const p = state.proposals.find((x) => x.id === id);
    if (!p) throw Object.assign(new Error("Proposal not found"), { status: 404 });
    const revision=p.reviewRevision || 0;
    if (growthStorageMode()==="postgres" && !Number.isInteger(expectedRevision)) throw Object.assign(new Error("A proposal review revision is required. Reload the proposal before reviewing."),{status:428,code:"review_revision_required"});
    if (expectedRevision !== undefined && expectedRevision !== revision) throw Object.assign(new Error("The proposal was reviewed by another request. Reload before saving."),{status:409,code:"review_conflict"});
    p.status = status;
    p.reviewRevision=revision+1;
    p.reviewNotes = reviewNotes ?? p.reviewNotes ?? null;
    p.updatedAt = new Date().toISOString();
    appendActivity(state, { agentId: "seo_intelligence", assignmentId: p.assignmentId, level: "info", event: "proposal_reviewed", message: `Proposal ${id} marked ${status}.`, details: { proposalId: id, status } });
    return state;
  });
}
