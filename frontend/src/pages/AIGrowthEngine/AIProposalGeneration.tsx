import { useEffect, useRef, useState } from "react";
import { fetchAIGeneration, generateAIProposal } from "../../services/aiGrowthEngine.service";

export default function AIProposalGeneration({ onGenerated }: { onGenerated: () => void }) {
  const [status, setStatus] = useState<any>(null);
  const [opportunityId, setOpportunityId] = useState("");
  const [kind, setKind] = useState("product");
  const [sourceId, setSourceId] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const key = useRef<string | null>(null);
  const load = async () => { try { const s = await fetchAIGeneration(); setStatus(s); setOpportunityId((v) => v || s.opportunities?.find((o: any) => !o.blocked)?.id || ""); } catch (e: any) { setError(e.message); } };
  useEffect(() => { void load(); }, []);
  const run = async () => {
    setBusy(true); setError("");
    try {
      key.current ||= crypto.randomUUID();
      await generateAIProposal({ opportunityId, idempotencyKey: key.current, target: kind === "product" ? { kind } : { kind, sourceId } });
      key.current = null; onGenerated(); await load();
    } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };
  const inputCls = "rounded-lg border border-gray-300 bg-white p-2 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100";
  return (
    <section className="space-y-3 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <h2 className="text-base font-semibold text-gray-900 dark:text-white">AI-assisted improvement proposal</h2>
      <p className="text-xs text-gray-500 dark:text-gray-400">{status?.disclosure} Runtime: {status?.runtimeAuthorized ? "authorized" : "disabled"}. Configure provider/model and limits in Agent Configuration. Reviewed editorial facts are required. Unknown Shopify values remain unknown.</p>
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
      <label className="block text-sm text-gray-700 dark:text-gray-200">Evidence-backed opportunity
        <select value={opportunityId} onChange={(e) => { setOpportunityId(e.target.value); key.current = null; }} className={`ml-2 mt-1 max-w-full ${inputCls}`}>
          <option value="">Select an opportunity</option>
          {status?.opportunities?.map((o: any) => <option key={o.id} value={o.id} disabled={!!o.blocked}>{o.productName}{o.blocked ? ` - blocked: ${o.blocked}` : ""}</option>)}
        </select>
      </label>
      <label className="block text-sm text-gray-700 dark:text-gray-200">Target
        <select value={kind} onChange={(e) => { setKind(e.target.value); key.current = null; }} className={`ml-2 ${inputCls}`}>
          <option value="product">Product SEO</option><option value="category">Category advisory</option><option value="blog">Blog advisory</option><option value="comparison">Comparison advisory</option>
        </select>
      </label>
      {kind !== "product" && <label className="block text-sm text-gray-700 dark:text-gray-200">Reviewed internal source ID<input value={sourceId} onChange={(e) => { setSourceId(e.target.value); key.current = null; }} className={`ml-2 ${inputCls}`} /><span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">Must resolve to the existing reviewed ITMart24 page URL in editorial evidence. Advisory only; no publisher.</span></label>}
      <button disabled={busy || !status?.runtimeAuthorized || !status?.config?.enabled || !opportunityId} onClick={run} className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{busy ? "Generating..." : "Generate Proposal"}</button>
      <details className="text-xs text-gray-700 dark:text-gray-200"><summary className="font-medium">Provider/model contracts and execution history</summary><pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded-lg bg-gray-50 p-3 text-gray-800 dark:bg-gray-950 dark:text-gray-100">{JSON.stringify({ profiles: status?.profiles, executions: status?.runs }, null, 2)}</pre></details>
    </section>
  );
}
