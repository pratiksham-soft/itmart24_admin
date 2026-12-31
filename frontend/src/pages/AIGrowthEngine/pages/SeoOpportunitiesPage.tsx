import { useEffect, useState } from "react";
import { fetchAIOpportunities, fetchSeoOverview } from "../../../services/aiGrowthEngine.service";
import type { SEOOpportunity, AIGrowthOverview } from "../../../types/aiGrowthEngine";
import { classifyOpportunity, formatStatusLabel, getOpportunityCounts, type OpportunityClassification } from "../growthUi";

const badge = (text: string, tone: string) => <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${tone}`}>{text}</span>;
const toneForBand = (b: string) => b === "high" ? "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300" : b === "medium" ? "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";

type Row = SEOOpportunity & { productName?: string; productUrl?: string | null; priorityBand?: string; priorityScore?: number; recommendation?: string; measurementStatus?: string; metrics?: { clicks?: number | null; impressions?: number | null; ctr?: number | null; position?: number | null }; unknowns?: string[]; primarySearchSourceType?: string };

export default function SeoOpportunitiesPage() {
  const [overview, setOverview] = useState<AIGrowthOverview | null>(null);
  const [opportunities, setOpportunities] = useState<Row[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { Promise.all([fetchSeoOverview(), fetchAIOpportunities()]).then(([o, ops]) => { setOverview(o as AIGrowthOverview); setOpportunities((ops as Row[]) || []); }).catch((e: unknown) => setError(e instanceof Error ? e.message : String(e))).finally(() => setLoading(false)); }, []);
  if (loading) return <div className="text-sm text-gray-500 dark:text-gray-400">Loading SEO opportunities...</div>;
  if (error) return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">{error}</div>;
  const cohort = overview?.cohort;
  const counts = getOpportunityCounts(opportunities);
  const grouped: Record<OpportunityClassification, Row[]> = { evidence_qualified: [], measurement_gap: [], other: [] };
  for (const opportunity of opportunities) {
    grouped[classifyOpportunity(opportunity)].push(opportunity);
  }
  const groups: Array<{ key: OpportunityClassification; title: string; hint: string; rows: Row[] }> = [
    { key: "evidence_qualified", title: "Evidence-qualified SEO improvements", hint: "Records with qualifying evidence for actionable SEO improvement review.", rows: grouped.evidence_qualified },
    { key: "measurement_gap", title: "Measurement gaps (additional information needed)", hint: "Records that indicate missing/insufficient measurement evidence, not confirmed content improvements.", rows: grouped.measurement_gap },
    { key: "other", title: "Other opportunity records", hint: "Records not classified as measurement gaps and not evidence-qualified by available signals.", rows: grouped.other },
  ];
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">SEO opportunities (classified)</h3>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Actionable improvements are separated from measurement gaps. Unknown metrics remain unknown.</p>
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-300">
            <div>Total: {counts.total}</div>
            <div>Evidence-qualified: {counts.evidenceQualified}</div>
            <div>Measurement gaps: {counts.measurementGaps}</div>
            <div>Other: {counts.other}</div>
          </div>
        </div>

        {groups.map((g) => (
          <div key={g.key} className="mt-5">
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white">{g.title}</h4>
              <span className="text-xs text-gray-500 dark:text-gray-400">{g.rows.length}</span>
            </div>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{g.hint}</p>
            <div className="mt-3 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead><tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400"><th className="py-2 pr-4">Priority</th><th className="py-2 pr-4">Product</th><th className="py-2 pr-4">Type</th><th className="py-2 pr-4">Evidence metrics</th><th className="py-2">Recommendation / measurement</th></tr></thead>
                <tbody>
                  {g.rows.slice(0, 100).map((o) => (
                    <tr key={o.id} className="border-b border-gray-100 align-top dark:border-gray-800">
                      <td className="py-2 pr-4">{badge(`${formatStatusLabel(o.priorityBand || "unknown")} ${o.priorityScore ?? 0}`, toneForBand(o.priorityBand || ""))}</td>
                      <td className="py-2 pr-4"><div className="font-medium text-gray-900 dark:text-white">{o.productName || o.productId}</div><div className="max-w-[260px] truncate text-xs text-gray-500 dark:text-gray-400">{o.productUrl || "no URL"}</div></td>
                      <td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{formatStatusLabel(o.opportunityType)}</td>
                      <td className="py-2 pr-4 text-xs text-gray-600 dark:text-gray-300">Search source: {o.primarySearchSourceType || "unknown"}<br />clicks={String(o.metrics?.clicks ?? "unknown")} imp={String(o.metrics?.impressions ?? "unknown")} ctr={String(o.metrics?.ctr ?? "unknown")} pos={String(o.metrics?.position ?? "unknown")}</td>
                      <td className="py-2 text-gray-700 dark:text-gray-300"><div>{o.recommendation}</div><div className="mt-1 text-xs text-gray-500 dark:text-gray-400">Measurement: {o.measurementStatus || "unknown"}</div>{(o.unknowns || []).length ? <div className="mt-1 text-xs text-amber-700 dark:text-amber-300">Unknowns: {(o.unknowns || []).slice(0, 2).join(" ")}</div> : null}</td>
                    </tr>
                  ))}
                  {!g.rows.length ? <tr><td colSpan={5} className="py-3 text-gray-500 dark:text-gray-400">No records in this classification.</td></tr> : null}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Cohort (monitored products)</h3>
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Loaded from retained verified audit evidence. Recently published rows are not rewritten without new evidence.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead><tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400"><th className="py-2 pr-4">Product</th><th className="py-2 pr-4">Handle/URL</th><th className="py-2 pr-4">Rank</th><th className="py-2 pr-4">Editorial</th><th className="py-2">Publication</th></tr></thead>
            <tbody>
              {((cohort?.products as Array<Record<string, unknown>> | undefined) || []).slice(0, 100).map((p) => (
                <tr key={String(p.productKey)} className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 pr-4 font-medium text-gray-900 dark:text-white">{String(p.productName || "")}</td><td className="py-2 pr-4 text-xs text-gray-500 dark:text-gray-400">{String(p.handle || p.productUrl || "-")}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{String(p.priorityRank ?? "-")}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{formatStatusLabel(String(p.editorialStatus || "-"))}</td><td className="py-2 text-gray-700 dark:text-gray-200">{formatStatusLabel(String(p.publicationStatus || "-"))}</td></tr>
              ))}
              {!((cohort?.products as Array<unknown> | undefined) || []).length ? <tr><td colSpan={5} className="py-3 text-gray-500 dark:text-gray-400">No cohort products available.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
