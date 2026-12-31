import { useEffect, useState } from "react";
import { fetchAIUsage, fetchAIConfig } from "../../services/aiGrowthEngine.service";
import AIGenerationUsage from "./AIGenerationUsage";
import { formatAgentName, formatStatusLabel } from "./growthUi";

export default function AIUsageBudget() {
  const [usage, setUsage] = useState<any[]>([]);
  const [configs, setConfigs] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { Promise.all([fetchAIUsage(), fetchAIConfig()]).then(([u, c]) => { setUsage(u); setConfigs(c); }).catch((e) => setError(e.message)); }, []);
  const totalRequests = usage.reduce((s, r) => s + (Number(r.requests) || 0), 0);
  const totalTokens = usage.reduce((s, r) => s + (Number(r.inputTokens) || 0) + (Number(r.outputTokens) || 0), 0);
  const estCost = usage.reduce((s, r) => s + (Number(r.estimatedCostUsd) || 0), 0);
  const unknownTokens = usage.filter((r) => r.inputTokens === null || r.outputTokens === null).length;
  const unknownCost = usage.filter((r) => r.estimatedCostUsd === null).length;
  return (
    <div className="space-y-6">
      {error ? <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">{error}</div> : null}
      <AIGenerationUsage />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"><p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Recorded requests</p><p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">{totalRequests}</p><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">All recorded usage ledger requests.</p></div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"><p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Known recorded tokens</p><p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">{totalTokens}</p><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Unknown input/output usage in {unknownTokens} record(s).</p></div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"><p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Known estimated cost (USD)</p><p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">${estCost.toFixed(4)}</p><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Estimates unknown in {unknownCost} record(s). Estimates are separate from verified billing.</p></div>
      </div>
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">Configured limits (per agent)</h2>
        <div className="mt-4 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead><tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400"><th className="py-2 pr-4">Agent</th><th className="py-2 pr-4">Daily jobs</th><th className="py-2 pr-4">Req/assignment</th><th className="py-2 pr-4">Tokens/assignment</th><th className="py-2">Max est. USD/assignment</th></tr></thead><tbody>
          {configs.map((c: any) => (<tr key={c.agentId} className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 pr-4 text-gray-900 dark:text-white">{formatAgentName(c.agentId)}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{c.dailyJobLimit}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{c.maxRequestsPerAssignment}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{c.maxTokensPerAssignment}</td><td className="py-2 text-gray-700 dark:text-gray-200">{c.maxEstimatedCostUsdPerAssignment}</td></tr>))}
        </tbody></table></div>
      </div>
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">Usage ledger</h2>
        <div className="mt-4 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead><tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400"><th className="py-2 pr-4">Time</th><th className="py-2 pr-4">Agent</th><th className="py-2 pr-4">Operation</th><th className="py-2 pr-4">Requests</th><th className="py-2 pr-4">Tokens</th><th className="py-2">Note</th></tr></thead><tbody>
          {usage.map((u: any) => (<tr key={u.id} className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{new Date(u.at).toLocaleString()}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{formatAgentName(u.agentId)}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{formatStatusLabel(u.operation)}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{u.requests}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{u.inputTokens === null || u.outputTokens === null ? "unknown" : (u.inputTokens || 0) + (u.outputTokens || 0)}</td><td className="py-2 text-gray-600 dark:text-gray-300">{u.note}</td></tr>))}
          {!usage.length ? <tr><td colSpan={6} className="py-3 text-gray-500 dark:text-gray-400">No usage recorded yet.</td></tr> : null}
        </tbody></table></div>
      </div>
    </div>
  );
}
