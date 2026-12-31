import { useEffect, useState } from "react";
import { fetchAIGeneration } from "../../services/aiGrowthEngine.service";
import { formatStatusLabel } from "./growthUi";

export default function AIGenerationUsage() {
  const [status, setStatus] = useState<any>(null);
  const [error, setError] = useState("");
  const load = () => fetchAIGeneration().then(setStatus).catch((e: any) => setError(e.message));
  useEffect(() => { void load(); }, []);
  const value = (v: any) => (v === null || v === undefined ? "unknown" : String(v));
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">AI proposal reservations and usage</h2>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{status?.disclosure || "Usage and reservation details for AI-assisted proposal generation."}</p>
        </div>
        <button onClick={load} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700">Refresh AI usage</button>
      </div>
      {error && <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
      <div className="mt-4 overflow-auto">
        <table className="min-w-full text-left text-xs">
          <thead><tr className="border-b border-gray-200 text-gray-500 dark:border-gray-800 dark:text-gray-400"><th className="py-2 pr-3">Provider / model</th><th className="py-2 pr-3">Outcome / attempt</th><th className="py-2 pr-3">Reserved input / output</th><th className="py-2 pr-3">Returned input / output</th><th className="py-2 pr-3">Upper USD reserved</th><th className="py-2 pr-3">Estimated USD / billed USD</th><th className="py-2 pr-3">Response / request IDs</th><th className="py-2">Pricing provenance</th></tr></thead>
          <tbody>
            {(status?.requests || []).map((r: any) => <tr key={r.id} className="border-b border-gray-100 align-top text-gray-700 dark:border-gray-800 dark:text-gray-200"><td className="py-2 pr-3">{r.provider} / {r.model}</td><td className="py-2 pr-3">{formatStatusLabel(r.outcome)} / {r.attempt}</td><td className="py-2 pr-3">{r.reserved_input} / {r.reserved_output}</td><td className="py-2 pr-3">{value(r.input_tokens)} / {value(r.output_tokens)}</td><td className="py-2 pr-3">{r.reserved_usd}</td><td className="py-2 pr-3">{value(r.estimated_usd)} / {value(r.billed_usd)}</td><td className="py-2 pr-3">{value(r.response_id)} / {value(r.provider_request_id)}</td><td className="py-2">{r.pricing?.source} ({r.pricing?.verifiedAt})</td></tr>)}
            {!(status?.requests || []).length ? <tr><td colSpan={8} className="py-3 text-gray-500 dark:text-gray-400">No AI proposal execution records yet.</td></tr> : null}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">Unknown usage and billing remain unknown. Uncertain reservations remain consumed. These limits govern Growth Engine AI proposals only.</p>
    </section>
  );
}
