import { useEffect, useState } from "react";
import { fetchAIConfig, saveAIConfig, fetchAIGeneration } from "../../services/aiGrowthEngine.service";

export default function AIAgentConfiguration() {
  const [configs, setConfigs] = useState<any[]>([]);
  const [saving, setSaving] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const load = () => Promise.all([fetchAIConfig(),fetchAIGeneration()]).then(([configs,generation])=>setConfigs(configs.map((c:any)=>c.agentId==='seo_intelligence'?{...c,aiGeneration:generation.config}:c))).catch((e:any)=>setMsg(e.message));
  useEffect(() => { load(); }, []);
  const update = (agentId: string, patch: any) => setConfigs((prev) => prev.map((c) => c.agentId === agentId ? { ...c, ...patch } : c));
  const save = async (cfg: any) => {
    setSaving(cfg.agentId); setMsg(null);
    try { await saveAIConfig(cfg.agentId, {...cfg,...(cfg.aiGeneration?{expectedGenerationRevision:cfg.aiGeneration.revision}:{})}); setMsg(`Saved ${cfg.agentId}`); await load(); } catch (e: any) { setMsg(e.message); } finally { setSaving(null); }
  };
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">Only SEO Intelligence is functional in AI-GROWTH-ENGINE-01. Other agents remain planned/disabled. No production publishing, no paid AI calls, no external send actions.</div>
      {msg ? <div className="rounded-xl border border-gray-200 bg-white p-3 text-sm dark:border-gray-800 dark:bg-gray-900">{msg}</div> : null}
      {configs.map((cfg) => (
        <div key={cfg.agentId} className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between gap-3">
            <div><h2 className="text-base font-semibold text-gray-900 dark:text-white">{cfg.agentId}</h2><p className="text-xs text-gray-500">{cfg.agentId === 'seo_intelligence' ? 'Functional local agent' : 'Planned agent (disabled)'}</p></div>
            <button disabled={saving===cfg.agentId} onClick={() => save(cfg)} className="rounded-lg bg-brand-500 px-3 py-2 text-sm font-medium text-white disabled:opacity-60">{saving===cfg.agentId ? 'Saving...' : 'Save'}</button>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {cfg.agentId==='seo_intelligence' && cfg.aiGeneration && <fieldset className="md:col-span-2 xl:col-span-3 rounded border p-4 space-y-3"><legend>AI-assisted proposals (review only)</legend>
              <p className="text-xs text-gray-500">Uses this agent's Provider/Model below. Runtime and paid authorization are separate server gates. Defaults allow zero paid execution. No fallback, publication or indexing.</p>
              <div className="flex gap-4">{['enabled','scheduled'].map(k=><label key={k}><input type="checkbox" checked={cfg.aiGeneration[k]} onChange={e=>update(cfg.agentId,{aiGeneration:{...cfg.aiGeneration,[k]:e.target.checked}})}/>{k==='enabled'?' Enable AI-assisted generation':' Enable scheduled AI proposals'}</label>)}</div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[['requestsPerExecution','Requests per execution'],['requestsPerDay','Requests per day'],['inputTokens','Input token ceiling'],['outputTokens','Output token ceiling'],['dailyBudgetUsd','Daily upper budget (USD)'],['maxProposals','Proposals per scheduled batch'],['maxRetries','Maximum retries'],['retryMinutes','Retry delay minutes'],['timeoutMs','Timeout milliseconds']].map(([key,label])=><label key={key} className="text-sm">{label}<input type="number" min="0" step={key==='dailyBudgetUsd'?'0.001':'1'} value={cfg.aiGeneration[key]} onChange={e=>update(cfg.agentId,{aiGeneration:{...cfg.aiGeneration,[key]:Number(e.target.value)}})} className="block w-full rounded border bg-transparent p-2 dark:border-gray-700"/></label>)}</div>
            </fieldset>}
            <label className="text-sm"><span className="mb-1 block text-gray-600 dark:text-gray-300">Enabled</span><select value={String(cfg.enabled)} onChange={(e)=>update(cfg.agentId,{enabled:e.target.value==='true'})} disabled={cfg.agentId!=='seo_intelligence'} className="w-full rounded-lg border border-gray-300 bg-transparent p-2 dark:border-gray-700"><option value="true">true</option><option value="false">false</option></select></label>
            <label className="text-sm"><span className="mb-1 block text-gray-600 dark:text-gray-300">Provider</span><input value={cfg.provider||''} onChange={(e)=>update(cfg.agentId,{provider:e.target.value})} className="w-full rounded-lg border border-gray-300 bg-transparent p-2 dark:border-gray-700" /></label>
            <label className="text-sm"><span className="mb-1 block text-gray-600 dark:text-gray-300">Model</span><input value={cfg.model||''} onChange={(e)=>update(cfg.agentId,{model:e.target.value})} className="w-full rounded-lg border border-gray-300 bg-transparent p-2 dark:border-gray-700" /></label>
            <label className="text-sm"><span className="mb-1 block text-gray-600 dark:text-gray-300">Daily job limit</span><input type="number" value={cfg.dailyJobLimit} onChange={(e)=>update(cfg.agentId,{dailyJobLimit:Number(e.target.value)})} className="w-full rounded-lg border border-gray-300 bg-transparent p-2 dark:border-gray-700" /></label>
            <label className="text-sm"><span className="mb-1 block text-gray-600 dark:text-gray-300">Max requests/assignment</span><input type="number" value={cfg.maxRequestsPerAssignment} onChange={(e)=>update(cfg.agentId,{maxRequestsPerAssignment:Number(e.target.value)})} className="w-full rounded-lg border border-gray-300 bg-transparent p-2 dark:border-gray-700" /></label>
            <label className="text-sm"><span className="mb-1 block text-gray-600 dark:text-gray-300">Max tokens/assignment</span><input type="number" value={cfg.maxTokensPerAssignment} onChange={(e)=>update(cfg.agentId,{maxTokensPerAssignment:Number(e.target.value)})} className="w-full rounded-lg border border-gray-300 bg-transparent p-2 dark:border-gray-700" /></label>
            <label className="text-sm"><span className="mb-1 block text-gray-600 dark:text-gray-300">Max est. USD/assignment</span><input type="number" step="0.01" value={cfg.maxEstimatedCostUsdPerAssignment} onChange={(e)=>update(cfg.agentId,{maxEstimatedCostUsdPerAssignment:Number(e.target.value)})} className="w-full rounded-lg border border-gray-300 bg-transparent p-2 dark:border-gray-700" /></label>
            <label className="text-sm md:col-span-2"><span className="mb-1 block text-gray-600 dark:text-gray-300">Notes</span><input value={cfg.notes||''} onChange={(e)=>update(cfg.agentId,{notes:e.target.value})} className="w-full rounded-lg border border-gray-300 bg-transparent p-2 dark:border-gray-700" /></label>
          </div>
        </div>
      ))}
    </div>
  );
}
