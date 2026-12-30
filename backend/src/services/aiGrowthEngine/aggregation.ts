import type { DiscardedEvidence, EvidenceSourceType, MeasurementMetrics, MetricName, ReportingPeriod, SeoPageMetric, SourceMetricGroup } from "./types";
import { normalizeTimezone } from "./normalization";

const fields: MetricName[] = ["clicks", "impressions", "ctr", "position", "sessions", "engagedSessions"];
const counts: MetricName[] = ["clicks", "impressions", "sessions", "engagedSessions"];
const unique = <T>(rows: T[]) => Array.from(new Set(rows));
const emptyMetrics = (): MeasurementMetrics => ({ clicks: null, impressions: null, ctr: null, position: null, sessions: null, engagedSessions: null });
type Observation = SeoPageMetric & { order: number };
type Group = SourceMetricGroup & { rows: Observation[] };
export interface AggregatedMetric extends SeoPageMetric {
  evidenceIds: string[];
  sourceTypes: EvidenceSourceType[];
  reportingPeriods: ReportingPeriod[];
  metricProvenance: Partial<Record<MetricName, ReportingPeriod[]>>;
  availableEvidenceIds: string[];
  discardedEvidence: DiscardedEvidence[];
  sourceBreakdown: SourceMetricGroup[];
  primarySearchSourceType: EvidenceSourceType | null;
  hasSearchMetrics: boolean;
  hasAnalyticsMetrics: boolean;
}
const period = (r: Observation): ReportingPeriod => ({
  evidenceId: r.evidenceId, sourceType: r.sourceType, sourceIdentity: r.sourceIdentity || null,
  sourceLabel: r.evidenceLabel, dateRangeStart: r.dateRangeStart ?? null, dateRangeEnd: r.dateRangeEnd ?? null,
  timezone: normalizeTimezone(r.timezone), grain: r.grain || "page_window", dimensions: r.dimensions || {},
});
const periods = (rows: Observation[]) => Array.from(new Map(rows.map(r => { const p = period(r); return [JSON.stringify(p), p]; })).values());
const hasWindow = (r: Observation) => Boolean(r.dateRangeStart && r.dateRangeEnd);
const overlaps = (a: Observation, b: Observation) => hasWindow(a) && hasWindow(b) && a.dateRangeStart! <= b.dateRangeEnd! && b.dateRangeStart! <= a.dateRangeEnd!;
const newest = (a: Observation, b: Observation) => String(b.dateRangeEnd || "").localeCompare(String(a.dateRangeEnd || "")) || String(b.dateRangeStart || "").localeCompare(String(a.dateRangeStart || "")) || a.order - b.order;

function total(rows: Observation[], key: MetricName): number | null {
  // Completeness belongs to each metric, not to the existence of a matching URL.
  if (!rows.length || rows.some(r => r[key] === null || r[key] === undefined)) return null;
  return rows.reduce((sum, r) => sum + r[key]!, 0);
}
function average(rows: Observation[], key: "ctr" | "position"): number | null {
  if (!rows.length || rows.some(r => r[key] === null || r[key] === undefined || r.impressions === null)) return null;
  const weight = rows.reduce((sum, r) => sum + r.impressions!, 0);
  if (weight > 0) return rows.reduce((sum, r) => sum + r[key]! * r.impressions!, 0) / weight;
  return rows.every(r => r[key] === 0) ? 0 : null;
}
function aggregate(rows: Observation[]): MeasurementMetrics {
  const result = emptyMetrics();
  for (const key of counts) result[key] = total(rows, key);
  result.position = average(rows, "position");
  // Missing click coverage must not be hidden by a CTR supplied on only some days.
  result.ctr = result.clicks === null || result.impressions === null ? null : average(rows, "ctr");
  if (result.ctr === null && result.clicks !== null && result.impressions !== null && result.impressions > 0) result.ctr = result.clicks / result.impressions;
  return result;
}

export function commonReportingWindow(rows: ReportingPeriod[]): { dateRangeStart: string | null; dateRangeEnd: string | null } {
  const unknown = { dateRangeStart: null, dateRangeEnd: null };
  if (!rows.length || rows.some(p => !p.dateRangeStart || !p.dateRangeEnd)) return unknown;
  const bySeries = new Map<string, ReportingPeriod[]>();
  for (const p of rows) { const key = JSON.stringify([p.sourceType, p.sourceIdentity, p.timezone]); const list = bySeries.get(key) || []; list.push(p); bySeries.set(key, list); }
  const windows: string[] = [];
  for (const periods of bySeries.values()) {
    const ordered = [...periods].sort((a, b) => a.dateRangeStart!.localeCompare(b.dateRangeStart!));
    let end = ordered[0].dateRangeEnd!;
    for (const p of ordered.slice(1)) {
      const nextDay = new Date(`${end}T00:00:00Z`); nextDay.setUTCDate(nextDay.getUTCDate() + 1);
      if (p.dateRangeStart! > nextDay.toISOString().slice(0, 10)) return unknown;
      if (p.dateRangeEnd! > end) end = p.dateRangeEnd!;
    }
    windows.push(JSON.stringify([ordered[0].dateRangeStart, end, ordered[0].timezone]));
  }
  if (unique(windows).length !== 1) return unknown;
  const [dateRangeStart, dateRangeEnd] = JSON.parse(windows[0]);
  return { dateRangeStart, dateRangeEnd };
}

