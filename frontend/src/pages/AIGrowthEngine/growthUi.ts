import type { AIGrowthOverview, SeoMonitoringStatus, SEOOpportunity, AIAgent } from "../../types/aiGrowthEngine";

export const SEO_AGENT_ID = "seo_intelligence";

export const growthAgentMeta = {
  seo_intelligence: {
    id: "seo_intelligence",
    name: "SEO Intelligence Agent",
    purpose: "Monitors search performance, identifies SEO opportunities, and prepares reviewable evidence-backed proposals.",
    implemented: true,
  },
  product_intelligence: {
    id: "product_intelligence",
    name: "Product Intelligence Agent",
    purpose: "Analyzes product content quality and enrichment opportunities across the catalog.",
    implemented: false,
  },
  content_intelligence: {
    id: "content_intelligence",
    name: "Content Intelligence Agent",
    purpose: "Identifies content gaps and prepares content improvement recommendations.",
    implemented: false,
  },
  vendor_growth: {
    id: "vendor_growth_revenue",
    name: "Vendor Growth & Revenue Agent",
    purpose: "Surfaces vendor growth and revenue optimization opportunities.",
    implemented: false,
  },
  social_marketing: {
    id: "social_marketing",
    name: "Social Marketing Agent",
    purpose: "Plans and evaluates social marketing opportunities and campaign performance.",
    implemented: false,
  },
} as const;

export type GrowthAgentKey = keyof typeof growthAgentMeta;

export function formatAgentName(agentId: string, fallback?: string) {
  const meta = Object.values(growthAgentMeta).find((a) => a.id === agentId);
  if (meta) return meta.name;
  if (fallback) return fallback;
  return agentId.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
}

export function formatStatusLabel(value: unknown) {
  const raw = String(value ?? "").trim();
  if (!raw) return "Unknown";
  return raw.replace(/[_-]+/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
}

export type MonitoringDisplay = {
  label: string;
  hint: string;
  tone: "success" | "warning" | "neutral" | "danger";
};

export function getMonitoringDisplay(status?: SeoMonitoringStatus | null): MonitoringDisplay {
  if (!status || !status.config) {
    return { label: "Unknown", hint: "Monitoring status could not be loaded.", tone: "neutral" };
  }
  if (status.config.enabled === false) {
    return { label: "Disabled", hint: "Automatic SEO monitoring is disabled in configuration.", tone: "neutral" };
  }
  if (status.config.paused === true) {
    return { label: "Paused", hint: "Automatic SEO monitoring is enabled but paused.", tone: "warning" };
  }
  if (status.config.enabled === true) {
    return { label: "Enabled", hint: "Automatic SEO monitoring is enabled.", tone: "success" };
  }
  return { label: "Unknown", hint: "Monitoring status is unavailable.", tone: "neutral" };
}

export function getLastSuccessfulExecutionAt(status?: SeoMonitoringStatus | null): string | null {
  const v = status?.lastSuccess?.completed_at;
  return typeof v === "string" && v ? v : null;
}

export function getLastAttemptAt(status?: SeoMonitoringStatus | null): { at: string | null; status: string | null } {
  const at = status?.lastAttempt?.completed_at || status?.lastAttempt?.started_at || status?.lastAttempt?.attempted_at || null;
  const st = status?.lastAttempt?.status || null;
  return { at: typeof at === "string" && at ? at : null, status: typeof st === "string" ? st : null };
}

export function formatTimestamp(value: unknown): string {
  if (typeof value !== "string" || !value) return "Not available";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "Not available";
  return d.toLocaleString();
}

export type OpportunityCounts = {
  total: number;
  measurementGaps: number;
  evidenceQualified: number;
  other: number;
};

export type OpportunityClassification = "measurement_gap" | "evidence_qualified" | "other";

function hasMeasuredMetric(metrics: SEOOpportunity["metrics"] | undefined): boolean {
  if (!metrics) return false;
  const values = [metrics.clicks, metrics.impressions, metrics.ctr, metrics.position, metrics.sessions, metrics.engagedSessions];
  return values.some((value) => typeof value === "number" && Number.isFinite(value));
}

function hasQualifyingEvidence(o: SEOOpportunity): boolean {
  // Explicit provenance exclusions take precedence over legacy compatibility.
  if (o.isTestFixtureDerived === true || (o.provenanceStatus != null && o.provenanceStatus !== "genuine")) return false;
  if (o.qualification === "qualified") return true;
  const ev = o.evidence;
  if (ev?.searchMetricsPresent === true || ev?.ga4MetricsPresent === true || ev?.cohortEvidencePresent === true || ev?.technicalSignalsPresent === true) return true;
  const genuine = o.provenanceStatus === "genuine";
  const hasContributingEvidence = Array.isArray(o.contributingEvidenceIds) && o.contributingEvidenceIds.length > 0;
  return genuine && hasContributingEvidence && hasMeasuredMetric(o.metrics);
}

export function classifyOpportunity(o: SEOOpportunity | null | undefined): OpportunityClassification {
  if (!o) return "other";
  if (o.opportunityType === "measurement_gap") return "measurement_gap";
  return hasQualifyingEvidence(o) ? "evidence_qualified" : "other";
}

export function getOpportunityCounts(
  items: SEOOpportunity[] | null | undefined,
  authoritativeTotal?: number | null
): OpportunityCounts {
  const list = Array.isArray(items) ? items : [];
  let measurementGaps = 0;
  let evidenceQualified = 0;
  let other = 0;
  for (const item of list) {
    const k = classifyOpportunity(item);
    if (k === "measurement_gap") measurementGaps += 1;
    else if (k === "evidence_qualified") evidenceQualified += 1;
    else other += 1;
  }
  const sampleTotal = list.length;
  const total = typeof authoritativeTotal === "number" && Number.isFinite(authoritativeTotal) && authoritativeTotal > sampleTotal
    ? authoritativeTotal
    : sampleTotal;
  if (total > sampleTotal) {
    measurementGaps = total - evidenceQualified - other;
  }
  return { total, measurementGaps, evidenceQualified, other };
}

export function getOverviewAgents(data: AIGrowthOverview | null | undefined): AIAgent[] {
  if (!data) return [];
  if (Array.isArray(data.agents) && data.agents.length) return data.agents;
  if (data.agent && data.agent.id) {
    return [{ id: data.agent.id, name: data.agent.name, status: (data.agent.status as AIAgent["status"]) || "functional", description: "SEO Intelligence agent status." }];
  }
  return [];
}

export function getGenerationRuntimeStatus(status: { runtimeAuthorized?: boolean; config?: { enabled?: boolean } } | null | undefined) {
  if (!status) return { label: "Unknown", detail: "Generation status unavailable." };
  if (status.config?.enabled !== true) return { label: "Disabled", detail: "AI-assisted generation is disabled in configuration." };
  if (status.runtimeAuthorized !== true) return { label: "Not authorized", detail: "Configured but runtime authorization is not active." };
  return { label: "Enabled (authorized)", detail: "Configured and runtime-authorized." };
}

