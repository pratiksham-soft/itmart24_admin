import { useEffect, useRef, useState } from "react";
import { prosConsApi, type EditorialRecord, type Evidence, type HistoryPage, type Job, type ProsConsDraft, type ProsConsPoint, type Proposal } from "../../services/productProsConsApi";

type Props = { productId: string; productName: string; editing: boolean; setEditing: (value: boolean) => void; hasUnsavedGeneralEdits: () => boolean; onDirtyChange: (dirty: boolean) => void };
const inputClass = "w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white";
const buttonClass = "rounded-xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-100 dark:hover:bg-gray-800";
const cardClass = "space-y-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900";
const newDraft = (): ProsConsDraft => ({ revision: 0, pros: [], cons: [], evidence: {}, unresolvedQuestions: [], internalNotes: "", updatedAt: new Date().toISOString() });
const preview = (draft: ProsConsDraft | null) => {
  const pros = draft?.pros.filter(p => p.evidenceStatus !== "excluded" && p.text.trim()) || [];
  const cons = draft?.cons.filter(p => p.evidenceStatus !== "excluded" && p.text.trim()) || [];
  return [pros.length ? `Pros\n${pros.map(p => `• ${p.text}`).join("\n")}` : "", cons.length ? `Cons\n${cons.map(p => `• ${p.text}`).join("\n")}` : ""].filter(Boolean).join("\n\n");
};
function PublishedContent({ value, type }: { value: string; type: string }) {
  if (type !== "rich_text_field") return <div className="whitespace-pre-wrap break-words text-sm">{value || "No assessment is currently saved in Shopify."}</div>;
  // Render only the supported text/list subset as escaped React text. Preserve raw legacy JSON below if needed.
  try {
    const root = JSON.parse(value) as { children: Array<{ type: string; children?: Array<{ type: string; value?: string; children?: Array<{ value?: string }> }> }> };
    return <div className="space-y-3 text-sm">{root.children.map((node, i) => node.type === "list" ? <ul key={i} className="list-disc space-y-1 pl-5">{node.children?.map((item, j) => <li key={j}>{item.children?.map(t => t.value || "").join("")}</li>)}</ul> : <p key={i}>{node.children?.map(t => t.value || t.children?.map(c => c.value).join("") || "").join("")}</p>)}</div>;
  } catch { return <pre className="whitespace-pre-wrap break-words text-sm">{value}</pre>; }
}

