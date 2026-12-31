import { useEffect, useState, useRef } from "react";
import { fetchSeoMonitoring, saveSeoMonitoring, runSeoMonitoring } from "../../services/aiGrowthEngine.service";

export default function SeoMonitoringPanel({ onCompleted }: { onCompleted: () => void }) {
  const [status, setStatus] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const manualKey = useRef<string | null>(null);
  const load = async () => { try { const s = await fetchSeoMonitoring(); setStatus(s); setConfig(s.config); setError(""); } catch (e: any) { setError(e.message); } };
  useEffect(() => { void load(); }, []);
  const save = async () => { setBusy(true); setError(""); try { await saveSeoMonitoring({ ...config, expectedRevision: config.revision }); await load(); } catch (e: any) { setError(e.message); } finally { setBusy(false); } };
  const run = async () => {
    setBusy(true); setError("");
    try {
      manualKey.current ||= crypto.randomUUID();
      const r = await runSeoMonitoring(manualKey.current);
      if (r.skipped && r.skipped !== "already_executed") setError(String(r.skipped).replace(/_/g, " "));
      else if (r.ok === false || (r.run && r.run.status !== "succeeded")) setError("Retrieval failed or was incomplete. Previous actionable results remain; inspect execution history and bounded retry status.");
      else { manualKey.current = null; onCompleted(); }
      await load();
    } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };
  const field = (key: string, value: any) => setConfig((c: any) => ({ ...c, [key]: value }));
  const nested = (key: string, provider: string, value: number) => setConfig((c: any) => ({ ...c, [key]: { ...c[key], [provider]: value } }));
  const inputCls = "rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100";
  const latest = status?.history?.[0];
  const result = latest?.result;
  return (
    <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <div>
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">Automatic SEO monitoring</h2>
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Read-only analytics and reviewable recommendations. Live runtime: {status?.runtimeAuthorized ? "authorized" : "disabled"}; worker: {status?.workerEnabled ? "enabled" : "disabled"}. No publication or indexing.</p>
      </div>
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
      {config && (
        <>
          <div className="flex flex-wrap gap-4 text-sm text-gray-700 dark:text-gray-200">
            <label className="inline-flex items-center gap-2"><input type="checkbox" checked={!!config.enabled} onChange={(e) => field("enabled", e.target.checked)} /> Enable monitoring</label>
            <label className="inline-flex items-center gap-2"><input type="checkbox" checked={!!config.paused} onChange={(e) => field("paused", e.target.checked)} /> Pause</label>
            <label className="inline-flex items-center gap-2">Frequency <select value={config.frequency} onChange={(e) => field("frequency", e.target.value)} className={inputCls}><option value="daily">Daily</option><option value="weekly">Weekly</option></select></label>
            {config.frequency === "weekly" && <label className="inline-flex items-center gap-2">Weekday (Sunday 0) <input type="number" min="0" max="6" value={config.weekday} onChange={(e) => field("weekday", Number(e.target.value))} className={`${inputCls} w-20`} /></label>}
            <label className="inline-flex items-center gap-2">Time <input type="time" value={config.time} onChange={(e) => field("time", e.target.value)} className={inputCls} /></label>
            <label className="inline-flex items-center gap-2">Timezone <input value={config.timezone} onChange={(e) => field("timezone", e.target.value)} className={`${inputCls} min-w-[180px]`} /></label>
            <label className="inline-flex items-center gap-2">Window days <input type="number" min="1" max="90" value={config.windowDays} onChange={(e) => field("windowDays", Number(e.target.value))} className={`${inputCls} w-24`} /></label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">{["gsc", "ga4"].map((p) => (
            <fieldset key={p} className="space-y-2 rounded-xl border border-gray-200 p-3 text-sm dark:border-gray-800">
              <legend className="px-1 font-medium text-gray-800 dark:text-gray-100">{p.toUpperCase()}</legend>
              <label className="flex items-center gap-2 text-gray-700 dark:text-gray-200"><input type="checkbox" checked={config.providers?.includes(p)} onChange={(e) => field("providers", e.target.checked ? [...(config.providers || []), p] : (config.providers || []).filter((v: string) => v !== p))} /> Include provider</label>
              {([{ key: "delays", label: "Reporting delay (days)", min: 1, max: 30 }, { key: "perRunLimits", label: "Per occurrence tool attempts", min: 0, max: p === "gsc" ? 39 : 9 }, { key: "dailyLimits", label: "Daily tool attempts (UTC)", min: 0, max: p === "gsc" ? 130 : 30 }] as const).map(({ key, label, min, max }) => (
                <label key={key} className="block text-gray-700 dark:text-gray-200">{label} <input type="number" min={min} max={max} value={config[key]?.[p] ?? 0} onChange={(e) => nested(key, p, Number(e.target.value))} className={`${inputCls} mt-1 w-full`} /></label>
              ))}
            </fieldset>
          ))}</div>
          <div className="flex flex-wrap gap-3 text-sm text-gray-700 dark:text-gray-200"><label className="inline-flex items-center gap-2">Maximum attempts <input type="number" min="1" max="3" value={config.maxAttempts} onChange={(e) => field("maxAttempts", Number(e.target.value))} className={`${inputCls} w-20`} /></label><label className="inline-flex items-center gap-2">Retry delay minutes <input type="number" min="5" max="1440" value={config.retryMinutes} onChange={(e) => field("retryMinutes", Number(e.target.value))} className={`${inputCls} w-24`} /></label></div>
          <details className="text-sm text-gray-700 dark:text-gray-200"><summary className="font-medium">Minimum evidence and change thresholds</summary><div className="mt-2 flex flex-wrap gap-3">{Object.keys(config.thresholds || {}).map((k) => <label key={k} className="inline-flex items-center gap-2">{k} <input type="number" step="any" value={config.thresholds[k]} onChange={(e) => nested("thresholds", k, Number(e.target.value))} className={`${inputCls} w-28`} /></label>)}</div></details>
          <div className="flex flex-wrap gap-3"><button disabled={busy} onClick={save} className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">Save monitoring</button><button disabled={busy || !status?.runtimeAuthorized} onClick={run} className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700">Run Now</button><button disabled={busy} onClick={load} className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700">Refresh status</button></div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Next: {config.nextRunAt || "none"} | Last attempted: {status?.lastAttempt?.attempted_at || "never"} | Last successful: {status?.lastSuccess?.completed_at || "never"}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{status?.limitsDisclosure}</p>
        </>
      )}
      <details className="text-sm"><summary className="font-medium text-gray-800 dark:text-gray-100">Execution history ({status?.history?.length || 0} recent)</summary><div className="mt-2 overflow-auto"><table className="w-full min-w-[720px] text-left text-xs"><thead><tr className="border-b border-gray-200 text-gray-500 dark:border-gray-800 dark:text-gray-400"><th className="py-2 pr-3">Occurrence</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Attempts</th><th className="py-2 pr-3">Retry</th><th className="py-2 pr-3">Failure</th><th className="py-2">Requests attempted / successful / failed / uncertain</th></tr></thead><tbody>{status?.history?.map((r: any) => <tr key={r.occurrence_key} className="border-b border-gray-100 align-top text-gray-700 dark:border-gray-800 dark:text-gray-200"><td className="py-2 pr-3">{r.occurrence_key}</td><td className="py-2 pr-3">{r.status}</td><td className="py-2 pr-3">{r.attempts}</td><td className="py-2 pr-3">{r.retry_at || "-"}</td><td className="py-2 pr-3">{r.error_code || "-"}</td><td className="py-2">{r.requestAccounting?.attempted || 0} / {r.requestAccounting?.successful || 0} / {r.requestAccounting?.failed || 0} / {r.requestAccounting?.uncertain || 0}</td></tr>)}</tbody></table></div></details>
      <details className="text-sm"><summary className="font-medium text-gray-800 dark:text-gray-100">Latest measurements and performance changes</summary><p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Only non-overlapping compatible periods are compared. Trends do not establish causation; missing rows are unknown.</p>{result?.measurements?.map((m: any) => <p key={m.provider} className="mt-1 text-sm text-gray-700 dark:text-gray-200">{String(m.provider).toUpperCase()}: {m.startDate}-{m.endDate} ({m.timezone || "unverified"}), {m.status}; observed coverage {m.coverage}/{m.cohortSize}</p>)}<div className="mt-2 max-h-80 overflow-auto"><table className="w-full min-w-[720px] text-left text-xs"><thead><tr className="border-b border-gray-200 text-gray-500 dark:border-gray-800 dark:text-gray-400"><th className="py-2 pr-3">Source / Product</th><th className="py-2 pr-3">Metric (unit)</th><th className="py-2 pr-3">Previous</th><th className="py-2 pr-3">Current</th><th className="py-2">Change status</th></tr></thead><tbody>{result?.comparisons?.map((c: any, i: number) => <tr key={i} className="border-b border-gray-100 text-gray-700 dark:border-gray-800 dark:text-gray-200"><td className="py-2 pr-3">{c.provider} / {c.productName || "cohort"}</td><td className="py-2 pr-3">{c.metric} ({c.unit})</td><td className="py-2 pr-3">{c.previous ?? "unknown"}</td><td className="py-2 pr-3">{c.value ?? "unknown"}</td><td className="py-2">{c.status}</td></tr>)}</tbody></table></div></details>
      <details className="text-sm"><summary className="font-medium text-gray-800 dark:text-gray-100">Latest prioritized recommendations</summary><ul className="mt-2 space-y-2 text-sm text-gray-700 dark:text-gray-200">{result?.recommendations?.map((r: any) => <li key={r.productKey}>{r.productName} ({r.priority}): {r.recommendation}</li>)}</ul>{!result?.assignmentId && <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">No replacement analysis committed in this occurrence. Current actionable cards retain the last committed analysis.</p>}</details>
    </section>
  );
}
