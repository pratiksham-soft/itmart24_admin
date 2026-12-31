import { useEffect, useState } from "react";
import { Link } from "react-router";
import { fetchAIGrowthOverview, fetchSeoMonitoring, fetchAIGeneration, fetchAIOpportunities } from "../../services/aiGrowthEngine.service";
import type { AIGrowthOverview as OverviewData, SeoMonitoringStatus, AIAgent, SEOOpportunity } from "../../types/aiGrowthEngine";
import { formatAgentName, formatStatusLabel, formatTimestamp, getGenerationRuntimeStatus, getLastAttemptAt, getLastSuccessfulExecutionAt, getMonitoringDisplay, getOpportunityCounts, getOverviewAgents } from "./growthUi";

const Stat = ({ label, value, hint }: { label: string; value: string | number; hint?: string }) => (
  <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
    <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</p>
    <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">{value}</p>
    {hint ? <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{hint}</p> : null}
  </div>
);

const agentRoute = (id: string) => {
  switch (id) {
    case "seo_intelligence": return "/ai-growth-engine/seo/dashboard";
    case "product_intelligence": return "/ai-growth-engine/agents/product-intelligence";
    case "content_intelligence": return "/ai-growth-engine/agents/content-intelligence";
    case "vendor_growth_revenue": return "/ai-growth-engine/agents/vendor-growth-revenue";
    case "social_marketing": return "/ai-growth-engine/agents/social-marketing";
    default: return "/ai-growth-engine/overview";
  }
};

const statusTone = (status: string) => {
  if (status === "functional" || status === "active" || status === "connected" || status === "enabled") return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300";
  if (status === "planned" || status === "disabled" || status === "not_implemented") return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
  if (status === "error" || status === "failed") return "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300";
  return "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300";
};

