import { useEffect, useState, useRef } from "react";
import { fetchSeoMonitoring, saveSeoMonitoring, runSeoMonitoring } from "../../services/aiGrowthEngine.service";
export default function SeoMonitoringPanel({onCompleted}:{onCompleted:()=>void}) {
  const [status,setStatus]=useState<any>(null),[config,setConfig]=useState<any>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  const manualKey=useRef<string|null>(null);
  const load=async()=>{try{const s=await fetchSeoMonitoring();setStatus(s);setConfig(s.config);}catch(e:any){setError(e.message);}};
  useEffect(()=>{void load();},[]);
  const save=async()=>{setBusy(true);setError("");try{await saveSeoMonitoring({...config,expectedRevision:config.revision});await load();}catch(e:any){setError(e.message);}finally{setBusy(false);}};
  const run=async()=>{setBusy(true);setError("");try{manualKey.current ||= crypto.randomUUID();const r=await runSeoMonitoring(manualKey.current);if(r.skipped && r.skipped!=="already_executed")setError(r.skipped.replace(/_/g," "));else if(r.ok===false || (r.run && r.run.status!=="succeeded"))setError("Retrieval failed or was incomplete. Previous actionable results remain; inspect execution history and bounded retry status.");else{manualKey.current=null;onCompleted();}await load();}catch(e:any){setError(e.message);}finally{setBusy(false);}};
  const field=(key:string,value:any)=>setConfig((c:any)=>({...c,[key]:value}));
  const nested=(key:string,provider:string,value:number)=>setConfig((c:any)=>({...c,[key]:{...c[key],[provider]:value}}));
  const latest=status?.history?.[0],result=latest?.result;
  return <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 space-y-4">
    <h2 className="font-semibold text-gray-900 dark:text-white">Automatic SEO monitoring</h2>
    <p className="text-xs text-gray-500">Read-only analytics and reviewable recommendations. Live runtime: {status?.runtimeAuthorized?"authorized":"disabled"}; worker: {status?.workerEnabled?"enabled":"disabled"}. No publication or indexing.</p>
    {error&&<p role="alert" className="text-sm text-red-600">{error}</p>}
    {config&&<>
      <div className="flex flex-wrap gap-4 text-sm">
        <label><input type="checkbox" checked={config.enabled} onChange={e=>field("enabled",e.target.checked)}/> Enable monitoring</label>
        <label><input type="checkbox" checked={config.paused} onChange={e=>field("paused",e.target.checked)}/> Pause</label>
        <label>Frequency <select value={config.frequency} onChange={e=>field("frequency",e.target.value)}><option value="daily">Daily</option><option value="weekly">Weekly</option></select></label>
        {config.frequency==="weekly"&&<label>Weekday (Sunday 0) <input type="number" min="0" max="6" value={config.weekday} onChange={e=>field("weekday",Number(e.target.value))}/></label>}
        <label>Time <input type="time" value={config.time} onChange={e=>field("time",e.target.value)}/></label>
        <label>Timezone <input value={config.timezone} onChange={e=>field("timezone",e.target.value)}/></label>
        <label>Window days <input type="number" min="1" max="90" value={config.windowDays} onChange={e=>field("windowDays",Number(e.target.value))}/></label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">{["gsc","ga4"].map(p=><fieldset key={p} className="border rounded p-3 text-sm space-y-2"><legend>{p.toUpperCase()}</legend>
        <label><input type="checkbox" checked={config.providers.includes(p)} onChange={e=>field("providers",e.target.checked?[...config.providers,p]:config.providers.filter((v:string)=>v!==p))}/> Include provider</label>
        {([{key:"delays",label:"Reporting delay (days)",min:1,max:30},{key:"perRunLimits",label:"Per occurrence tool attempts",min:0,max:p==="gsc"?39:9},{key:"dailyLimits",label:"Daily tool attempts (UTC)",min:0,max:p==="gsc"?130:30}]).map(({key,label,min,max})=><label key={key} className="block">{label} <input type="number" min={min} max={max} value={config[key][p]} onChange={e=>nested(key,p,Number(e.target.value))}/></label>)}
      </fieldset>)}</div>
      <div className="flex flex-wrap gap-3 text-sm"><label>Maximum attempts <input type="number" min="1" max="3" value={config.maxAttempts} onChange={e=>field("maxAttempts",Number(e.target.value))}/></label><label>Retry delay minutes <input type="number" min="5" max="1440" value={config.retryMinutes} onChange={e=>field("retryMinutes",Number(e.target.value))}/></label></div>
      <details className="text-sm"><summary>Minimum evidence and change thresholds</summary>{Object.keys(config.thresholds).map(k=><label key={k} className="inline-block mr-3">{k} <input type="number" step="any" value={config.thresholds[k]} onChange={e=>nested("thresholds",k,Number(e.target.value))}/></label>)}</details>
      <div className="flex gap-3"><button disabled={busy} onClick={save} className="rounded bg-blue-600 px-4 py-2 text-white">Save monitoring</button><button disabled={busy||!status.runtimeAuthorized} onClick={run} className="rounded border px-4 py-2">Run Now</button><button disabled={busy} onClick={load}>Refresh status</button></div>
      <p className="text-xs text-gray-500">Next: {config.nextRunAt||"none"} · Last attempted: {status.lastAttempt?.attempted_at||"never"} · Last successful: {status.lastSuccess?.completed_at||"never"}</p>
      <p className="text-xs text-gray-500">{status.limitsDisclosure}</p>
    </>}
    <details><summary>Execution history ({status?.history?.length||0} recent)</summary><div className="overflow-auto"><table className="w-full text-xs"><thead><tr><th>Occurrence</th><th>Status</th><th>Attempts</th><th>Retry</th><th>Failure</th><th>Requests attempted / successful / failed / uncertain</th></tr></thead><tbody>{status?.history?.map((r:any)=><tr key={r.occurrence_key}><td>{r.occurrence_key}</td><td>{r.status}</td><td>{r.attempts}</td><td>{r.retry_at||"—"}</td><td>{r.error_code||"—"}</td><td>{r.requestAccounting?.attempted||0} / {r.requestAccounting?.successful||0} / {r.requestAccounting?.failed||0} / {r.requestAccounting?.uncertain||0}</td></tr>)}</tbody></table></div></details>
    <details><summary>Latest measurements and performance changes</summary><p className="text-xs text-gray-500">Only non-overlapping compatible periods are compared. Trends do not establish causation; missing rows are unknown.</p>{result?.measurements?.map((m:any)=><p key={m.provider} className="text-sm">{m.provider.toUpperCase()}: {m.startDate}–{m.endDate} ({m.timezone||"unverified"}), {m.status}; observed coverage {m.coverage}/{m.cohortSize}</p>)}<div className="max-h-80 overflow-auto"><table className="w-full text-xs"><thead><tr><th>Source / Product</th><th>Metric (unit)</th><th>Previous</th><th>Current</th><th>Change status</th></tr></thead><tbody>{result?.comparisons?.map((c:any,i:number)=><tr key={i}><td>{c.provider} / {c.productName||"cohort"}</td><td>{c.metric} ({c.unit})</td><td>{c.previous??"unknown"}</td><td>{c.value??"unknown"}</td><td>{c.status}</td></tr>)}</tbody></table></div></details>
    <details><summary>Latest prioritized recommendations</summary><ul className="text-sm space-y-2">{result?.recommendations?.map((r:any)=><li key={r.productKey}>{r.productName} ({r.priority}): {r.recommendation}</li>)}</ul>{!result?.assignmentId&&<p className="text-xs text-gray-500">No replacement analysis committed in this occurrence. Current actionable cards retain the last committed analysis.</p>}</details>
  </section>;
}
