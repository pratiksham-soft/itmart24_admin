import { useEffect, useState } from "react";
import { Link } from "react-router";
import { fetchAIGrowthOverview, fetchSeoMonitoring, fetchAnalyticsStatus, fetchAIOpportunities } from "../../../services/aiGrowthEngine.service";
import type { AIGrowthOverview, SeoMonitoringStatus, AnalyticsStatus, SEOOpportunity } from "../../../types/aiGrowthEngine";
import { formatStatusLabel, formatTimestamp, getLastSuccessfulExecutionAt, getMonitoringDisplay, getOpportunityCounts } from "../growthUi";

const Card = ({ label, value, hint }: { label: string; value: string | number; hint?: string }) => (
  <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
    <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</p>
    <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">{value}</p>
    {hint ? <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{hint}</p> : null}
  </div>
);

export default function SeoDashboardPage() {
  const [overview, setOverview] = useState<AIGrowthOverview | null>(null);
  const [monitoring, setMonitoring] = useState<SeoMonitoringStatus | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [completeOpportunities, setCompleteOpportunities] = useState<SEOOpportunity[] | null>(null);
  const [opportunitiesError, setOpportunitiesError] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetchAIGrowthOverview().then((o) => { if (!cancelled) setOverview(o as AIGrowthOverview); }).catch((e: unknown) => { if (!cancelled) setError(e instanceof Error ? e.message : String(e)); });
    Promise.allSettled([fetchSeoMonitoring(), fetchAnalyticsStatus()]).then(([m, a]) => {
      if (cancelled) return;
      if (m.status === "fulfilled") setMonitoring(m.value as SeoMonitoringStatus);
      if (a.status === "fulfilled") setAnalytics(a.value as AnalyticsStatus);
      const errors: string[] = [];
      if (m.status === "rejected") errors.push(`monitoring:${m.reason instanceof Error ? m.reason.message : String(m.reason)}`);
      if (a.status === "rejected") errors.push(`analytics:${a.reason instanceof Error ? a.reason.message : String(a.reason)}`);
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
  if (!overview) return <div className="text-sm text-gray-500 dark:text-gray-400">Loading SEO dashboard...</div>;
  const lastSuccess = getLastSuccessfulExecutionAt(monitoring);
  const nextRun = monitoring?.config?.nextRunAt;
  const monitoringDisplay = getMonitoringDisplay(monitoring);
  const authoritativeOpportunityTotal = typeof overview.counts?.opportunities === "number" ? overview.counts.opportunities : undefined;
  const opportunitySource = completeOpportunities ?? (Array.isArray(overview.opportunities) ? (overview.opportunities as SEOOpportunity[]) : []);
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
      {statusError ? <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">Runtime status unavailable: {statusError}</div> : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card label="Monitoring status" value={monitoring ? monitoringDisplay.label : (statusError ? "Unknown" : "Loading...")} hint={monitoring ? monitoringDisplay.hint : "Monitoring status not loaded."} />
        <Card label="Last successful execution" value={formatTimestamp(lastSuccess)} hint="Most recent successful monitoring execution." />
        <Card label="Next scheduled execution" value={formatTimestamp(nextRun)} hint="Based on current monitoring schedule." />
        <Card label="Monitored products" value={overview.cohort?.count ?? 0} hint="Retained cohort currently in scope." />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card label="SEO opportunities" value={opportunityValue} hint={opportunityHint} />
        <Card label="Reviewable proposals" value={overview.counts?.proposals ?? 0} hint="Require human review." />
        <Card label="GSC status" value={formatStatusLabel(analytics?.providers?.gsc?.connectionStatus || "unknown")} hint={analytics?.providers?.gsc?.propertyIdentity || "Property not verified in this view."} />
        <Card label="GA4 status" value={formatStatusLabel(analytics?.providers?.ga4?.connectionStatus || "unknown")} hint={analytics?.providers?.ga4?.propertyIdentity || "Property not verified in this view."} />
      </div>
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">Recent SEO opportunities</h3>
          <Link to="/ai-growth-engine/seo/opportunities" className="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">View all</Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead><tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400"><th className="py-2 pr-4">Product</th><th className="py-2 pr-4">Priority</th><th className="py-2 pr-4">Type</th><th className="py-2">Recommendation</th></tr></thead>
            <tbody>
              {(overview.opportunities || []).slice(0, 6).map((o) => (
                <tr key={o.id} className="border-b border-gray-100 align-top dark:border-gray-800"><td className="py-2 pr-4 font-medium text-gray-900 dark:text-white">{o.productName}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{formatStatusLabel(o.priorityBand)} ({o.priorityScore})</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{formatStatusLabel(o.opportunityType)}</td><td className="py-2 text-gray-600 dark:text-gray-300">{o.recommendation}</td></tr>
              ))}
              {!((overview.opportunities || []).length) ? <tr><td colSpan={4} className="py-3 text-gray-500 dark:text-gray-400">No opportunities available yet.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </div>
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
        Review-only workflow: proposals and recommendations do not publish automatically. Paid AI generation is disabled unless explicitly authorized in settings.
      </div>
    </div>
  );
}