export default function AIGrowthOverview() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [monitoring, setMonitoring] = useState<SeoMonitoringStatus | null>(null);
  const [generation, setGeneration] = useState<{ runtimeAuthorized?: boolean; config?: { enabled?: boolean } } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [completeOpportunities, setCompleteOpportunities] = useState<SEOOpportunity[] | null>(null);
  const [opportunitiesError, setOpportunitiesError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchAIGrowthOverview().then((d) => { if (!cancelled) setData(d as OverviewData); }).catch((e: unknown) => { if (!cancelled) setError(e instanceof Error ? e.message : String(e)); });
    Promise.allSettled([fetchSeoMonitoring(), fetchAIGeneration()]).then(([m, g]) => {
      if (cancelled) return;
      if (m.status === "fulfilled") setMonitoring(m.value as SeoMonitoringStatus);
      if (g.status === "fulfilled") setGeneration(g.value as { runtimeAuthorized?: boolean; config?: { enabled?: boolean } });
      const errors: string[] = [];
      if (m.status === "rejected") errors.push(`monitoring:${m.reason instanceof Error ? m.reason.message : String(m.reason)}`);
      if (g.status === "rejected") errors.push(`generation:${g.reason instanceof Error ? g.reason.message : String(g.reason)}`);
      setStatusError(errors.length ? errors.join("; ") : null);
    });
    fetchAIOpportunities().then((ops) => {
      if (!cancelled) setCompleteOpportunities(Array.isArray(ops) ? (ops as SEOOpportunity[]) : []);
    }).catch((e: unknown) => {
      if (!cancelled) setOpportunitiesError(e instanceof Error ? e.message : String(e));
    });
    return () => { cancelled = true; };
  }, []);

  if (error) return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">{error}</div>;
  if (!data) return <div className="text-sm text-gray-500 dark:text-gray-400">Loading AI Growth Engine overview...</div>;

  const agents = getOverviewAgents(data);
  const seoAgent = agents.find((a: AIAgent) => a.id === "seo_intelligence") || data.agent;
  const seoStatus = seoAgent?.status || "unknown";
  const monitoringDisplay = getMonitoringDisplay(monitoring);
  const lastSuccess = getLastSuccessfulExecutionAt(monitoring);
  const lastAttempt = getLastAttemptAt(monitoring);
  const generationDisplay = getGenerationRuntimeStatus(generation);
  const authoritativeOpportunityTotal = typeof data.counts?.opportunities === "number" ? data.counts.opportunities : undefined;
  const opportunitySource = completeOpportunities ?? (Array.isArray(data.opportunities) ? data.opportunities : []);
  const opportunityTotal = typeof authoritativeOpportunityTotal === "number" ? authoritativeOpportunityTotal : opportunitySource.length;
  const opportunitySampleTruncated = opportunitySource.length < opportunityTotal;
  const opportunityBreakdownUnavailable = opportunitySampleTruncated && (completeOpportunities !== null || opportunitiesError !== null);
  const oppCounts = opportunityBreakdownUnavailable ? null : getOpportunityCounts(opportunitySource, authoritativeOpportunityTotal);
  const opportunityValue = oppCounts ? `${oppCounts.evidenceQualified} actionable` : "—";
  const opportunityHint = oppCounts
    ? `${oppCounts.measurementGaps} measurement gap(s), ${oppCounts.other} other, ${oppCounts.total} total.${opportunitySampleTruncated ? ` Complete breakdown pending; category counts are estimated from the ${opportunitySource.length} returned record(s).` : ""}`
    : `${opportunityTotal} total. Category breakdown unavailable${opportunitiesError ? ` (${opportunitiesError})` : ""}; not derived from the limited recent sample.`;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="SEO Agent" value={formatStatusLabel(seoStatus)} hint="SEO Intelligence agent implementation status." />
        <Stat label="Monitored Products" value={data.cohort?.count ?? 0} hint="Current retained monitoring cohort." />
        <Stat label="SEO Opportunities" value={opportunityValue} hint={opportunityHint} />
        <Stat label="Reviewable Proposals" value={data.counts?.proposals ?? 0} hint="Review required before any future publication." />
      </div>
      {statusError ? <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">Runtime status unavailable: {statusError}</div> : null}

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">Agents</h2>
            <span className="text-xs text-gray-500 dark:text-gray-400">Actual implementation status</span>
          </div>
          <div className="mt-4 space-y-3">
            {agents.map((agent) => {
              const name = formatAgentName(agent.id, agent.name);
              const status = String(agent.status || "unknown");
              return (
                <Link key={agent.id} to={agentRoute(agent.id)} className="flex items-start justify-between gap-3 rounded-xl border border-gray-100 p-3 transition hover:border-gray-200 hover:bg-gray-50 dark:border-gray-800 dark:hover:border-gray-700 dark:hover:bg-white/[0.02]">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{name}</p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{agent.description || "No description available."}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statusTone(status)}`}>{formatStatusLabel(status)}</span>
                </Link>
              );
            })}
            {!agents.length ? <p className="text-sm text-gray-500 dark:text-gray-400">No agent status available.</p> : null}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">Operational status</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex gap-3 border-b border-gray-100 py-2 dark:border-gray-800"><span className="w-44 shrink-0 font-medium text-gray-700 dark:text-gray-200">Monitoring</span><span className="text-gray-600 dark:text-gray-300">{monitoring ? monitoringDisplay.label : (statusError ? "Unknown" : "Loading...")}{monitoringDisplay.hint ? <span className="block text-xs text-gray-500 dark:text-gray-400">{monitoringDisplay.hint}</span> : null}</span></div>
            <div className="flex gap-3 border-b border-gray-100 py-2 dark:border-gray-800"><span className="w-44 shrink-0 font-medium text-gray-700 dark:text-gray-200">Last successful execution</span><span className="text-gray-600 dark:text-gray-300">{formatTimestamp(lastSuccess)}</span></div>
            <div className="flex gap-3 border-b border-gray-100 py-2 dark:border-gray-800"><span className="w-44 shrink-0 font-medium text-gray-700 dark:text-gray-200">Last attempted execution</span><span className="text-gray-600 dark:text-gray-300">{formatTimestamp(lastAttempt.at)}{lastAttempt.status ? <span className="block text-xs text-gray-500 dark:text-gray-400">Status: {formatStatusLabel(lastAttempt.status)}</span> : null}</span></div>
            <div className="flex gap-3 border-b border-gray-100 py-2 dark:border-gray-800"><span className="w-44 shrink-0 font-medium text-gray-700 dark:text-gray-200">AI proposal generation</span><span className="text-gray-600 dark:text-gray-300">{generation ? generationDisplay.label : (statusError ? "Unknown" : "Loading...")}<span className="block text-xs text-gray-500 dark:text-gray-400">{generation ? generationDisplay.detail : "Runtime status unavailable."}</span></span></div>
            <div className="flex gap-3 border-b border-gray-100 py-2 dark:border-gray-800"><span className="w-44 shrink-0 font-medium text-gray-700 dark:text-gray-200">Publication</span><span className="text-gray-600 dark:text-gray-300">Unavailable (review-only workflow)</span></div>
            <div className="flex gap-3 py-2"><span className="w-44 shrink-0 font-medium text-gray-700 dark:text-gray-200">Usage records</span><span className="text-gray-600 dark:text-gray-300">{data.counts?.usageRecords ?? "Not available"}</span></div>
          </div>
          <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">Statuses shown here reflect available backend/runtime data. Unknown or unverified integrations are not shown as connected.</p>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">Integration status</h2>
          <Link to="/ai-growth-engine/settings/integrations" className="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">Open Integrations</Link>
        </div>
        <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          {Object.entries(data.integrationStatus || {}).map(([k, v]) => (
            <div key={k} className="flex items-start justify-between gap-3 rounded-lg border border-gray-100 px-3 py-2 dark:border-gray-800">
              <span className="font-medium text-gray-700 dark:text-gray-200">{k}</span>
              <span className="text-right text-gray-600 dark:text-gray-300">{String(v)}</span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-amber-700 dark:text-amber-300">MCP connector presence in a developer session is not treated as Admin backend runtime connection. Live provider retrieval is only shown as active when runtime-authorized and configured.</p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">Recent SEO opportunities</h2>
          <Link to="/ai-growth-engine/seo/opportunities" className="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">Open SEO Opportunities</Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead><tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800"><th className="py-2 pr-4">Product</th><th className="py-2 pr-4">Priority</th><th className="py-2 pr-4">Type</th><th className="py-2 pr-4">Recommendation</th></tr></thead>
            <tbody>
              {(data.opportunities || []).slice(0, 8).map((o) => (
                <tr key={o.id} className="border-b border-gray-100 align-top dark:border-gray-800"><td className="py-2 pr-4 font-medium text-gray-900 dark:text-white">{o.productName}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{formatStatusLabel(o.priorityBand)} ({o.priorityScore})</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{formatStatusLabel(o.opportunityType)}</td><td className="py-2 pr-4 text-gray-600 dark:text-gray-300">{o.recommendation}</td></tr>
              ))}
              {!((data.opportunities || []).length) ? <tr><td className="py-3 text-gray-500 dark:text-gray-400" colSpan={4}>No opportunities available yet. Run SEO analysis from Monitoring & Analytics when evidence is ready.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
