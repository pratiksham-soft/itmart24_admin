import { useEffect, useMemo, useState } from "react";
import { fetchAIEvidence, fetchAIOpportunities, fetchAIProposals, fetchAnalyticsStatus, fetchSeoOverview, importSeoEvidence, refreshSeoAnalytics, runSeoAnalysis } from "../../services/aiGrowthEngine.service";
import SeoMonitoringPanel from "./SeoMonitoringPanel";
import { formatStatusLabel } from "./growthUi";

const badge = (text: string, tone: string) => <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${tone}`}>{text}</span>;
const toneForBand = (b: string) => b === "high" ? "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300" : b === "medium" ? "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
const toneForAnalyticsStatus = (status: string) => status === "connected" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" : status === "error" ? "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300" : status === "configured_not_verified" ? "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300" : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
const dateDaysAgo = (days: number) => new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
const defaultAnalyticsRange = () => ({ start: dateDaysAgo(29), end: dateDaysAgo(2) });

type Section = "dashboard" | "monitoring" | "opportunities" | "all";

export default function AIGrowthSeoIntelligence({ section = "all" }: { section?: Section }) {
  const [overview, setOverview] = useState<any>(null);
  const [evidence, setEvidence] = useState<any[]>([]);
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [proposals, setProposals] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);
  const [refreshResult, setRefreshResult] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);
  const initialRange = useMemo(defaultAnalyticsRange, []);
  const [analyticsRange, setAnalyticsRange] = useState(initialRange);
  const [analyticsSources, setAnalyticsSources] = useState<string[]>(["gsc", "ga4"]);
  const [forceRefresh, setForceRefresh] = useState(false);
  const [running, setRunning] = useState(false);
  const [importing, setImporting] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState({ sourceType: "gsc", sourceLabel: "", dateRangeStart: "", dateRangeEnd: "", timezone: "", sourceIdentity: "", notes: "", isTestFixture: "false" });
  const [runTitle, setRunTitle] = useState("");
  const [maxProducts, setMaxProducts] = useState("33");
  const [includeRetained, setIncludeRetained] = useState(true);
  const [runResult, setRunResult] = useState<any>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [o, e, ops, p, a] = await Promise.all([fetchSeoOverview(), fetchAIEvidence(), fetchAIOpportunities(), fetchAIProposals(), fetchAnalyticsStatus()]);
      setOverview(o); setEvidence(e); setOpportunities(ops); setProposals(p); setAnalytics(a || null); setError(null);
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);

  const toggleAnalyticsSource = (source: string) => {
    setAnalyticsSources((current) => current.includes(source) ? current.filter((s) => s !== source) : [...current, source]);
  };

  const onRefreshAnalytics = async () => {
    if (!analyticsSources.length) { setAnalyticsError("Select at least one provider source (GSC and/or GA4)."); return; }
    setRefreshing(true); setAnalyticsError(null);
    try {
      const envelope = await refreshSeoAnalytics({ startDate: analyticsRange.start, endDate: analyticsRange.end, sources: analyticsSources, maxProducts: 33, forceRefresh });
      setRefreshResult(envelope.data || null);
      if (!envelope.success) setAnalyticsError(envelope.message || "Live analytics refresh did not complete.");
      await load();
    } catch (e: any) { setAnalyticsError(e.message || "Live analytics refresh failed."); } finally { setRefreshing(false); }
  };

  const providerConfigured = Boolean(analytics?.providers?.gsc?.configured || analytics?.providers?.ga4?.configured);
  const canRefreshAnalytics = Boolean(analytics?.liveRetrievalAuthorized) && providerConfigured && analyticsSources.length > 0 && !refreshing;
  const cohort = overview?.cohort;
  const retained = overview?.retainedEvidence;

  const onImport = async () => {
    if (!file) { setError("Select a CSV or JSON evidence file first."); return; }
    setImporting(true); setError(null);
    try { await importSeoEvidence(file, { ...meta, sourceLabel: meta.sourceLabel || file.name }); setFile(null); await load(); }
    catch (e: any) { setError(e.message); } finally { setImporting(false); }
  };

  const onRun = async () => {
    setRunning(true); setError(null);
    try { const result = await runSeoAnalysis({ assignmentTitle: runTitle || undefined, includeRetainedEvidence: includeRetained, maxProducts: Number(maxProducts) || undefined }); setRunResult(result); await load(); }
    catch (e: any) { setError(e.message); } finally { setRunning(false); }
  };

  const summary = useMemo(() => { const byType: Record<string, number> = {}; for (const o of opportunities) byType[o.opportunityType] = (byType[o.opportunityType] || 0) + 1; return byType; }, [opportunities]);
  const inputCls = "w-full rounded-lg border border-gray-300 bg-white p-2 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100";
  const labelCls = "mb-1 block text-gray-600 dark:text-gray-300";

  if (loading) return <div className="text-sm text-gray-500 dark:text-gray-400">Loading SEO Intelligence...</div>;

  const showDashboard = section === "all" || section === "dashboard";
  const showMonitoring = section === "all" || section === "monitoring";
  const showOpportunities = section === "all" || section === "opportunities";

  return (
    <div className="space-y-6">
      {error ? <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">{error}</div> : null}

      {showDashboard && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"><p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Cohort</p><p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">{cohort?.count ?? 0}</p><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Recently improved vendor products (retained evidence)</p></div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"><p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Imported evidence</p><p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">{evidence.length}</p><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">GSC/GA4/Bing/technical/manual imports (local store)</p></div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"><p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Opportunities</p><p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">{opportunities.length}</p><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Total opportunity records (includes measurement gaps)</p></div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"><p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Reviewable proposals</p><p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">{proposals.length}</p><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">No auto-publish / no live mutation</p></div>
        </div>
      )}

      {showMonitoring && (
        <>
          <SeoMonitoringPanel onCompleted={load} />
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-gray-900 dark:text-white">Live provider analytics (read-only)</h2>
                <p className="mt-1 max-w-4xl text-xs text-gray-500 dark:text-gray-400">{analytics?.disclosure || "Provider status unavailable."} Cohort cap: {analytics?.maxProducts ?? 33} products; max date range: {analytics?.maxDateRangeDays ?? 90} days; cache TTL: {analytics?.cacheTtlMinutes ?? 15} minutes. Live retrieval stays disabled until explicitly authorized by the owner; CSV/JSON import remains available.</p>
              </div>
              {analytics ? badge(analytics.liveRetrievalAuthorized ? "Live retrieval authorized" : "Live retrieval not authorized", analytics.liveRetrievalAuthorized ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300") : null}
            </div>

            <div className="mt-4 grid gap-4 xl:grid-cols-2">
              {(["gsc", "ga4"] as const).map((key) => {
                const p = analytics?.providers?.[key];
                if (!p) return <div key={key} className="rounded-xl border border-gray-200 p-4 text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">Provider status not loaded.</div>;
                return (
                  <div key={key} className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-medium text-gray-900 dark:text-white">{p.label}</div>
                      {badge(formatStatusLabel(p.connectionStatus), toneForAnalyticsStatus(p.connectionStatus))}
                    </div>
                    <dl className="mt-3 grid gap-1 text-xs text-gray-600 dark:text-gray-300">
                      <div><dt className="inline font-medium text-gray-700 dark:text-gray-200">Property/stream scope: </dt><dd className="inline break-all">{p.propertyIdentity || "Not available"}</dd></div>
                      <div><dt className="inline font-medium text-gray-700 dark:text-gray-200">Verified reporting timezone: </dt><dd className="inline">{p.timezone || "Not verified (no successful verified retrieval)"}</dd></div>
                      <div><dt className="inline font-medium text-gray-700 dark:text-gray-200">Scope: </dt><dd className="inline">{p.scope || "Not available"}</dd></div>
                      <div><dt className="inline font-medium text-gray-700 dark:text-gray-200">Last successful retrieval: </dt><dd className="inline">{p.lastSuccessfulRetrievalAt ? new Date(p.lastSuccessfulRetrievalAt).toLocaleString() : "never"}</dd></div>
                      <div><dt className="inline font-medium text-gray-700 dark:text-gray-200">Last attempt: </dt><dd className="inline">{p.lastAttemptAt ? new Date(p.lastAttemptAt).toLocaleString() : "never"}</dd></div>
                      <div><dt className="inline font-medium text-gray-700 dark:text-gray-200">Last date range: </dt><dd className="inline">{p.lastDateRangeStart ? `${p.lastDateRangeStart} to ${p.lastDateRangeEnd}` : "n/a"} | rows {p.lastRowCount ?? "n/a"} | requests attempted {p.lastAttemptedRequestCount ?? p.lastRequestCount ?? "n/a"} / successful {p.lastSuccessfulRequestCount ?? "n/a"} / failed {p.lastFailedRequestCount ?? "n/a"}</dd></div>
                      <div><dt className="inline font-medium text-gray-700 dark:text-gray-200">Configured: </dt><dd className="inline">{String(p.configured)} | active cache entries: {p.activeCacheEntries ?? 0}</dd></div>
                    </dl>
                    {p.lastError ? <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-2 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">{p.lastError}</div> : null}
                    {(p.lastWarnings || []).length ? <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-amber-700 dark:text-amber-300">{(p.lastWarnings || []).map((w: string, i: number) => <li key={i}>{w}</li>)}</ul> : null}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 grid gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-800 sm:grid-cols-2 xl:grid-cols-5">
              <label className="text-sm"><span className={labelCls}>Analytics start date</span><input type="date" value={analyticsRange.start} onChange={(e) => setAnalyticsRange({ ...analyticsRange, start: e.target.value })} className={inputCls} /></label>
              <label className="text-sm"><span className={labelCls}>Analytics end date</span><input type="date" value={analyticsRange.end} onChange={(e) => setAnalyticsRange({ ...analyticsRange, end: e.target.value })} className={inputCls} /></label>
              <div className="text-sm"><span className={labelCls}>Sources</span><div className="flex flex-wrap items-center gap-3 pt-1 text-gray-700 dark:text-gray-200"><label className="flex items-center gap-1.5"><input type="checkbox" checked={analyticsSources.includes("gsc")} onChange={() => toggleAnalyticsSource("gsc")} /> GSC</label><label className="flex items-center gap-1.5"><input type="checkbox" checked={analyticsSources.includes("ga4")} onChange={() => toggleAnalyticsSource("ga4")} /> GA4</label></div></div>
              <label className="flex items-center gap-2 pt-6 text-sm text-gray-700 dark:text-gray-200"><input type="checkbox" checked={forceRefresh} onChange={(e) => setForceRefresh(e.target.checked)} /> Force fresh retrieval (bypass cache)</label>
              <div className="flex flex-col justify-end">
                <button disabled={!canRefreshAnalytics} onClick={onRefreshAnalytics} className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50">{refreshing ? "Refreshing..." : "Refresh analytics"}</button>
                <span className="mt-1 text-xs text-gray-500 dark:text-gray-400">{!analytics?.liveRetrievalAuthorized ? "Disabled: owner authorization required for live provider calls." : !providerConfigured ? "Disabled: GSC/GA4 MCP command or credential reference is not configured." : "Bounded read-only retrieval; no paid AI call."}</span>
              </div>
            </div>

            {analyticsError ? <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">{analyticsError}</div> : null}
            {refreshResult?.results ? (
              <div className="mt-3 grid gap-3 xl:grid-cols-2">
                {refreshResult.results.map((r: any) => (
                  <div key={r.provider} className="rounded-lg border border-gray-200 p-3 text-xs dark:border-gray-800">
                    <div className="flex items-center justify-between gap-2"><span className="font-medium uppercase text-gray-900 dark:text-white">{r.provider}</span>{badge(r.status === "cached" ? "Cached result" : r.status === "success" ? "Live retrieval" : "Error", r.status === "error" ? "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300" : r.status === "cached" ? "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300")}</div>
                    <div className="mt-1 text-gray-600 dark:text-gray-300">Rows: {r.rows?.length ?? "n/a"} | requests attempted {r.attemptedRequestCount ?? r.requestCount ?? "n/a"} / successful {r.successfulRequestCount ?? "n/a"} / failed {r.failedRequestCount ?? "n/a"}{r.evidenceId ? ` | evidence: ${r.evidenceId}` : ""}{r.reusedEvidence ? " | reused existing evidence" : ""}</div>
                    {r.error ? <div className="mt-1 text-rose-700 dark:text-rose-300">{r.error}</div> : null}
                    {(r.warnings || []).length ? <ul className="mt-1 list-disc space-y-1 pl-5 text-amber-700 dark:text-amber-300">{(r.warnings || []).slice(0, 6).map((w: string, i: number) => <li key={i}>{w}</li>)}</ul> : null}
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">1) Import validated evidence (CSV/JSON)</h2>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Real retained evidence is used by default. You can also import GSC/GA4/Bing/technical CSV/JSON exports. Mark test fixtures explicitly; fixtures are never labeled as live results.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="text-sm"><span className={labelCls}>Source type</span>
                  <select value={meta.sourceType} onChange={(e) => setMeta({ ...meta, sourceType: e.target.value })} className={inputCls}>
                    <option value="gsc">GSC (CSV/JSON)</option><option value="ga4">GA4 (CSV/JSON)</option><option value="bing">Bing (CSV/JSON)</option><option value="technical_seo">Technical SEO (CSV/JSON)</option><option value="manual_import">Manual/import</option><option value="test_fixture">Test fixture (local only)</option>
                  </select>
                </label>
                <label className="text-sm"><span className={labelCls}>Source label</span><input value={meta.sourceLabel} onChange={(e) => setMeta({ ...meta, sourceLabel: e.target.value })} placeholder="e.g. GSC export 2026-12-01..28" className={inputCls} /></label>
                <label className="text-sm"><span className={labelCls}>Date range start</span><input type="date" value={meta.dateRangeStart} onChange={(e) => setMeta({ ...meta, dateRangeStart: e.target.value })} className={inputCls} /></label>
                <label className="text-sm"><span className={labelCls}>Date range end</span><input type="date" value={meta.dateRangeEnd} onChange={(e) => setMeta({ ...meta, dateRangeEnd: e.target.value })} className={inputCls} /></label>
                <label className="text-sm"><span className={labelCls}>Reporting timezone</span><input value={meta.timezone} onChange={(e) => setMeta({ ...meta, timezone: e.target.value })} placeholder="e.g. America/Los_Angeles" className={inputCls} /></label>
                <label className="text-sm"><span className={labelCls}>Property / stream identity</span><input value={meta.sourceIdentity} onChange={(e) => setMeta({ ...meta, sourceIdentity: e.target.value })} placeholder="Same verified identity across compatible exports" className={inputCls} /></label>
                <label className="text-sm sm:col-span-2"><span className={labelCls}>Notes</span><input value={meta.notes} onChange={(e) => setMeta({ ...meta, notes: e.target.value })} className={inputCls} /></label>
                <label className="text-sm"><span className={labelCls}>Fixture flag</span>
                  <select value={meta.isTestFixture} onChange={(e) => setMeta({ ...meta, isTestFixture: e.target.value })} className={inputCls}><option value="false">Real evidence</option><option value="true">Test fixture (local only)</option></select>
                </label>
                <label className="text-sm"><span className={labelCls}>Evidence file</span><input type="file" accept=".csv,.json,application/json,text/csv" onChange={(e) => setFile(e.target.files?.[0] || null)} className={`${inputCls} text-sm`} /></label>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <button disabled={importing} onClick={onImport} className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">{importing ? "Importing..." : "Import evidence"}</button>
                <span className="text-xs text-gray-500 dark:text-gray-400">Imported rows are validated/normalized before analysis.</span>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">2) Run SEO Intelligence analysis (end-to-end)</h2>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Loads retained cohort + retained/imported evidence, normalizes metrics, identifies/prioritizes opportunities, generates reviewable SEO proposals, records baseline measurement snapshots. No paid AI calls. No live publish.</p>
              <div className="mt-4 grid gap-3">
                <label className="text-sm"><span className={labelCls}>Assignment title</span><input value={runTitle} onChange={(e) => setRunTitle(e.target.value)} placeholder="SEO Intelligence analysis - retained cohort" className={inputCls} /></label>
                <label className="text-sm"><span className={labelCls}>Max products (safety cap)</span><input type="number" min={1} max={200} value={maxProducts} onChange={(e) => setMaxProducts(e.target.value)} className={inputCls} /></label>
                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200"><input type="checkbox" checked={includeRetained} onChange={(e) => setIncludeRetained(e.target.checked)} /> Include retained genuine SEO evidence (recommended)</label>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <button disabled={running} onClick={onRun} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">{running ? "Running..." : "Run analysis"}</button>
                <span className="text-xs text-gray-500 dark:text-gray-400">Deterministic local analysis. Records usage as no-AI-call.</span>
              </div>
              {runResult ? <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">Completed: {runResult.opportunities?.length ?? 0} opportunities, {runResult.proposals?.length ?? 0} proposals. Warnings: {(runResult.warnings || []).length}.</div> : null}
              <div className="mt-4 text-xs text-gray-500 dark:text-gray-400">
                <p className="font-medium text-gray-700 dark:text-gray-200">Retained evidence loaded</p>
                <ul className="mt-1 list-disc pl-5">
                  {(retained?.sources || []).map((s: string) => <li key={s}>{s}</li>)}
                  {!(retained?.sources || []).length ? <li>No retained evidence files found.</li> : null}
                </ul>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">Imported evidence records</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead><tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400"><th className="py-2 pr-4">Source</th><th className="py-2 pr-4">Type</th><th className="py-2 pr-4">Rows</th><th className="py-2 pr-4">Date range</th><th className="py-2 pr-4">Fixture</th><th className="py-2">Imported</th></tr></thead>
                <tbody>
                  {evidence.map((e: any) => (
                    <tr key={e.id} className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 pr-4 font-medium text-gray-900 dark:text-white">{e.sourceLabel}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{e.sourceType}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{e.rowCount}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{e.dateRangeStart || "?"} to {e.dateRangeEnd || "?"}</td><td className="py-2 pr-4">{e.isTestFixture ? badge("Test fixture", "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300") : badge("Real/imported", "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300")}</td><td className="py-2 text-gray-700 dark:text-gray-200">{e.importedAt ? new Date(e.importedAt).toLocaleString() : "-"}</td></tr>
                  ))}
                  {!evidence.length ? <tr><td colSpan={6} className="py-3 text-gray-500 dark:text-gray-400">No imported evidence yet. Retained baseline evidence is still available for analysis.</td></tr> : null}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {showOpportunities && (
        <>
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">Prioritized SEO opportunities</h2>
              <div className="text-xs text-gray-500 dark:text-gray-400">Types: {Object.entries(summary).map(([k, v]) => `${formatStatusLabel(k)} (${v})`).join(", ") || "none"}</div>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead><tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400"><th className="py-2 pr-4">Priority</th><th className="py-2 pr-4">Product</th><th className="py-2 pr-4">Type</th><th className="py-2 pr-4">Evidence metrics</th><th className="py-2">Recommendation / measurement</th></tr></thead>
                <tbody>
                  {opportunities.slice(0, 100).map((o: any) => (
                    <tr key={o.id} className="border-b border-gray-100 align-top dark:border-gray-800">
                      <td className="py-2 pr-4">{badge(`${formatStatusLabel(o.priorityBand)} ${o.priorityScore}`, toneForBand(o.priorityBand))}</td>
                      <td className="py-2 pr-4"><div className="font-medium text-gray-900 dark:text-white">{o.productName}</div><div className="max-w-[260px] truncate text-xs text-gray-500 dark:text-gray-400">{o.productUrl || "no URL"}</div></td>
                      <td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{formatStatusLabel(o.opportunityType)}</td>
                      <td className="py-2 pr-4 text-xs text-gray-600 dark:text-gray-300">Search source: {o.primarySearchSourceType || "unknown"}<br />clicks={String(o.metrics?.clicks ?? "unknown")} imp={String(o.metrics?.impressions ?? "unknown")} ctr={String(o.metrics?.ctr ?? "unknown")} pos={String(o.metrics?.position ?? "unknown")}</td>
                      <td className="py-2 text-gray-700 dark:text-gray-300"><div>{o.recommendation}</div><div className="mt-1 text-xs text-gray-500 dark:text-gray-400">Measurement: {o.measurementStatus || "unknown"}</div>{(o.unknowns || []).length ? <div className="mt-1 text-xs text-amber-700 dark:text-amber-300">Unknowns: {o.unknowns.slice(0, 2).join(" ")}</div> : null}</td>
                    </tr>
                  ))}
                  {!opportunities.length ? <tr><td colSpan={5} className="py-3 text-gray-500 dark:text-gray-400">No opportunities yet. Run analysis.</td></tr> : null}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">Cohort (monitored products)</h2>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Loaded from retained verified audit evidence. This cohort is the starting scope; the agent avoids recommending rewrites for recently published rows without new evidence.</p>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead><tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400"><th className="py-2 pr-4">Product</th><th className="py-2 pr-4">Handle/URL</th><th className="py-2 pr-4">Rank</th><th className="py-2 pr-4">Editorial</th><th className="py-2">Publication</th></tr></thead>
                <tbody>
                  {(cohort?.products || []).slice(0, 100).map((p: any) => (
                    <tr key={p.productKey} className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 pr-4 font-medium text-gray-900 dark:text-white">{p.productName}</td><td className="py-2 pr-4 text-xs text-gray-500 dark:text-gray-400">{p.handle || p.productUrl || "-"}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{p.priorityRank ?? "-"}</td><td className="py-2 pr-4 text-gray-700 dark:text-gray-200">{formatStatusLabel(p.editorialStatus || "-")}</td><td className="py-2 text-gray-700 dark:text-gray-200">{formatStatusLabel(p.publicationStatus || "-")}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

