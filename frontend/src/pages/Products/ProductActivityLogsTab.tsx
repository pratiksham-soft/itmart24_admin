import { useEffect, useRef, useState } from "react";
import { API_BASE_URL } from "../../config/api";
import { getAdminAuthHeaders } from "../../services/adminApi";
type ActivityEvent = { id: string; sessionId: string; type: string; source: string; severity: string; stage: string; status: string; message: string; recordedAt: string | null; clientAt: string | null; details: Record<string, unknown> };
type Page = { events: ActivityEvent[]; nextCursor: string | null; totalEvents: number; coverageMessage: string; sessionLimitReached: boolean;
  sessions: Array<{ id: string; createdAt: string | null; updatedAt: string | null; eventCount: number; lastStage: string | null; lastStatus: string | null }>;
  currentSubmission: { stage: string; status: string; lastError: string | null; selectedPlan: { planName?: string; planId?: string } | null; outstandingUploads: string[] } | null };
const time = (value: string | null) => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString() : "Not recorded";
const label = (value: string) => value.replace(/[_.]/g, " ");
export default function ProductActivityLogsTab({ productId }: { productId: string }) {
  const [page, setPage] = useState<Page | null>(null), [rows, setRows] = useState<ActivityEvent[]>([]);
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const [filter, setFilter] = useState("all"), [search, setSearch] = useState("");
  const generation = useRef(0), controller = useRef<AbortController | null>(null);
  async function load(before?: string) {
    const run = ++generation.current; controller.current?.abort(); controller.current = new AbortController();
    setBusy(true); setError("");
    try {
      const params = new URLSearchParams({ limit: "50", ...(before ? { before } : {}) });
      const response = await fetch(`${API_BASE_URL}/api/products/${encodeURIComponent(productId)}/activity-logs?${params}`, {
        headers: getAdminAuthHeaders(), signal: controller.current.signal, cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to load activity logs");
      if (run !== generation.current) return;
      setPage(result.data);
      setRows(previous => before ? [...new Map([...previous, ...result.data.events].map((e: ActivityEvent) => [e.id, e] as const)).values()] : result.data.events);
    } catch (e) { if (run === generation.current && !(e instanceof Error && e.name === "AbortError")) setError(e instanceof Error ? e.message : "Unable to load activity logs"); }
    finally { if (run === generation.current) setBusy(false); }
  }
  useEffect(() => { setPage(null); setRows([]); void load(); return () => { generation.current++; controller.current?.abort(); }; }, [productId]);
  const visible = rows.filter(e => (filter === "all" || filter === "errors" && e.severity === "error" || filter === "interruptions" && /left|closed|offline|interrupted/.test(e.type) || filter === "server" && e.source === "server" || filter === "browser" && e.source === "browser")
    && JSON.stringify(e).toLowerCase().includes(search.toLowerCase()));
  return <section aria-label="Product activity logs" className="space-y-4 text-sm text-gray-800 dark:text-gray-200">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-lg font-semibold">Product activity logs</h3><p className="text-gray-500">{page?.totalEvents ?? 0} recorded events · newest first · times shown in your local timezone</p></div>
      <button type="button" disabled={busy} onClick={() => void load()} className="rounded-xl border px-4 py-2 disabled:opacity-50">{busy ? "Loading…" : "Refresh"}</button></div>
    {page?.currentSubmission && <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
      <p className="font-medium">Current registration: {label(page.currentSubmission.status || "unknown")} · Last saved stage: {label(page.currentSubmission.stage || "unknown")}</p>
      {page.currentSubmission.selectedPlan && <p>Latest saved listing plan: {page.currentSubmission.selectedPlan.planName || page.currentSubmission.selectedPlan.planId}</p>}
      {page.currentSubmission.lastError && <p className="mt-1 text-red-600 dark:text-red-300">Last error: {page.currentSubmission.lastError}</p>}
      {Boolean(page.currentSubmission.outstandingUploads?.length) && <p>Outstanding uploads: {page.currentSubmission.outstandingUploads.join(", ")}</p>}
    </div>}
    {Boolean(page?.sessions?.length) && <details className="rounded-xl border border-gray-200 p-4 dark:border-gray-700"><summary className="cursor-pointer font-medium">Submission sessions ({page?.sessions.length})</summary><ul className="mt-3 space-y-3">{page?.sessions.map(session => <li key={session.id} className="text-xs"><p className="font-medium">{label(session.lastStage || "unknown step")} · {label(session.lastStatus || "unknown status")} · {session.eventCount} events</p><p className="mt-1 text-gray-500">Last received: {time(session.updatedAt)} · Session: {session.id}</p>{page.currentSubmission?.status !== "completed" && session.updatedAt && Date.now() - Date.parse(session.updatedAt) > 300000 && <p className="mt-1 text-amber-600">No recent activity received. The browser may have closed or lost connectivity at this step.</p>}</li>)}</ul></details>}
    <div className="flex flex-wrap gap-3"><input aria-label="Search activity logs" placeholder="Search the loaded events…" value={search} onChange={e => setSearch(e.target.value)} className="min-w-48 flex-1 rounded-xl border bg-transparent px-3 py-2 dark:border-gray-700" />
      <select aria-label="Filter activity logs" value={filter} onChange={e => setFilter(e.target.value)} className="rounded-xl border bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-900">
        <option value="all">All events</option><option value="errors">Errors</option><option value="interruptions">Interruptions</option><option value="server">Server results</option><option value="browser">Browser observations</option>
      </select></div>
    {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-700 dark:bg-red-900/20 dark:text-red-300">{error}</p>}
    {!busy && !error && !rows.length && <p className="rounded-xl border border-dashed p-6 text-gray-500">No activity history has been recorded for this product yet. Earlier activity cannot be reconstructed from these logs.</p>}
    {rows.length > 0 && !visible.length && <p className="text-gray-500">No loaded events match this filter. Load older events to search further.</p>}
    <ol className="space-y-3">{visible.map(e => <li key={e.id} className={`rounded-xl border p-4 ${e.severity === "error" ? "border-red-300 dark:border-red-800" : "border-gray-200 dark:border-gray-700"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="font-semibold capitalize">{label(e.type)}</h4><span className="rounded-full border px-2 py-0.5 text-xs">{e.source === "server" ? "Server" : "Browser"} · {e.status || e.severity}</span></div>
      <p className="mt-1 text-xs text-gray-500">Received: {time(e.recordedAt)}{e.stage ? ` · Stage: ${label(e.stage)}` : ""}</p>
      {e.message && <p className="mt-2 whitespace-pre-wrap break-words">{e.message}</p>}
      <details className="mt-2"><summary className="cursor-pointer text-gray-500">Event details</summary><p className="mt-2 text-xs text-gray-500">Browser time: {time(e.clientAt)} · Session: {e.sessionId}</p><pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-gray-50 p-3 text-xs dark:bg-gray-950">{JSON.stringify(e.details, null, 2)}</pre></details>
    </li>)}</ol>
    {page?.nextCursor && <button type="button" disabled={busy} onClick={() => void load(page.nextCursor!)} className="rounded-xl border px-4 py-2 disabled:opacity-50">{busy ? "Loading…" : "Load older events"}</button>}
    {page?.sessionLimitReached && <p className="text-amber-600">The session summary shows the latest 100 sessions. The event timeline includes all sessions.</p>}
    <p className="text-xs text-gray-500">{page?.coverageMessage || "Activity logging starts when the feature is enabled."} Closing a browser or losing connectivity can delay delivery until the vendor returns.</p>
  </section>;
}
