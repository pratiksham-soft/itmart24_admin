import { useEffect, useState } from "react";
import { fetchAIProposals, reviewAIProposal } from "../../services/aiGrowthEngine.service";
import AIProposalGeneration from "./AIProposalGeneration";
import { formatStatusLabel } from "./growthUi";

export default function AIProposalsReview() {
  const [rows, setRows] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const load = () => fetchAIProposals().then((d) => { setRows(d); if (selected) { const next = d.find((x: any) => x.id === selected.id); if (next) setSelected(next); } }).catch((e) => setError(e.message));
  useEffect(() => { void load(); }, []);
  const act = async (status: string) => {
    if (!selected) return;
    try { await reviewAIProposal(selected.id, { status, reviewNotes: note, expectedRevision: selected.reviewRevision || 0 }); setNote(""); setError(null); await load(); } catch (e: any) { setError(e.message); }
  };
  return (
    <div className="space-y-6">
      <AIProposalGeneration onGenerated={load} />
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">SEO Proposals</h2>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Reviewable proposals only. Approval marks review status; it does not publish to Shopify or other live systems.</p>
          {error ? <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">{error}</div> : null}
          <div className="mt-4 space-y-3">
            {rows.map((p) => (
              <button key={p.id} onClick={() => { setSelected(p); setNote(p.reviewNotes || ""); }} className={`w-full rounded-xl border p-3 text-left transition ${selected?.id === p.id ? "border-brand-500 bg-brand-50/40 dark:bg-brand-500/10" : "border-gray-200 hover:border-gray-300 dark:border-gray-800 dark:hover:border-gray-700"}`}>
                <div className="flex items-center justify-between gap-3"><p className="text-sm font-medium text-gray-900 dark:text-white">{p.productName}</p><span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-200">{formatStatusLabel(p.status)}</span></div>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{p.recommendation}</p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{p.isTestFixtureDerived ? "Test fixture" : p.generation?.kind === "ai_generated" ? "AI-generated proposal" : "Deterministic recommendation"} | {p.generation?.publicationStatus || "not published"} | {p.generation?.classification || "review only"}</p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Validator: {p.validator?.valid ? "valid" : "has issues"} | {p.updatedAt ? new Date(p.updatedAt).toLocaleString() : ""}</p>
              </button>
            ))}
            {!rows.length ? <div className="text-sm text-gray-500 dark:text-gray-400">No proposals yet. Run SEO Intelligence analysis.</div> : null}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">Proposal Detail</h2>
          {!selected ? <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">Select a proposal.</p> : (
            <div className="mt-4 space-y-4 text-sm">
              <div><p className="font-medium text-gray-900 dark:text-white">{selected.productName}</p><p className="text-xs text-gray-500 dark:text-gray-400">{selected.id}</p></div>
              <div><p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Rationale</p><p className="mt-1 text-gray-700 dark:text-gray-200">{selected.rationale}</p></div>
              <div><p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Proposed SEO changes</p><pre className="mt-1 overflow-auto rounded-lg bg-gray-50 p-3 text-xs text-gray-800 dark:bg-gray-950 dark:text-gray-100">{JSON.stringify(selected.after, null, 2)}</pre></div>
              <div><p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Existing content / baseline state</p><pre className="mt-1 overflow-auto rounded-lg bg-gray-50 p-3 text-xs text-gray-800 dark:bg-gray-950 dark:text-gray-100">{JSON.stringify(selected.before, null, 2)}</pre></div>
              <details className="rounded-lg border border-gray-200 p-3 dark:border-gray-800"><summary className="text-sm font-medium text-gray-800 dark:text-gray-100">Evidence, generation and validation binding</summary><pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap text-xs text-gray-800 dark:text-gray-100">{JSON.stringify({ evidenceIds: selected.evidenceRefs, periods: selected.reportingPeriods, generation: selected.generation }, null, 2)}</pre></details>
              <div><p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Unknowns / safety notes</p><ul className="mt-1 list-disc pl-5 text-gray-700 dark:text-gray-200">{(selected.unknowns || []).length ? (selected.unknowns || []).map((u: string, i: number) => <li key={i}>{u}</li>) : <li>No unknowns recorded.</li>}</ul></div>
              <div><p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Validator</p><pre className="mt-1 overflow-auto rounded-lg bg-gray-50 p-3 text-xs text-gray-800 dark:bg-gray-950 dark:text-gray-100">{JSON.stringify(selected.validator, null, 2)}</pre></div>
              <div>
                <label className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Review notes</label>
                <textarea value={note} onChange={(e) => setNote(e.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 bg-white p-2 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100" rows={3} />
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => act("approved")} className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white">Mark Approved (review only)</button>
                <button onClick={() => act("needs_review")} className="rounded-lg bg-amber-500 px-3 py-2 text-sm font-medium text-white">Request revision (review only)</button>
                <button onClick={() => act("rejected")} className="rounded-lg bg-rose-600 px-3 py-2 text-sm font-medium text-white">Reject</button>
              </div>
              <p className="text-xs text-amber-700 dark:text-amber-300">Approval does not publish to Shopify, does not send emails, and does not trigger indexing requests.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