export function mergePageMetrics(input: SeoPageMetric[]): { metrics: Map<string, AggregatedMetric>; warnings: string[] } {
  const byUrl = new Map<string, Observation[]>();
  const warnings: string[] = [];
  input.forEach((r, order) => { const list = byUrl.get(r.url) || []; list.push({ ...r, order, timezone: normalizeTimezone(r.timezone) }); byUrl.set(r.url, list); });
  const metrics = new Map<string, AggregatedMetric>();
  for (const [url, all] of byUrl) {
    const discarded: DiscardedEvidence[] = [];
    const discard = (r: Observation, reason: string) => { discarded.push({ ...period(r), reason }); warnings.push(`${url}: ${reason}; evidence ${r.evidenceId || "retained"}, row ${r.rowIndex || "?"}.`); };
    const buckets = new Map<string, Observation[]>();
    for (const r of all) {
      // A provider, property/stream, timezone and dimension scope is a separate series.
      const key = JSON.stringify([r.sourceType, r.sourceIdentity || null, r.timezone || null, r.dimensions || {}]);
      const rows = buckets.get(key) || []; rows.push(r); buckets.set(key, rows);
    }
    const groups: Group[] = [];
    for (const bucket of buckets.values()) {
      const accepted: Observation[] = [];
      const seen = new Set<string>();
      for (const r of [...bucket].sort(newest)) {
        const signature = JSON.stringify([r.dateRangeStart || null, r.dateRangeEnd || null, r.grain, fields.map(f => r[f] ?? null)]);
        if (seen.has(signature)) { discard(r, "duplicate_observation"); continue; }
        seen.add(signature);
        if (accepted.some(a => overlaps(a, r))) { discard(r, "overlapping_window_discarded"); continue; }
        if (accepted.length && (!hasWindow(r) || accepted.some(a => !hasWindow(a)))) { discard(r, "unknown_window_not_proven_disjoint"); continue; }
        if (accepted.length && !r.timezone) { discard(r, "unknown_timezone_incompatible_windows"); continue; }
        if (accepted.length && !r.sourceIdentity && accepted.some(a => a.evidenceId !== r.evidenceId)) { discard(r, "unverified_source_identity_across_exports"); continue; }
        accepted.push(r);
      }
      if (!accepted.length) continue;
      const first = accepted[0];
      const values = aggregate(accepted);
      const numeric = accepted.filter(r => fields.some(f => values[f] !== null && r[f] != null));
      groups.push({ sourceType: first.sourceType, sourceIdentity: first.sourceIdentity || null, timezone: first.timezone || null, metrics: values, reportingPeriods: periods(numeric), evidenceIds: unique(numeric.map(r => r.evidenceId!).filter(Boolean)), rows: accepted });
    }
    // Never pick a search provider by traffic volume. The legacy scalar fields explicitly
    // expose Google when available, otherwise Bing/declared import; alternatives stay separate.
    const rank = (s: EvidenceSourceType) => s === "gsc" ? 0 : s === "bing" ? 1 : 2;
    groups.sort((a, b) => rank(a.sourceType) - rank(b.sourceType) || newest(a.rows[0], b.rows[0]));
    const search = groups.find(g => ["clicks", "impressions", "ctr", "position"].some(k => g.metrics[k as MetricName] !== null));
    const analytics = groups.filter(g => g.sourceType === "ga4" || g.sourceType === "internal_analytics" || g.sourceType === "manual_import" || g.sourceType === "test_fixture")
      .find(g => g.metrics.sessions !== null || g.metrics.engagedSessions !== null);
    const selected = unique([search, analytics].filter((g): g is Group => !!g));
    for (const g of groups) if (!selected.includes(g)) {
      const sameProvider = selected.find(s => s.sourceType === g.sourceType);
      const reason = sameProvider ? (sameProvider.timezone !== g.timezone ? "incompatible_timezone_series_not_combined" : "incompatible_source_series_not_combined") : "secondary_provider_not_primary_metrics";
      for (const r of g.rows) discard(r, reason);
    }
    const values = emptyMetrics();
    for (const key of ["clicks", "impressions", "ctr", "position"] as MetricName[]) values[key] = search?.metrics[key] ?? null;
    for (const key of ["sessions", "engagedSessions"] as MetricName[]) values[key] = analytics?.metrics[key] ?? null;
    const provenance: Partial<Record<MetricName, ReportingPeriod[]>> = {};
    for (const key of fields) {
      const g = key === "sessions" || key === "engagedSessions" ? analytics : search;
      if (g && values[key] !== null) provenance[key] = periods(g.rows.filter(r => r[key] != null || (key === "ctr" && r.clicks != null && r.impressions != null)));
    }
    const actualPeriods = Array.from(new Map(Object.values(provenance).flat().map(p => [JSON.stringify(p), p])).values());
    metrics.set(url, {
      url, sourceType: search?.sourceType || analytics?.sourceType || all[0].sourceType,
      ...values, ...commonReportingWindow(actualPeriods),
      evidenceIds: unique(actualPeriods.map(p => p.evidenceId!).filter(Boolean)),
      sourceTypes: unique(actualPeriods.map(p => p.sourceType)), reportingPeriods: actualPeriods,
      metricProvenance: provenance, availableEvidenceIds: unique(all.map(r => r.evidenceId!).filter(Boolean)),
      discardedEvidence: discarded, sourceBreakdown: groups.map(({ rows, ...g }) => g),
      primarySearchSourceType: search?.sourceType || null,
      hasSearchMetrics: !!search, hasAnalyticsMetrics: !!analytics,
    });
  }
  return { metrics, warnings };
}
