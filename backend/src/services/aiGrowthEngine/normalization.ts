import type {
  AgentAssignment,
  AgentJob,
  AiGrowthEngineState,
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

type MaybeNum = number | null;

export type EvidenceIssue = { code: string; message: string; rowIndex?: number; field?: string };

const isBlank = (v: unknown) => v === null || v === undefined || (typeof v === "string" && v.trim() === "");
const toStr = (v: unknown) => String(v ?? "").trim();
const lower = (v: unknown) => toStr(v).toLowerCase();

export const parseMetricNumber = (v: unknown, field: string): { value: MaybeNum; invalid?: string } => {
  if (isBlank(v)) return { value: null };
  if (typeof v === "number") {
    if (!Number.isFinite(v)) return { value: null, invalid: `${field} is not a finite number` };
    return { value: v };
  }
  const raw = String(v).trim();
  if (!raw) return { value: null };
  const cleaned = raw.replace(/[$,\s]/g, "").replace(/%$/, "");
  const n = Number(cleaned);
  if (!Number.isFinite(n)) return { value: null, invalid: `${field} has invalid numeric value '${raw}'` };
  return { value: n };
};

export const normalizeCtr = (v: unknown): { value: MaybeNum; invalid?: string } => {
  if (isBlank(v)) return { value: null };
  const raw = String(v).trim();
  const hadPercent = raw.endsWith("%");
  const parsed = parseMetricNumber(raw, "ctr");
  if (parsed.invalid) return parsed;
  if (parsed.value === null) return parsed;
  let n = parsed.value;
  if (hadPercent) n = n / 100;
  // Heuristic: CTR values > 1 are almost certainly percent units (e.g. 2 => 2%) unless explicitly 0-1.
  if (!hadPercent && n > 1 && n <= 100) n = n / 100;
  if (n < 0 || n > 1) return { value: null, invalid: `ctr out of range after normalization: ${raw}` };
  return { value: n };
};

export const normalizeRate = (v: unknown, field: string): { value: MaybeNum; invalid?: string } => {
  if (isBlank(v)) return { value: null };
  const raw = String(v).trim();
  const hadPercent = raw.endsWith("%");
  const parsed = parseMetricNumber(raw, field);
  if (parsed.invalid) return parsed;
  if (parsed.value === null) return parsed;
  let n = parsed.value;
  if (hadPercent) n = n / 100;
  if (!hadPercent && n > 1 && n <= 100 && (field.toLowerCase().includes("rate") || field.toLowerCase().includes("ctr"))) n = n / 100;
  if (n < 0 || n > 1) return { value: null, invalid: `${field} out of range after normalization: ${raw}` };
  return { value: n };
};

export const isIsoDate = (v: unknown) => {
  const s = toStr(v);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};

export const normalizeTimezone = (v: unknown): string | null => {
  const s = toStr(v);
  if (!s) return null;
  // Read historical explanatory labels without guessing an unspecified GA4 timezone.
  const candidate = s.replace(/\s*\(GSC(?:(?: property)? timezone)?\)$/, "");
  try { return new Intl.DateTimeFormat("en", { timeZone: candidate }).resolvedOptions().timeZone; }
  catch { return null; }
};

export const compareIso = (a?: string | null, b?: string | null) => {
  const aa = toStr(a); const bb = toStr(b);
  if (!aa || !bb) return 0;
  return aa.localeCompare(bb);
};

export const normalizeEvidenceSourceType = (v: unknown): EvidenceSourceType | null => {
  const s = lower(v);
  const allowed: EvidenceSourceType[] = ["gsc", "ga4", "bing", "technical_seo", "internal_analytics", "product_catalog", "manual_import", "test_fixture"];
  return (allowed as string[]).includes(s) ? (s as EvidenceSourceType) : null;
};

export const validateEvidenceMeta = (meta: { sourceType?: unknown; dateRangeStart?: unknown; dateRangeEnd?: unknown; timezone?: unknown; isTestFixture?: unknown }) => {
  const errors: string[] = [];
  const sourceType = normalizeEvidenceSourceType(meta.sourceType);
  if (!sourceType) errors.push("sourceType is required and must be one of: gsc, ga4, bing, technical_seo, internal_analytics, product_catalog, manual_import, test_fixture.");
  const start = toStr(meta.dateRangeStart) || null;
  const end = toStr(meta.dateRangeEnd) || null;
  if (start && !isIsoDate(start)) errors.push("dateRangeStart must be a valid ISO date.");
  if (end && !isIsoDate(end)) errors.push("dateRangeEnd must be a valid ISO date.");
  if (start && end && start > end) errors.push("dateRangeStart must be <= dateRangeEnd.");
  const tz = toStr(meta.timezone) || null;
  if (tz && !normalizeTimezone(tz)) errors.push("timezone must be a recognized IANA timezone.");
  return { sourceType: (sourceType || "manual_import") as EvidenceSourceType, dateRangeStart: start, dateRangeEnd: end, timezone: tz, errors };
};

export const isDuplicateBlockedState = (p: CohortProduct): boolean => {
  const note = lower(p.notes);
  const editorial = lower(p.editorialStatus);
  const pub = lower(p.publicationStatus);
  const hay = `${note} ${editorial} ${pub}`;
  if (/\bblocked[_\s-]*duplicate\b/.test(hay)) return true;
  if (/\bcanonical\s*\/\s*duplicate\b/.test(hay)) return true;
  // explicit "not a duplicate" / "do not duplicate" are NOT blocked states
  if (/\bnot a duplicate\b/.test(note) || /\bdo not duplicate\b/.test(note) || /\bshould not be treated as a duplicate\b/.test(note)) return false;
  // only treat as blocked when note clearly marks this row as duplicate/blocked duplicate identity
  if (/\bduplicate blocker\b/.test(note) || /\bduplicate\/blocked\b/.test(note) || /\bblocked duplicate\b/.test(note)) return true;
  return false;
};

export const isRecentlyImprovedOrPreserved = (p: CohortProduct): boolean => {
  const pub = lower(p.publicationStatus);
  const editorial = lower(p.editorialStatus);
  return pub.includes("published") || pub.includes("preserved") || pub.includes("verified") || editorial.includes("published") || editorial.includes("preserved");
};

export const isTestFixtureEvidence = (e: EvidenceRecord): boolean => {
  const st = lower(e.sourceType);
  const label = lower(e.sourceLabel);
  return e.isTestFixture === true || st === "test_fixture" || /\b(test fixture|fixture)\b/.test(label);
};

export const hasObservedSearchMetrics = (m: { clicks: MaybeNum; impressions: MaybeNum; ctr: MaybeNum; position: MaybeNum }) =>
  m.clicks !== null || m.impressions !== null || m.ctr !== null || m.position !== null;

export const hasObservedAnalyticsMetrics = (m: { sessions: MaybeNum; engagedSessions: MaybeNum }) =>
  m.sessions !== null || m.engagedSessions !== null;
