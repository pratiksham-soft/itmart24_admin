import { useEffect, useState } from "react";
import { fetchAIGrowthOverview, fetchAnalyticsStatus } from "../../../services/aiGrowthEngine.service";
import type { AIGrowthOverview, AnalyticsStatus } from "../../../types/aiGrowthEngine";
import { formatStatusLabel } from "../growthUi";

type IntegrationRow = { name: string; status: string; detail: string; note: string };

export default function IntegrationsPage() {
  const [overview, setOverview] = useState<AIGrowthOverview | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { Promise.all([fetchAIGrowthOverview(), fetchAnalyticsStatus().catch(() => null)]).then(([o, a]) => { setOverview(o as AIGrowthOverview); setAnalytics((a as AnalyticsStatus) || null); }).catch((e: unknown) => setError(e instanceof Error ? e.message : String(e))); }, []);
  if (error) return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">{error}</div>;
  if (!overview) return <div className="text-sm text-gray-500 dark:text-gray-400">Loading integrations...</div>;
  const rows: IntegrationRow[] = [
    { name: "Google Search Console", status: analytics?.providers?.gsc?.connectionStatus || "unknown", detail: analytics?.providers?.gsc?.propertyIdentity || "No verified property shown.", note: analytics?.providers?.gsc?.lastError || "Read-only retrieval when authorized and configured." },
    { name: "Google Analytics 4", status: analytics?.providers?.ga4?.connectionStatus || "unknown", detail: analytics?.providers?.ga4?.propertyIdentity || "No verified property shown.", note: analytics?.providers?.ga4?.lastError || "Read-only retrieval when authorized and configured." },
    { name: "Bing Webmaster", status: "not_implemented", detail: "No backend connector configured in this Admin.", note: "Manual/CSV evidence import only where supported." },
    { name: "Technical SEO", status: "evidence_import_supported", detail: "CSV/JSON evidence import available.", note: "No live crawler connector configured." },
    { name: "Internal analytics", status: overview.integrationStatus?.internalAnalytics || "unknown", detail: "Internal data source status as reported by backend.", note: "Shown as reported; not inferred." },
  ];
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">Integrations</h2>
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Actual connection/availability status only. Credentials, tokens, and secret values are never displayed.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead><tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400"><th className="py-2 pr-4">Integration</th><th className="py-2 pr-4">Status</th><th className="py-2 pr-4">Scope / identity</th><th className="py-2">Notes</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name} className="border-b border-gray-100 align-top dark:border-gray-800">
                  <td className="py-2 pr-4 font-medium text-gray-900 dark:text-white">{r.name}</td>
                  <td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{formatStatusLabel(r.status)}</td>
                  <td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{r.detail}</td>
                  <td className="py-2 text-gray-600 dark:text-gray-300">{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Reported integration summary</h3>
        <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          {Object.entries(overview.integrationStatus || {}).map(([k, v]) => (
            <div key={k} className="flex items-start justify-between gap-3 rounded-lg border border-gray-100 px-3 py-2 dark:border-gray-800">
              <span className="font-medium text-gray-700 dark:text-gray-200">{k}</span>
              <span className="text-right text-gray-600 dark:text-gray-300">{String(v)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