export default function ProsConsTab({ productId, productName, editing, setEditing, hasUnsavedGeneralEdits, onDirtyChange }: Props) {
  const [record, setRecord] = useState<EditorialRecord | null>(null);
  const [draft, setDraft] = useState<ProsConsDraft | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [history, setHistory] = useState<HistoryPage>({ entries: [] });
  const [replaceExisting, setReplaceExisting] = useState(false);
  const [allowSingleList, setAllowSingleList] = useState(false);
  const [publicationKey, setPublicationKey] = useState<string | null>(null);
  const currentDraft = useRef(draft); currentDraft.current = draft;
  const dirtyRef = useRef(dirty); dirtyRef.current = dirty;
  const alive = useRef(true);
  const storageKey = `pros-cons-publication-${productId}`;
  const editable = editing && record?.permissions.edit && !busy && !record.activeAttempt;
  const included = [...(draft?.pros || []), ...(draft?.cons || [])].filter(p => p.evidenceStatus !== "excluded");
  const unresolved = included.some(p => p.evidenceStatus !== "verified" || !p.sourceIds.length || !p.excerpt.trim());
  const singleList = !!draft && (!draft.pros.some(p => p.evidenceStatus !== "excluded") || !draft.cons.some(p => p.evidenceStatus !== "excluded"));
  const status = dirty ? "Unsaved changes" : record?.published && draft?.revision === record.published.revision ? "Published" : record?.published && draft ? "Unpublished changes" : draft ? "Draft" : "No draft";
  const publishReason = dirty ? "Save Draft before publishing." : record?.stale ? "Product facts changed. Review the assessment and save a current draft." : record?.shopifyError || (!record?.hasShopifyLink ? "Link this product to Shopify before publishing." : !included.length ? "Include at least one statement." : unresolved ? "Verify the evidence for every included statement." : draft?.unresolvedQuestions.length ? "Resolve the outstanding research questions." : singleList && !allowSingleList ? "Confirm the decision to publish one list." : record?.remote?.value && !replaceExisting ? "Confirm replacement of the displayed Shopify assessment." : "");

  async function reload(replaceDraft = false) {
    const result = await prosConsApi.getRecord(productId);
    if (!alive.current) return result.data;
    setRecord(result.data);
    if (result.data.job) setJob(result.data.job);
    if (replaceDraft || !currentDraft.current) { setDraft(result.data.draft); setDirty(false); }
    if (result.data.activeAttempt) { setPublicationKey(result.data.activeAttempt.idempotencyKey); }
    return result.data;
  }
  async function refreshHistory(afterId?: string) {
    const response = await prosConsApi.history(productId, afterId);
    if (alive.current) setHistory(previous => ({ entries: afterId ? [...previous.entries, ...response.data.entries] : response.data.entries, lastId: response.data.lastId }));
  }
  async function action(name: string, work: () => Promise<void>) {
    if (busy) return;
    setBusy(name); setError(null); setMessage(null);
    try { await work(); } catch (e) { if (alive.current) setError(e instanceof Error ? e.message : "The action failed. Your local work has been retained."); }
    finally { if (alive.current) setBusy(null); }
  }
  useEffect(() => {
    alive.current = true;
    try { setPublicationKey(sessionStorage.getItem(storageKey)); } catch { /* storage can be unavailable */ }
    void action("Loading", async () => { await reload(true); await refreshHistory(); });
    return () => { alive.current = false; };
  }, [productId]);
  useEffect(() => { onDirtyChange(dirty); }, [dirty, onDirtyChange]);
  useEffect(() => {
    const beforeUnload = (event: BeforeUnloadEvent) => { if (dirtyRef.current) { event.preventDefault(); event.returnValue = ""; } };
    window.addEventListener("beforeunload", beforeUnload); return () => window.removeEventListener("beforeunload", beforeUnload);
  }, []);
  useEffect(() => {
    if (!job || !["queued", "running"].includes(job.status)) return;
    let stopped = false;
    const timer = setInterval(() => {
      prosConsApi.getJob(productId, job.jobId).then(async result => {
        if (stopped) return;
        setJob(result.data);
        if (["succeeded", "outdated", "failed"].includes(result.data.status)) {
          await reload(); await refreshHistory();
          if (result.data.status === "failed") setError(result.data.error || "Preparation failed. Manual editing remains available.");
        }
      }).catch(e => { if (!stopped) { setError(e.message); } });
    }, 4000);
    return () => { stopped = true; clearInterval(timer); };
  }, [job?.jobId, job?.status, productId]);

  function mutate(update: (previous: ProsConsDraft) => ProsConsDraft) {
    if (!editable || !draft) return;
    setDraft(update(draft)); setDirty(true); setReplaceExisting(false); setMessage(null);
  }
  function updatePoint(kind: "pros" | "cons", id: string, patch: Partial<ProsConsPoint>) {
    mutate(previous => ({ ...previous, [kind]: previous[kind].map(p => p.id === id ? { ...p, ...patch, evidenceStatus: patch.evidenceStatus || "needs_verification", reviewedBy: undefined, reviewedAt: undefined } : p) }));
  }
  function updateEvidence(id: string, patch: Partial<Evidence>) {
    mutate(previous => ({ ...previous, evidence: { ...previous.evidence, [id]: { ...previous.evidence[id], ...patch, origin: "admin" } }, pros: previous.pros.map(p => p.sourceIds.includes(id) ? { ...p, evidenceStatus: "needs_verification" } : p), cons: previous.cons.map(p => p.sourceIds.includes(id) ? { ...p, evidenceStatus: "needs_verification" } : p) }));
  }
  function clearKey() { setPublicationKey(null); try { sessionStorage.removeItem(storageKey); } catch { /* optional persistence */ } }
  async function prepare() {
    if (dirty) return;
    if (hasUnsavedGeneralEdits() && !window.confirm("Preparation uses saved product details. Continue while your general product changes remain unsaved?")) return;
    await action("Queueing", async () => { const result = await prosConsApi.generate(productId, crypto.randomUUID()); setJob(result.data); setMessage(result.message || "Preparation queued."); });
  }
  async function accept(proposal: Proposal) {
    if (dirty && !window.confirm("Replace your unsaved assessment with this proposal?")) return;
    if (draft && !window.confirm("Accepting this alternative replaces the current working draft. The published assessment remains unchanged. Continue?")) return;
    await action("Accepting", async () => {
      const result = await prosConsApi.acceptProposal(productId, proposal.proposalId, proposal.baseRevision);
      setDraft(result.data); setDirty(false); setEditing(true); await reload(); await refreshHistory();
    });
  }
  async function publish() {
    const retry = record?.activeAttempt;
    const selectedRevision = retry?.revision ?? draft?.revision;
    if (selectedRevision === undefined || (!retry && publishReason)) return;
    const key = retry?.idempotencyKey || publicationKey || crypto.randomUUID();
    setPublicationKey(key); try { sessionStorage.setItem(storageKey, key); } catch { /* server also retains active attempt */ }
    await action("Publishing", async () => {
      try {
        const result = await prosConsApi.publish(productId, { expectedRevision: selectedRevision, idempotencyKey: key, baselineToken: record?.baselineToken, replaceExisting, allowSingleList });
        setMessage(result.data.message); clearKey(); setReplaceExisting(false); await reload(); await refreshHistory();
      } catch (e) { await reload(); throw e; }
    });
  }
  const list = (kind: "pros" | "cons", heading: string) => <section className={cardClass}>
    <div className="flex items-center justify-between"><h3 className="font-semibold">{heading}</h3><button className={buttonClass} disabled={!editable || !draft} onClick={() => mutate(d => ({ ...d, [kind]: [...d[kind], { id: crypto.randomUUID(), kind: kind === "pros" ? "pro" : "con", text: "", sourceIds: [], excerpt: "", evidenceStatus: "needs_verification" }] }))}>Add {kind === "pros" ? "pro" : "con"}</button></div>
    {!draft?.[kind].length && <p className="text-sm text-gray-500">No statements added. Add only supported facts.</p>}
    {draft?.[kind].map((p, index) => <div key={p.id} className="space-y-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
      <label className="block text-sm">Statement {index + 1}<textarea aria-label={`${heading} statement ${index + 1}`} className={inputClass} maxLength={500} disabled={!editable} value={p.text} onChange={e => updatePoint(kind, p.id, { text: e.target.value })} /></label>
      <label className="block text-sm">Supporting explanation<input className={inputClass} maxLength={600} disabled={!editable} value={p.excerpt} onChange={e => updatePoint(kind, p.id, { excerpt: e.target.value })} /></label>
      <label className="block text-sm">Applies to plan, region or version<input className={inputClass} maxLength={150} disabled={!editable} value={p.appliesTo || ""} onChange={e => updatePoint(kind, p.id, { appliesTo: e.target.value })} /></label>
      <fieldset disabled={!editable} className="space-y-1 text-sm"><legend>Supporting evidence</legend>{Object.entries(draft.evidence).map(([id, source]) => <label key={id} className="mr-3 inline-flex items-center gap-2"><input type="checkbox" checked={p.sourceIds.includes(id)} onChange={e => updatePoint(kind, p.id, { sourceIds: e.target.checked ? [...p.sourceIds, id] : p.sourceIds.filter(s => s !== id) })} />{source.title}</label>)}{!Object.keys(draft.evidence).length && <p>Add supporting facts in Research and evidence below.</p>}</fieldset>
      <div className="flex flex-wrap items-center gap-2"><label className="text-sm">Review <select aria-label={`${heading} review ${index + 1}`} className={inputClass} disabled={!editable} value={p.evidenceStatus} onChange={e => updatePoint(kind, p.id, { evidenceStatus: e.target.value as ProsConsPoint["evidenceStatus"] })}><option value="needs_verification">Needs verification</option><option value="verified">Verified by me</option><option value="excluded">Exclude from publication</option></select></label>
        <button className={buttonClass} disabled={!editable || index === 0} onClick={() => mutate(d => { const points = [...d[kind]]; [points[index - 1], points[index]] = [points[index], points[index - 1]]; return { ...d, [kind]: points }; })}>Move up</button>
        <button className={buttonClass} disabled={!editable || index === draft[kind].length - 1} onClick={() => mutate(d => { const points = [...d[kind]]; [points[index + 1], points[index]] = [points[index], points[index + 1]]; return { ...d, [kind]: points }; })}>Move down</button>
        <button className={buttonClass} disabled={!editable} onClick={() => mutate(d => ({ ...d, [kind]: d[kind].filter(point => point.id !== p.id) }))}>Remove</button>
      </div>
      {p.reviewedAt && <p className="text-xs text-gray-500">Reviewed by admin {p.reviewedBy} · {new Date(p.reviewedAt).toLocaleString()}</p>}
    </div>)}
  </section>;

  return <div className="space-y-5 text-gray-900 dark:text-gray-100">
    <section className={cardClass}>
      <div className="flex flex-wrap justify-between gap-3"><div><h2 className="text-lg font-semibold">Pros & Con — {productName}</h2><p className="text-sm">{status}{draft ? ` · Draft ${draft.revision}` : ""}{record?.published ? ` · Published ${record.published.revision}` : ""}</p></div><div className="flex flex-wrap gap-2">
        {record?.permissions.edit && <button className={buttonClass} disabled={!!busy || !!record.activeAttempt} onClick={() => { setEditing(true); if (!draft) { setDraft(newDraft()); setDirty(true); } else if (record.stale) { const reset = (p: ProsConsPoint): ProsConsPoint => p.evidenceStatus === "excluded" ? p : { ...p, evidenceStatus: "needs_verification", reviewedBy: undefined, reviewedAt: undefined }; setDraft({ ...draft, pros: draft.pros.map(reset), cons: draft.cons.map(reset) }); setDirty(true); } }}>{draft ? "Edit assessment" : "Write Manually"}</button>}
        <button className={buttonClass} disabled={!!busy || !record?.permissions.edit || !record.generationAvailable || dirty || job?.status === "queued" || job?.status === "running"} onClick={() => void prepare()}>{draft ? "Regenerate Draft" : "Prepare Draft"}</button>
        <button className={buttonClass} disabled={!!busy || !dirty || !record?.permissions.edit || !!record.activeAttempt} onClick={() => void action("Saving", async () => { if (!draft) return; const saved = await prosConsApi.saveDraft(productId, draft); setDraft(saved.data); setDirty(false); setMessage(saved.message || "Draft saved."); await reload(); await refreshHistory(); })}>Save Draft</button>
        <button className={buttonClass} disabled={!!busy} onClick={() => { if (dirty && !window.confirm("Discard your local changes and reload the saved assessment?")) return; void action("Reloading", async () => { const next = await reload(true); if (!next.activeAttempt) clearKey(); setReplaceExisting(false); await refreshHistory(); }); }}>Reload saved data</button>
      </div></div>
      {busy && <p role="status" className="text-sm">{busy}…</p>}
      {job && <p role="status" className="text-sm">Preparation: {job.status}{job.error ? ` — ${job.error}` : ""}</p>}
      {record?.generationMessage && <p className="text-sm text-gray-500">{record.generationMessage}</p>}
      {record?.stale && <p className="text-sm text-amber-700">Product facts changed since this assessment was saved. Edit and save to reset the earlier reviews, then verify the current supporting facts before publishing.</p>}
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-300">{error}</p>}
      {message && <p role="status" className="text-sm text-green-700 dark:text-green-300">{message}</p>}
    </section>
    {record?.proposals.map(p => <section key={p.proposalId} className={cardClass}>
      <h3 className="font-semibold">Proposed alternative{p.outdated ? " — outdated" : ""}</h3><p className="text-sm">Based on draft {p.baseRevision}. Accepting creates a saved draft; publishing remains a separate action.</p>
      <div className="grid gap-4 md:grid-cols-2"><div><h4>Pros</h4><ul className="list-disc pl-5">{p.pros.map(point => <li key={point.id}>{point.text}</li>)}</ul></div><div><h4>Cons</h4><ul className="list-disc pl-5">{p.cons.map(point => <li key={point.id}>{point.text}</li>)}</ul></div></div>
      <div className="flex gap-2"><button className={buttonClass} disabled={!!busy || !record.permissions.edit || p.outdated || !!record.activeAttempt} onClick={() => void accept(p)}>Accept proposal</button><button className={buttonClass} disabled={!!busy || !record.permissions.edit} onClick={() => void action("Rejecting", async () => { await prosConsApi.rejectProposal(productId, p.proposalId); await reload(); })}>Reject proposal</button></div>
    </section>)}
    {draft && <>
      <div className="grid gap-5 xl:grid-cols-2">{list("pros", "Pros")}{list("cons", "Cons")}</div>
      <section className={cardClass}><h3 className="font-semibold">Research and evidence</h3><p className="text-sm text-gray-500">Inspect the facts supporting each statement. Submitted vendor information still needs editorial review.</p>
        {Object.entries(draft.evidence).map(([id, source]) => <fieldset key={id} disabled={!editable} className="space-y-2 rounded-xl border border-gray-200 p-3 dark:border-gray-700"><legend className="text-sm">{source.origin === "official" ? "Retrieved official source" : source.origin === "vendor" ? "Vendor-submitted facts" : "Admin research"}</legend><label className="block text-sm">Source title<input className={inputClass} value={source.title} maxLength={200} onChange={e => updateEvidence(id, { title: e.target.value })} /></label><label className="block text-sm">Source URL (optional)<input className={inputClass} value={source.url || ""} onChange={e => updateEvidence(id, { url: e.target.value })} /></label><label className="block text-sm">Supporting facts<textarea className={inputClass} rows={3} maxLength={6000} value={source.excerpt} onChange={e => updateEvidence(id, { excerpt: e.target.value })} /></label>{source.fetchedAt && <p className="text-xs">Retrieved {new Date(source.fetchedAt).toLocaleString()}</p>}<button className={buttonClass} onClick={() => mutate(d => { const evidence = { ...d.evidence }; delete evidence[id]; const reset = (p: ProsConsPoint): ProsConsPoint => p.sourceIds.includes(id) ? { ...p, sourceIds: p.sourceIds.filter(s => s !== id), evidenceStatus: "needs_verification" } : p; return { ...d, evidence, pros: d.pros.map(reset), cons: d.cons.map(reset) }; })}>Remove source</button></fieldset>)}
        <button className={buttonClass} disabled={!editable} onClick={() => mutate(d => ({ ...d, evidence: { ...d.evidence, [crypto.randomUUID()]: { title: "", excerpt: "", origin: "admin" } } }))}>Add research evidence</button>
        <label className="block text-sm">Unresolved questions (one per line; remove each after resolving it)<textarea className={inputClass} rows={3} disabled={!editable} value={draft.unresolvedQuestions.join("\n")} onChange={e => mutate(d => ({ ...d, unresolvedQuestions: e.target.value.split("\n") }))} /></label>
        <label className="block text-sm">Internal notes<textarea className={inputClass} maxLength={2000} disabled={!editable} value={draft.internalNotes || ""} onChange={e => mutate(d => ({ ...d, internalNotes: e.target.value }))} /></label>
      </section>
      <section className={cardClass}><h3 className="font-semibold">Customer preview</h3><p className="text-sm text-gray-500">Excluded statements and internal research are omitted. Review is required before publication.</p>{record?.remote?.type === "rich_text_field" ? <div className="grid gap-4 sm:grid-cols-2">{(["pros", "cons"] as const).map(k => { const points = draft[k].filter(p => p.evidenceStatus !== "excluded" && p.text.trim()); return points.length ? <div key={k}><p className="font-bold">{k === "pros" ? "Pros" : "Cons"}</p><ul className="list-disc pl-5">{points.map(p => <li key={p.id}>{p.text}</li>)}</ul></div> : null; })}</div> : <div className="whitespace-pre-wrap text-sm">{preview(draft) || "Add a supported statement to preview the assessment."}</div>}</section>
    </>}
    <section className={cardClass}><h3 className="font-semibold">Published assessment and Shopify synchronization</h3>
      {record?.shopifyError && <p role="alert" className="text-sm text-amber-700">{record.shopifyError}</p>}
      {record?.remote ? <><p className="text-sm text-gray-500">Current Shopify content · Product status: {record.remote.status}</p><PublishedContent value={record.remote.value} type={record.remote.type} /></> : <p className="text-sm">{record?.hasShopifyLink ? "Shopify content has not been verified." : "No Shopify product is linked."}</p>}
      {record?.published && <details><summary className="cursor-pointer text-sm">Last confirmed published revision {record.published.revision}</summary><PublishedContent value={record.published.serializedPayload} type={record.published.shopifyMetafieldType} /></details>}
      {!!record?.remote?.value && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={replaceExisting} onChange={e => setReplaceExisting(e.target.checked)} disabled={!!busy || dirty} />I reviewed the existing Shopify assessment and approve replacing it.</label>}
      {singleList && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={allowSingleList} onChange={e => setAllowSingleList(e.target.checked)} />I approve publishing only the supported list. An empty list does not mean there are no limitations.</label>}
      {record?.activeAttempt && <p className="text-sm">Publication {record.activeAttempt.state} for revision {record.activeAttempt.revision}. Retry to confirm its original content before starting another publication.</p>}
      {publishReason && !record?.activeAttempt && <p className="text-sm text-gray-500">{publishReason}</p>}
      <button className={buttonClass} disabled={!!busy || !record?.permissions.publish || (!record.activeAttempt && !!publishReason)} onClick={() => void publish()}>{record?.activeAttempt || publicationKey ? "Retry Publish" : record?.published ? "Publish Changes" : "Publish"}</button>
      <p className="text-xs text-gray-500">Publishes the reviewed Pros & Cons assessment only. Product activation is managed separately.</p>
    </section>
    <section className={cardClass}><h3 className="font-semibold">Activity history</h3>{history.entries.map(entry => <p key={entry.id} className="text-sm">{entry.action.replace(/_/g, " ")} · {new Date(entry.timestamp).toLocaleString()}{entry.actorId ? ` · Admin ${entry.actorId}` : ""}</p>)}{history.lastId && <button className={buttonClass} disabled={!!busy} onClick={() => void action("Loading history", () => refreshHistory(history.lastId))}>Load more history</button>}</section>
  </div>;
}
