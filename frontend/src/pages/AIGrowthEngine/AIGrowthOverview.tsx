import { useEffect, useState } from "react";
import { Link } from "react-router";
import { fetchAIGrowthOverview } from "../../services/aiGrowthEngine.service";

const Stat = ({ label, value, hint }: { label: string; value: string | number; hint?: string }) => (
  <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
    <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</p>
    <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">{value}</p>
    {hint ? <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{hint}</p> : null}
  </div>
);

export default function AIGrowthOverview() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { fetchAIGrowthOverview().then(setData).catch((e) => setError(e.message)); }, []);

  if (error) return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>;
  if (!data) return <div className="text-sm text-gray-500">Loading AI Growth Engine overview...</div>;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="SEO Agent" value={data.agent?.status === "functional" ? "Functional" : "Not functional"} hint="Only SEO Intelligence is functional in this assignment" />
        <Stat label="Cohort Products" value={data.cohort?.count ?? 0} hint="Recently improved vendor product cohort (retained evidence)" />
        <Stat label="Opportunities" value={data.counts?.opportunities ?? 0} hint="Prioritized actionable SEO opportunities" />
        <Stat label="Proposals" value={data.counts?.proposals ?? 0} hint="Reviewable SEO proposals (no auto-publish)" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">Agents</h2>
          <div className="mt-4 space-y-3">
            {(data.agents || []).map((agent: any) => (
              <div key={agent.id} className="flex items-start justify-between gap-3 rounded-xl border border-gray-100 p-3 dark:border-gray-800">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{agent.name}</p>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{agent.description}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${agent.status === "functional" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"}`}>{agent.status}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">Integration status (actual)</h2>
          <div className="mt-4 space-y-2 text-sm">
            {Object.entries(data.integrationStatus || {}).map(([k, v]) => (
              <div key={k} className="flex gap-3 border-b border-gray-100 py-2 last:border-0 dark:border-gray-800">
                <span className="w-40 shrink-0 font-medium text-gray-700 dark:text-gray-200">{k}</span>
                <span className="text-gray-500 dark:text-gray-400">{String(v)}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-amber-700 dark:text-amber-300">MCP connectors in developer sessions are not treated as Admin backend runtime connections. This slice supports retained evidence + validated CSV/JSON import and deterministic analysis.</p>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">Recent opportunities</h2>
          <Link to="/ai-growth-engine/seo-intelligence" className="text-sm font-medium text-brand-600 hover:text-brand-700">Open SEO Intelligence</Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead><tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800"><th className="py-2 pr-4">Product</th><th className="py-2 pr-4">Priority</th><th className="py-2 pr-4">Type</th><th className="py-2 pr-4">Recommendation</th></tr></thead>
            <tbody>
              {(data.opportunities || []).slice(0, 8).map((o: any) => (
                <tr key={o.id} className="border-b border-gray-100 align-top dark:border-gray-800"><td className="py-2 pr-4 font-medium text-gray-900 dark:text-white">{o.productName}</td><td className="py-2 pr-4">{o.priorityBand} ({o.priorityScore})</td><td className="py-2 pr-4">{o.opportunityType}</td><td className="py-2 pr-4 text-gray-600 dark:text-gray-300">{o.recommendation}</td></tr>
              ))}
              {!((data.opportunities || []).length) ? <tr><td className="py-3 text-gray-500" colSpan={4}>No analysis run yet. Open SEO Intelligence and run an assignment.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
