import { useEffect, useState } from "react";
import { fetchAIConfig, saveAIConfig, fetchAIGeneration } from "../../services/aiGrowthEngine.service";
import { formatAgentName } from "./growthUi";

export default function AIAgentConfiguration({ section = "agent" }: { section?: "agent" | "provider" }) {
  const [configs, setConfigs] = useState<any[]>([]);
  const [saving, setSaving] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const load = () => Promise.all([fetchAIConfig(), fetchAIGeneration()]).then(([configs, generation]) => setConfigs(configs.map((c: any) => c.agentId === "seo_intelligence" ? { ...c, aiGeneration: generation.config } : c))).catch((e: any) => setMsg(e.message));
  useEffect(() => { void load(); }, []);
  const update = (agentId: string, patch: any) => setConfigs((prev) => prev.map((c) => c.agentId === agentId ? { ...c, ...patch } : c));
  const save = async (cfg: any) => {
    setSaving(cfg.agentId); setMsg(null);
    try { await saveAIConfig(cfg.agentId, { ...cfg, ...(cfg.aiGeneration ? { expectedGenerationRevision: cfg.aiGeneration.revision } : {}) }); setMsg(`Saved ${formatAgentName(cfg.agentId)}`); await load(); } catch (e: any) { setMsg(e.message); } finally { setSaving(null); }
  };
  const inputCls = "w-full rounded-lg border border-gray-300 bg-white p-2 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100";
  const labelCls = "mb-1 block text-gray-600 dark:text-gray-300";
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
        {section === "provider" ? "Provider and model settings are configuration only. Runtime authorization and paid-execution gates remain separate. No secrets or API keys are shown." : "SEO Intelligence is the only implemented production agent. Other agents remain planned and disabled. No production publishing and no paid AI calls are enabled by default."}
      </div>
      {msg ? <div className="rounded-xl border border-gray-200 bg-white p-3 text-sm text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">{msg}</div> : null}
      {configs.map((cfg) => (
        <div key={cfg.agentId} className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between gap-3">
            <div><h2 className="text-base font-semibold text-gray-900 dark:text-white">{formatAgentName(cfg.agentId)}</h2><p className="text-xs text-gray-500 dark:text-gray-400">{cfg.agentId === "seo_intelligence" ? "Implemented and production-deployed. AI proposal generation remains review-only." : "Planned agent (disabled)."}</p></div>
            <button disabled={saving === cfg.agentId} onClick={() => save(cfg)} className="rounded-lg bg-brand-500 px-3 py-2 text-sm font-medium text-white disabled:opacity-60">{saving === cfg.agentId ? "Saving..." : "Save"}</button>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {section === "agent" && cfg.agentId === "seo_intelligence" && cfg.aiGeneration && (
              <fieldset className="space-y-3 rounded-xl border border-gray-200 p-4 md:col-span-2 xl:col-span-3 dark:border-gray-800">
                <legend className="px-1 text-sm font-medium text-gray-800 dark:text-gray-100">AI-assisted proposals (review only)</legend>
                <p className="text-xs text-gray-500 dark:text-gray-400">Uses this agent's provider/model selection. Runtime and paid authorization are separate server-side gates. Defaults allow zero paid execution. No fallback, publication, or indexing.</p>
                <div className="flex flex-wrap gap-4 text-sm text-gray-700 dark:text-gray-200">{["enabled", "scheduled"].map((k) => <label key={k} className="inline-flex items-center gap-2"><input type="checkbox" checked={!!cfg.aiGeneration[k]} onChange={(e) => update(cfg.agentId, { aiGeneration: { ...cfg.aiGeneration, [k]: e.target.checked } })} />{k === "enabled" ? "Enable AI-assisted generation" : "Enable scheduled AI proposals"}</label>)}</div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[["requestsPerExecution", "Requests per execution"], ["requestsPerDay", "Requests per day"], ["inputTokens", "Input token ceiling"], ["outputTokens", "Output token ceiling"], ["dailyBudgetUsd", "Daily upper budget (USD)"], ["maxProposals", "Proposals per scheduled batch"], ["maxRetries", "Maximum retries"], ["retryMinutes", "Retry delay minutes"], ["timeoutMs", "Timeout milliseconds"]].map(([key, label]) => <label key={key} className="text-sm"><span className={labelCls}>{label}</span><input type="number" min="0" step={key === "dailyBudgetUsd" ? "0.001" : "1"} value={cfg.aiGeneration[key]} onChange={(e) => update(cfg.agentId, { aiGeneration: { ...cfg.aiGeneration, [key]: Number(e.target.value) } })} className={inputCls} /></label>)}</div>
              </fieldset>
            )}

            {section === "agent" && (
              <>
                <label className="text-sm"><span className={labelCls}>Enabled</span><select value={String(cfg.enabled)} onChange={(e) => update(cfg.agentId, { enabled: e.target.value === "true" })} disabled={cfg.agentId !== "seo_intelligence"} className={inputCls}><option value="true">true</option><option value="false">false</option></select></label>
                <label className="text-sm"><span className={labelCls}>Daily job limit</span><input type="number" value={cfg.dailyJobLimit} onChange={(e) => update(cfg.agentId, { dailyJobLimit: Number(e.target.value) })} className={inputCls} /></label>
                <label className="text-sm"><span className={labelCls}>Max requests/assignment</span><input type="number" value={cfg.maxRequestsPerAssignment} onChange={(e) => update(cfg.agentId, { maxRequestsPerAssignment: Number(e.target.value) })} className={inputCls} /></label>
                <label className="text-sm"><span className={labelCls}>Max tokens/assignment</span><input type="number" value={cfg.maxTokensPerAssignment} onChange={(e) => update(cfg.agentId, { maxTokensPerAssignment: Number(e.target.value) })} className={inputCls} /></label>
                <label className="text-sm"><span className={labelCls}>Max est. USD/assignment</span><input type="number" step="0.01" value={cfg.maxEstimatedCostUsdPerAssignment} onChange={(e) => update(cfg.agentId, { maxEstimatedCostUsdPerAssignment: Number(e.target.value) })} className={inputCls} /></label>
                <label className="text-sm md:col-span-2"><span className={labelCls}>Notes</span><input value={cfg.notes || ""} onChange={(e) => update(cfg.agentId, { notes: e.target.value })} className={inputCls} /></label>
              </>
            )}

            {section === "provider" && (
              <>
                <label className="text-sm"><span className={labelCls}>Provider</span><input value={cfg.provider || ""} onChange={(e) => update(cfg.agentId, { provider: e.target.value })} className={inputCls} /></label>
                <label className="text-sm"><span className={labelCls}>Model</span><input value={cfg.model || ""} onChange={(e) => update(cfg.agentId, { model: e.target.value })} className={inputCls} /></label>
                <div className="text-sm md:col-span-2 xl:col-span-1 rounded-lg border border-gray-200 bg-gray-50 p-3 text-gray-600 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-300">
                  <p className="font-medium text-gray-800 dark:text-gray-100">Runtime authorization</p>
                  <p className="mt-1 text-xs">Provider/model selection is stored separately from runtime authorization. Paid execution remains disabled unless server-side authorization is explicitly enabled.</p>
                </div>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
