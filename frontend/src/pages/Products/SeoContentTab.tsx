import { useEffect, useMemo, useRef, useState } from "react";
import Badge from "../../components/ui/badge/Badge";
import { useSeoProposalPreview } from "./useSeoProposalPreview";
import BodyOwnershipNotice from "./BodyOwnershipNotice";
import type { BodyOwnershipStatus } from "./useBodyOwnershipStatus";

type SeoFieldState =
  | { kind: "unknown" }
  | { kind: "empty" }
  | { kind: "value"; value: string }
  | { kind: "unchanged" };

type SeoCurrent = {
  title: SeoFieldState;
  description: SeoFieldState;
  body?: SeoFieldState;
};

type SourceReference = {
  sourceId: string;
  sourceUrl: string;
  sourceTitle: string;
  providerIdentity: string;
  checkedDate: string;
  relevantProductOrEdition: string;
  applicableRegion: string;
  claimSupported: string;
  evidenceStatus: "verified" | "historical" | "unverified" | "conflicting" | "vendor_confirmation_required";
  reviewerNotes?: string;
  knownLimitations?: string;
};

type SearchPerformance = {
  source: string;
  metricScope: "page" | "query-page";
  primaryTargetQuery: string;
  secondaryQueries: string[];
  searchIntent: string;
  reportingPeriod: string;
  impressions: number | null;
  clicks: number | null;
  ctr: number | null;
  averagePosition: number | null;
  opportunityPriority: string | null;
  dataConfidence: string | null;
};

type SeoTabProps = {
  productId: string;
  productName: string;
  existingUrl: string;
  shopifyId?: number | null;
  handle?: string | null;
  currentSeo: SeoCurrent;
  baselineSource: string;
  baselineRetrievedAt: string | null;
  baselineRevisionOrFingerprint?: string | null;
  searchPerformance?: SearchPerformance | null;
  editing: boolean;
  setEditing: (value: boolean) => void;
  onDirtyChange?: (value: boolean) => void;
  bodyOwnership?: BodyOwnershipStatus | null;
};

const inputClass =
  "w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-brand-300 focus:ring-4 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";

const MAX_TITLE_CHARS = 120;
const MAX_DESCRIPTION_CHARS = 160;

const fieldKindLabel = (state: SeoFieldState): string => {
  switch (state.kind) {
    case "unknown": return "Not retrieved (unknown)";
    case "empty": return "Empty";
    case "value": return "Has value";
    case "unchanged": return "Unchanged";
  }
};

export default function SeoContentTab({
  productId,
  productName,
  existingUrl,
  shopifyId,
  handle,
  currentSeo,
  baselineSource,
  baselineRetrievedAt,
  baselineRevisionOrFingerprint,
  searchPerformance,
  editing,
  setEditing,
  onDirtyChange,
  bodyOwnership,
}: SeoTabProps) {
  const [proposedTitle, setProposedTitle] = useState("");
  const editorRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (editing) editorRef.current?.querySelector<HTMLTextAreaElement>('[aria-label="Proposed SEO title"]')?.focus();
  }, [editing]);
  const [proposedDescription, setProposedDescription] = useState("");
  const [proposedBodyHtml, setProposedBodyHtml] = useState("");
  const [selectedFields, setSelectedFields] = useState<Set<string>>(new Set());
  const [bodyChangeApproved, setBodyChangeApproved] = useState(false);
  const [targetQueries, setTargetQueries] = useState<string[]>([]);
  const [searchIntent, setSearchIntent] = useState("");
  const [factualSources, setFactualSources] = useState<SourceReference[]>([]);
  const [unknownInformation, setUnknownInformation] = useState<string[]>([]);
  const [replacementApproved, setReplacementApproved] = useState(false);
  const [proposalId] = useState(() => `seo-${productId}-${Date.now()}`);
  const [sourceDraft, setSourceDraft] = useState<SourceReference>({ sourceId: "", sourceUrl: "", sourceTitle: "", providerIdentity: "", checkedDate: "", relevantProductOrEdition: "", applicableRegion: "", claimSupported: "", evidenceStatus: "unverified" });
  const fieldValue = (state: SeoFieldState): string =>
    state.kind === "value" ? state.value : "";
  const baselineKey = JSON.stringify({ productId, currentSeo, baselineSource, baselineRetrievedAt, baselineRevisionOrFingerprint });
  useEffect(() => {
    setProposedTitle(fieldValue(currentSeo.title));
    setProposedDescription(fieldValue(currentSeo.description));
    setProposedBodyHtml(currentSeo.body ? fieldValue(currentSeo.body) : "");
    setSelectedFields(new Set()); setBodyChangeApproved(false); setReplacementApproved(false);
    setFactualSources([]); setUnknownInformation([]); setTargetQueries([]); setSearchIntent("");
  }, [baselineKey]);
  const toggleField = (field: string) => {
    setSelectedFields(prev => { const next = new Set(prev); if (next.has(field)) next.delete(field); else next.add(field); return next; });
  };
  const isSelected = (field: string) => selectedFields.has(field);
  const proposal = useMemo(() => ({
    proposalId, schemaVersion: 1, resourceType: "product", resourceId: productId,
    shopifyId: shopifyId ?? null, existingUrl,
    expectedResourceIdentity: { name: productName, handle: handle || "" },
    baselineSource, baselineRetrievedAt, baselineRevisionOrFingerprint: baselineRevisionOrFingerprint ?? null,
    currentSeo, proposedSeo: {
      ...(selectedFields.has("seo.title") ? { title: proposedTitle } : {}),
      ...(selectedFields.has("seo.description") ? { description: proposedDescription } : {}),
      ...(selectedFields.has("descriptionHtml") ? { bodyHtml: proposedBodyHtml } : {}),
    },
    selectedFieldChanges: [...selectedFields], bodyChangeApproved, targetQueries, searchIntent,
    factualSources, unknownInformation,
    historicalPerformance: searchPerformance ? { scope: searchPerformance.metricScope, period: searchPerformance.reportingPeriod, source: searchPerformance.source, clicks: searchPerformance.clicks, impressions: searchPerformance.impressions, ctr: searchPerformance.ctr, averagePosition: searchPerformance.averagePosition } : null,
    reviewDecisions: replacementApproved ? Object.fromEntries([...selectedFields].filter(f => f !== "descriptionHtml").map(f => [f, "approve_replacement"])) : {},
    proposalStatus: "draft",
  }), [proposalId, productId, shopifyId, existingUrl, productName, handle, baselineSource, baselineRetrievedAt, baselineRevisionOrFingerprint, currentSeo, proposedTitle, proposedDescription, proposedBodyHtml, selectedFields, bodyChangeApproved, targetQueries, searchIntent, factualSources, unknownInformation, replacementApproved, searchPerformance]);
  // Include unselected editor text: any edit invalidates the previous validation.
  const reviewInputs = { ...proposal, editorState: { proposedTitle, proposedDescription, proposedBodyHtml } };
  const { preview, exportJson, validating, validate } = useSeoProposalPreview(proposal, JSON.stringify(reviewInputs));
  const dirty = selectedFields.size > 0 || factualSources.length > 0 || unknownInformation.length > 0 || targetQueries.length > 0 || Boolean(searchIntent) || proposedTitle !== fieldValue(currentSeo.title) || proposedDescription !== fieldValue(currentSeo.description) || proposedBodyHtml !== (currentSeo.body ? fieldValue(currentSeo.body) : "");
  useEffect(() => { onDirtyChange?.(dirty); }, [dirty, onDirtyChange]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const titleDiff = preview?.diffs?.find((d: any) => d.field === "seo.title");
  const descDiff = preview?.diffs?.find((d: any) => d.field === "seo.description");
  const bodyDiff = preview?.diffs?.find((d: any) => d.field === "descriptionHtml");

  const titleChars = proposedTitle.length;
  const descChars = proposedDescription.length;

  const canPreview = Boolean(existingUrl && handle && baselineSource && editing);

  const titleChangeBlocked = isSelected("seo.title") && currentSeo.title.kind === "unknown";
  const descChangeBlocked = isSelected("seo.description") && currentSeo.description.kind === "unknown";
  const bodyChangeBlocked = isSelected("descriptionHtml") && (!currentSeo.body || currentSeo.body.kind === "unknown");

  return (
    <section ref={editorRef} className="space-y-6 min-w-0 break-words">
      {!editing && <button type="button" onClick={() => setEditing(true)} className="rounded-xl bg-brand-500 px-4 py-2 text-white">Edit SEO proposal</button>}
      <p role="status" className="text-sm text-amber-700 dark:text-amber-300">Review only. Baseline and factual verification remain separate. Export does not authorize publication.</p>
      {/* A. Product and SEO overview */}
      <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900/60">
        <h4 className="mb-5 text-base font-semibold text-gray-900 dark:text-white">A. Product &amp; SEO Overview</h4>
        <div className="grid gap-5 md:grid-cols-3">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Product Name</p>
            <p className="mt-1 break-words text-sm leading-6 text-gray-700 dark:text-gray-200">{productName}</p>
          </div>
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Resource Type</p>
            <p className="mt-1 text-sm leading-6 text-gray-700 dark:text-gray-200">Product</p>
          </div>
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Shopify Linkage</p>
            <p className="mt-1 text-sm leading-6 text-gray-700 dark:text-gray-200">
              {shopifyId ? `Linked (Shopify ID ${shopifyId})` : "No Shopify product linked"}
              {handle ? ` · Handle: ${handle}` : ""}
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Existing URL</p>
            <p className="mt-1 break-all text-sm leading-6 text-gray-700 dark:text-gray-200">{existingUrl}</p>
          </div>
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Baseline Source</p>
            <p className="mt-1 text-sm leading-6 text-gray-700 dark:text-gray-200">{baselineSource || "Not recorded"}</p>
          </div>
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Baseline Retrieval Date</p>
            <p className="mt-1 text-sm leading-6 text-gray-700 dark:text-gray-200">{baselineRetrievedAt || "Not available"}</p>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Current SEO Title</p>
            <div className="rounded-xl border px-3 py-2 text-sm leading-6 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/40">
              {currentSeo.title.kind === "unknown" ? <span className="text-gray-500 dark:text-gray-400">Not retrieved — unknown</span> : currentSeo.title.kind === "empty" ? <span className="text-amber-600 dark:text-amber-400">Empty — no title stored</span> : <span className="text-gray-700 dark:text-gray-200">{fieldValue(currentSeo.title)}</span>}
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Current Meta Description</p>
            <div className="rounded-xl border px-3 py-2 text-sm leading-6 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/40">
              {currentSeo.description.kind === "unknown" ? <span className="text-gray-500 dark:text-gray-400">Not retrieved — unknown</span> : currentSeo.description.kind === "empty" ? <span className="text-amber-600 dark:text-amber-400">Empty — no description stored</span> : <span className="text-gray-700 dark:text-gray-200">{fieldValue(currentSeo.description)}</span>}
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Current Body Status</p>
            <div className="rounded-xl border px-3 py-2 text-sm leading-6 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/40">
              {currentSeo.body ? currentSeo.body.kind === "unknown" ? <span className="text-gray-500 dark:text-gray-400">Not retrieved — unknown</span> : currentSeo.body.kind === "empty" ? <span className="text-amber-600 dark:text-amber-400">Empty — no body stored</span> : <span className="text-gray-700 dark:text-gray-200">Body present ({fieldValue(currentSeo.body).length} chars)</span> : <span className="text-gray-500 dark:text-gray-400">Not tracked in proposal</span>}
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Baseline Verification Status</p>
            <Badge size="sm" color="warning">{baselineRetrievedAt ? "Retrieved (dated — not current)" : "Unresolved — current values not verified"}</Badge>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Current product metadata, body and collection membership are not freshly verified. Dated values are preserved as history only.
            </p>
          </div>

          {/* Body Editorial Ownership Status */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Body Editorial Ownership</p>
            <BodyOwnershipNotice status={bodyOwnership} />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              When body editorial ownership is active, routine full synchronization omits body_html to preserve the approved editorial description. Only the scoped editorial publication path writes approved descriptionHtml.
            </p>
          </div>
        </div>
      </section>

      {/* B. Search performance context */}
      <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900/60">
        <h4 className="mb-5 text-base font-semibold text-gray-900 dark:text-white">B. Search Performance Context</h4>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Dated imported search evidence. Page-wide metrics differ from exact query-page metrics. Do not treat imported values as a current snapshot. Missing measurements show “—”; 0 means measured zero.
        </p>
        {searchPerformance ? (
          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-xl border p-3 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/40">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Primary Target Query</p>
              <p className="mt-1 text-sm break-all text-gray-700 dark:text-gray-200">{searchPerformance.primaryTargetQuery}</p>
            </div>
            <div className="rounded-xl border p-3 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/40">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Impressions (reported period)</p>
              <p className="mt-1 text-sm font-mono text-gray-700 dark:text-gray-200">{searchPerformance.impressions ?? "—"}</p>
            </div>
            <div className="rounded-xl border p-3 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/40">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Clicks (reported period)</p>
              <p className="mt-1 text-sm font-mono text-gray-700 dark:text-gray-200">{searchPerformance.clicks ?? "—"}</p>
            </div>
            <div className="rounded-xl border p-3 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/40">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Avg Position</p>
              <p className="mt-1 text-sm font-mono text-gray-700 dark:text-gray-200">{searchPerformance.averagePosition ?? "—"}</p>
            </div>
            <div className="rounded-xl border p-3 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/40">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Opportunity Priority</p>
              <p className="mt-1 text-sm text-gray-700 dark:text-gray-200">{searchPerformance.opportunityPriority ?? "—"}</p>
            </div>
            <div className="rounded-xl border p-3 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/40">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Data Confidence</p>
              <p className="mt-1 text-sm text-gray-700 dark:text-gray-200">{searchPerformance.dataConfidence ?? "—"}</p>
            </div>
            <div className="md:col-span-2 rounded-xl border p-3 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/40">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Secondary Queries</p>
              <p className="mt-1 text-sm break-all text-gray-700 dark:text-gray-200">{searchPerformance.secondaryQueries.join(", ") || "None recorded"}</p>
            </div>
            <div className="md:col-span-2 rounded-xl border p-3 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/40">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Reporting Period</p>
              <p className="mt-1 text-sm text-gray-700 dark:text-gray-200">{searchPerformance.reportingPeriod || "Unknown period"} · {searchPerformance.metricScope === "query-page" ? "Exact query-page metrics" : "Page-wide metrics"} · Source: {searchPerformance.source} · CTR: {searchPerformance.ctr === null ? "—" : `${(searchPerformance.ctr * 100).toFixed(2)}%`}</p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">No search performance evidence imported for this product.</p>
        )}
      </section>

      {editing && (
        <>
          {/* C. SEO title editor */}
          <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900/60">
            <h4 className="mb-5 text-base font-semibold text-gray-900 dark:text-white">C. SEO Title Editor</h4>
            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Current Title</p>
                <div className="rounded-xl border px-3 py-2 text-sm leading-6 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/40">
                  {currentSeo.title.kind === "unknown" ? <span className="text-gray-500 dark:text-gray-400">Unknown — not retrieved</span> : currentSeo.title.kind === "empty" ? <span className="text-amber-600 dark:text-amber-400">Empty — no title stored</span> : <span className="text-gray-700 dark:text-gray-200">{fieldValue(currentSeo.title)}</span>}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Baseline state: <span className="font-medium">{fieldKindLabel(currentSeo.title)}</span></p>
              </div>
              <div className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Proposed Title</p>
                <textarea
                  className={`${inputClass} resize-y font-mono text-xs`}
                  aria-label="Proposed SEO title"
                  rows={4}
                  value={proposedTitle}
                  onChange={e => { setProposedTitle(e.target.value); setReplacementApproved(false); }}
                  disabled={!editing}
                  spellCheck={false}
                />
                <div className="flex items-center gap-2 mt-2">
                  <Badge color={titleChars > MAX_TITLE_CHARS ? "warning" : "info"} size="sm">{titleChars} / {MAX_TITLE_CHARS} chars</Badge>
                  {titleChars > MAX_TITLE_CHARS && <span className="text-xs text-amber-600 dark:text-amber-400">May be truncated in search results.</span>}
                </div>
              </div>
            </div>
            <div className="mt-4 rounded-xl border p-4 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/40">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400 mb-2">Search Result Preview (approximate)</p>
              <div className="max-w-[600px] text-left">
                <a href={safeHttpsUrl(existingUrl)} className="text-brand-600 dark:text-brand-400 text-sm break-all hover:underline" target="_blank" rel="noopener noreferrer">{itmart24Url(existingUrl)}</a>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{proposedTitle}</p>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">itmart24.com › products …</p>
              </div>
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Preview is approximate; actual rendering depends on the live theme and Google's display.</p>
            </div>
            {titleChangeBlocked && (
              <p className="mt-3 text-xs text-red-600 dark:text-red-400 bg-red-50 p-3 rounded-xl dark:bg-red-900/20">
                Title change is blocked: current baseline is unknown. Resolve the baseline before proposing a title replacement.
              </p>
            )}
            {!isSelected("seo.title") && proposedTitle.trim() && (
              <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                A proposed title exists but "SEO title" is not selected for change. Select the field to include it in the proposal.
              </p>
            )}
            <div className="mt-3 flex items-center gap-2">
              <input id="seo-title-selected" type="checkbox" checked={isSelected("seo.title")} onChange={() => toggleField("seo.title")} disabled={!editing} />
              <label htmlFor="seo-title-selected" className="text-sm text-gray-700 dark:text-gray-200">Include SEO title in proposal</label>
              {titleChangeBlocked && <span className="ml-2 text-xs text-red-600 dark:text-red-400">(blocked — unknown baseline)</span>}
            </div>
          </section>

          {/* D. Meta description editor */}
          <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900/60">
            <h4 className="mb-5 text-base font-semibold text-gray-900 dark:text-white">D. Meta Description Editor</h4>
            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Current Meta Description</p>
                <div className="rounded-xl border px-3 py-2 text-sm leading-6 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/40">
                  {currentSeo.description.kind === "unknown" ? <span className="text-gray-500 dark:text-gray-400">Unknown — not retrieved</span> : currentSeo.description.kind === "empty" ? <span className="text-amber-600 dark:text-amber-400">Empty — no description stored</span> : <span className="text-gray-700 dark:text-gray-200">{fieldValue(currentSeo.description)}</span>}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Baseline state: <span className="font-medium">{fieldKindLabel(currentSeo.description)}</span></p>
              </div>
              <div className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Proposed Meta Description</p>
                <textarea
                  className={`${inputClass} resize-y font-mono text-xs`}
                  aria-label="Proposed meta description"
                  rows={5}
                  value={proposedDescription}
                  onChange={e => { setProposedDescription(e.target.value); setReplacementApproved(false); }}
                  disabled={!editing}
                  spellCheck={false}
                />
                <div className="flex items-center gap-2 mt-2">
                  <Badge color={descChars > MAX_DESCRIPTION_CHARS ? "warning" : "info"} size="sm">{descChars} / {MAX_DESCRIPTION_CHARS} chars</Badge>
                  {descChars > MAX_DESCRIPTION_CHARS && <span className="text-xs text-amber-600 dark:text-amber-400">May be truncated in search results.</span>}
                </div>
              </div>
            </div>
            <div className="mt-4 rounded-xl border p-4 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/40">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400 mb-2">Search Result Preview (approximate)</p>
              <div className="max-w-[600px] text-left">
                <a href={safeHttpsUrl(existingUrl)} className="text-brand-600 dark:text-brand-400 text-sm break-all hover:underline" target="_blank" rel="noopener noreferrer">{itmart24Url(existingUrl)}</a>
                <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">{proposedTitle || "SEO Title"}</p>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{proposedDescription}</p>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">itmart24.com › products …</p>
              </div>
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">SEO values are treated as plain text, not HTML. Ordinary Unicode and special characters are preserved.</p>
            </div>
            {descChangeBlocked && (
              <p className="mt-3 text-xs text-red-600 dark:text-red-400 bg-red-50 p-3 rounded-xl dark:bg-red-900/20">
                Description change is blocked: current baseline is unknown. Resolve the baseline before proposing a description replacement.
              </p>
            )}
            {!isSelected("seo.description") && proposedDescription.trim() && (
              <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                A proposed description exists but "Meta description" is not selected for change. Select the field to include it in the proposal.
              </p>
            )}
            <div className="mt-3 flex items-center gap-2">
              <input id="seo-description-selected" type="checkbox" checked={isSelected("seo.description")} onChange={() => toggleField("seo.description")} disabled={!editing} />
              <label htmlFor="seo-description-selected" className="text-sm text-gray-700 dark:text-gray-200">Include meta description in proposal</label>
              {descChangeBlocked && <span className="ml-2 text-xs text-red-600 dark:text-red-400">(blocked — unknown baseline)</span>}
            </div>
          </section>

          {/* E. Product content proposal */}
          <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900/60">
            <h4 className="mb-5 text-base font-semibold text-gray-900 dark:text-white">E. Product Content Proposal</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Product body remains unchanged by default. A title-only or meta-description-only proposal does not implicitly authorize a body replacement. Separate body-change approval is required.
            </p>
            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Existing Description (preview)</p>
                <div className="rounded-xl border px-3 py-2 text-sm leading-6 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/40 max-h-64 overflow-y-auto">
                  {currentSeo.body ? (
                    currentSeo.body.kind === "unknown" ? <span className="text-gray-500 dark:text-gray-400">Unknown — not retrieved</span> : currentSeo.body.kind === "empty" ? <span className="text-amber-600 dark:text-amber-400">Empty — no body stored</span> : <span className="text-gray-700 dark:text-gray-200 whitespace-pre-wrap break-words">{fieldValue(currentSeo.body)}</span>
                  ) : <span className="text-gray-500 dark:text-gray-400">Not tracked in proposal</span>}
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Proposed Description (preview)</p>
                <textarea
                  className={`${inputClass} resize-y font-mono text-xs`}
                  aria-label="Proposed body HTML"
                  rows={8}
                  value={proposedBodyHtml}
                  onChange={e => { setProposedBodyHtml(e.target.value); setBodyChangeApproved(false); setSelectedFields(prev => new Set([...prev].filter(f => f !== "descriptionHtml"))); }}
                  disabled={!editing}
                  spellCheck={false}
                />
                <p className="text-xs text-gray-500 dark:text-gray-400">Proposed buyer-oriented product body. Include specifications, limitations, sources and review dates where relevant.</p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <input id="seo-body-approved" type="checkbox" checked={bodyChangeApproved} onChange={() => { setBodyChangeApproved(!bodyChangeApproved); if (bodyChangeApproved) setSelectedFields(prev => new Set([...prev].filter(f => f !== "descriptionHtml"))); }} disabled={!editing || bodyChangeBlocked} />
              <label htmlFor="seo-body-approved" className="text-sm text-gray-700 dark:text-gray-200">I approve this as a separate product-body change</label>
              {bodyChangeBlocked && <span className="ml-2 text-xs text-red-600 dark:text-red-400">(blocked — unknown baseline)</span>}
            </div>
            {isSelected("descriptionHtml") && !bodyChangeApproved && (
              <p className="mt-3 text-xs text-red-600 dark:text-red-400 bg-red-50 p-3 rounded-xl dark:bg-red-900/20">
                Body HTML change requires explicit separate body-change approval before it can be included in the proposal.
              </p>
            )}
            <div className="mt-3 flex items-center gap-2">
              <input id="seo-body-selected" type="checkbox" checked={isSelected("descriptionHtml")} onChange={() => toggleField("descriptionHtml")} disabled={!editing || (!isSelected("descriptionHtml") && !bodyChangeApproved)} />
              <label htmlFor="seo-body-selected" className="text-sm text-gray-700 dark:text-gray-200">Include product body in proposal</label>
              {bodyChangeBlocked && <span className="ml-2 text-xs text-red-600 dark:text-red-400">(blocked — unknown baseline)</span>}
              {!bodyChangeApproved && isSelected("descriptionHtml") && <span className="ml-2 text-xs text-red-600 dark:text-red-400">(requires body approval)</span>}
            </div>
            <div className="mt-4 rounded-xl border p-4 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/40">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400 mb-2">Content Guidelines</p>
              <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1 list-disc pl-5">
                <li>Preserve accurate existing editorial work; do not overwrite useful content with a uniform template.</li>
                <li>Add buyer-oriented sections: specifications, evaluation criteria, limitations, suitable use cases.</li>
                <li>Every factual claim needs a source reference and checked date.</li>
                <li>Do not fabricate vendor prices, availability, shipping, refunds or reviews.</li>
              </ul>
            </div>
          </section>

          {/* F. Source and evidence review */}
          <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900/60">
            <h4 className="mb-5 text-base font-semibold text-gray-900 dark:text-white">F. Source &amp; Evidence Review</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Record factual sources supporting each proposal claim. Clearly identify verified facts, historical evidence, unverified information and conflicting sources.
            </p>
            <div className="space-y-3">
              {factualSources.map((source, index) => (
                <div key={source.sourceId} className="rounded-xl border border-gray-200 p-4 dark:border-gray-700 dark:bg-gray-800/40">
                  <div className="flex flex-wrap gap-2 mb-2">
                    <Badge size="sm" color={evidenceBadgeColor(source.evidenceStatus)}>{source.evidenceStatus.replace(/_/g, " ")}</Badge>
                    <span className="text-xs text-gray-500">Source {index + 1}</span>
                  </div>
                  <div className="grid gap-2 md:grid-cols-2 text-sm">
                    <div className="space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-400">Source Title</p>
                      <p className="text-gray-700 dark:text-gray-200">{source.sourceTitle}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-400">Provider Identity</p>
                      <p className="text-gray-700 dark:text-gray-200">{source.providerIdentity}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-400">Checked Date</p>
                      <p className="text-gray-700 dark:text-gray-200">{source.checkedDate}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-400">Applicable Region</p>
                      <p className="text-gray-700 dark:text-gray-200">{source.applicableRegion}</p>
                    </div>
                    <div className="md:col-span-2 space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-400">Source URL</p>
                      <a href={safeHttpsUrl(source.sourceUrl)} className="text-brand-600 dark:text-brand-400 break-all hover:underline" target="_blank" rel="noopener noreferrer">{source.sourceUrl}</a>
                    </div>
                    <div className="md:col-span-2 space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-400">Claim Supported</p>
                      <p className="text-gray-700 dark:text-gray-200 whitespace-pre-wrap">{source.claimSupported}</p>
                    </div>
                    <div className="md:col-span-2 space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-400">Relevant Product / Edition</p>
                      <p className="text-gray-700 dark:text-gray-200">{source.relevantProductOrEdition}</p>
                    </div>
                  </div>
                  {source.reviewerNotes && (
                    <div className="mt-2 space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-400">Reviewer Notes</p>
                      <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{source.reviewerNotes}</p>
                    </div>
                  )}
                  <button type="button" aria-label={`Remove evidence ${index + 1}`} className="mt-2 rounded border px-3 py-1 text-sm" onClick={() => setFactualSources(prev => prev.filter(s => s.sourceId !== source.sourceId))}>Remove source</button>
                  {source.knownLimitations && (
                    <div className="mt-2 space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-400">Known Limitations</p>
                      <p className="text-amber-600 dark:text-amber-400 whitespace-pre-wrap">{source.knownLimitations}</p>
                    </div>
                  )}
                </div>
              ))}
              <fieldset className="grid gap-3 md:grid-cols-2">
                <legend className="font-medium">Add factual evidence</legend>
                {(["sourceUrl", "sourceTitle", "providerIdentity", "checkedDate", "relevantProductOrEdition", "applicableRegion", "claimSupported", "knownLimitations"] as const).map(field => (
                  <label key={field} className="text-sm">{field}
                    <input aria-label={`Evidence ${field}`} type={field === "checkedDate" ? "date" : "text"} className={inputClass} value={sourceDraft[field] || ""} onChange={e => setSourceDraft(prev => ({ ...prev, [field]: e.target.value }))} />
                  </label>
                ))}
                <label className="text-sm">Evidence status
                  <select aria-label="Evidence status" className={inputClass} value={sourceDraft.evidenceStatus} onChange={e => setSourceDraft(prev => ({ ...prev, evidenceStatus: e.target.value as SourceReference["evidenceStatus"] }))}>
                    {["unverified", "historical", "verified", "conflicting", "vendor_confirmation_required"].map(value => <option key={value}>{value}</option>)}
                  </select>
                </label>
                <button type="button" className="rounded-xl border p-3" disabled={["sourceUrl", "sourceTitle", "providerIdentity", "checkedDate", "relevantProductOrEdition", "applicableRegion", "claimSupported"].some(k => !sourceDraft[k as keyof SourceReference]?.trim())} onClick={() => {
                  setFactualSources(prev => [...prev, { ...sourceDraft, sourceId: `src-${Date.now()}` }]);
                  setSourceDraft(prev => ({ ...prev, sourceUrl: "", sourceTitle: "", claimSupported: "" }));
                }}>Add source</button>
              </fieldset>
              <div className="mt-3 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400">Unresolved Information</p>
                <textarea
                  className={`${inputClass} resize-y font-mono text-xs`}
                  aria-label="Unresolved information"
                  rows={3}
                  value={unknownInformation.join("\n")}
                  onChange={e => setUnknownInformation(e.target.value.split("\n").filter(Boolean))}
                  placeholder="List facts that cannot be verified, conflicting sources, or items requiring vendor confirmation…"
                  disabled={!editing}
                />
                <p className="text-xs text-gray-500 dark:text-gray-400">Unresolved facts are never treated as permission to clear or invent a field.</p>
              </div>
            </div>
          </section>

          {/* G. Change review */}
          <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900/60">
            <h4 className="mb-5 text-base font-semibold text-gray-900 dark:text-white">G. Change Review</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Exact proposed fields. Protected fields are enforced by the underlying contract — UI restrictions alone are insufficient.
            </p>
            <div className="overflow-x-auto"><table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
              <thead className="bg-gray-50 dark:bg-gray-800/60">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Field</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Proposed Action</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {[
                  { label: "SEO title", field: "seo.title", kind: currentSeo.title.kind, current: fieldValue(currentSeo.title), proposed: proposedTitle, selected: isSelected("seo.title"), diff: titleDiff },
                  { label: "SEO description", field: "seo.description", kind: currentSeo.description.kind, current: fieldValue(currentSeo.description), proposed: proposedDescription, selected: isSelected("seo.description"), diff: descDiff },
                  { label: "Description HTML (body)", field: "descriptionHtml", kind: currentSeo.body?.kind ?? "unknown", current: currentSeo.body ? fieldValue(currentSeo.body) : "", proposed: proposedBodyHtml, selected: isSelected("descriptionHtml"), diff: bodyDiff },
                  { label: "Product handle", field: "handle", kind: "protected", current: handle ?? "—", proposed: "protected", selected: false, diff: null },
                  { label: "Product status", field: "shopify.shopifyStatus", kind: "protected", current: "—", proposed: "protected", selected: false, diff: null },
                  { label: "Pricing / variants", field: "pricing.variants", kind: "protected", current: "—", proposed: "protected", selected: false, diff: null },
                  { label: "Vendor policy", field: "vendor.policy", kind: "protected", current: "—", proposed: "protected", selected: false, diff: null },
                  { label: "Affiliate destination", field: "affiliate.url", kind: "protected", current: "—", proposed: "protected", selected: false, diff: null },
                  { label: "Existing approved pros/cons", field: "custom.pros_cons", kind: "protected", current: "—", proposed: "protected", selected: false, diff: null },
                ].map((row) => (
                  <tr key={row.field} className="group">
                    <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-200">{row.label}</td>
                    <td className="px-4 py-3 text-sm">
                      {row.selected ? (
                        <span className="text-brand-600 dark:text-brand-400 font-medium">Changed</span>
                      ) : row.kind === "protected" ? (
                        <span className="text-gray-500 dark:text-gray-400">Protected</span>
                      ) : (
                        <span className="text-gray-500 dark:text-gray-400">Unchanged</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {row.kind === "unknown" && row.selected ? (
                        <span className="text-red-600 dark:text-red-400 font-medium">Blocked</span>
                      ) : row.kind === "protected" ? (
                        <span className="text-gray-500 dark:text-gray-400">Enforced</span>
                      ) : row.selected ? (
                        <span className="text-amber-600 dark:text-amber-400">Selected; review required</span>
                      ) : (
                        <span className="text-gray-400 dark:text-gray-500">Preserved</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 max-w-xs truncate">
                      {row.diff?.blockedReason || (row.selected && row.kind === "unknown" ? "Unknown baseline — cannot confirm change" : row.kind === "protected" ? "Not accepted by SEO proposal contract" : "")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table></div>
            {Boolean(preview?.errors?.length) && (
              <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-500/20 dark:bg-red-900/10">
                <p className="text-sm text-red-700 dark:text-red-300 font-medium">Validation Errors</p>
                <ul className="mt-1 text-sm text-red-600 dark:text-red-400 list-disc pl-5 space-y-1">
                  {preview.errors.map((e: any) => (
                    <li key={`${e.field}-${e.code}`}>{e.field}: {e.message}</li>
                  ))}
                </ul>
              </div>
            )}
            {Boolean(preview?.warnings?.length) && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-900/10">
                <p className="text-sm text-amber-700 dark:text-amber-300 font-medium">Validation Warnings</p>
                <ul className="mt-1 text-sm text-amber-600 dark:text-amber-400 list-disc pl-5 space-y-1">
                  {preview.warnings.map((w: any) => (
                    <li key={`${w.field}-${w.code}`}>{w.field}: {w.message}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* H. Proposal preview and export */}
          <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900/60">
            <h4 className="mb-5 text-base font-semibold text-gray-900 dark:text-white">H. Proposal Preview &amp; Export</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Exports contain sufficient information for Codex and the owner to review exact proposed content. Draft review state is distinct from production publication approval. Proposals are not auto-published.
            </p>
            <label className="mb-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={replacementApproved} onChange={e => setReplacementApproved(e.target.checked)} />I explicitly reviewed replacement of selected nonblank SEO metadata (review acknowledgement only).</label>
            <label className="block mb-3 text-sm">Target queries (one per line)<textarea aria-label="Target queries" className={inputClass} value={targetQueries.join("\n")} onChange={e => setTargetQueries(e.target.value.split("\n"))} /></label>
            <label className="block mb-3 text-sm">Search intent<input aria-label="Search intent" className={inputClass} value={searchIntent} onChange={e => setSearchIntent(e.target.value)} /></label>
            {preview?.diffs?.map((diff: any) => <div key={diff.field} className="my-3 grid gap-2 md:grid-cols-2 text-xs"><p>{diff.field} — before ({diff.currentKind})<code className="block whitespace-pre-wrap break-all">{diff.currentValue === null ? "Unknown" : JSON.stringify(diff.currentValue)}</code></p><p>Proposed<code className="block whitespace-pre-wrap break-all">{diff.proposedValue === null ? "Unchanged" : diff.proposedValue}</code></p></div>)}
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={validate}
                disabled={validating || !canPreview || !editing}
                className="rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {validating ? "Validating…" : "Preview & Validate Proposal"}
              </button>
              {!canPreview && (
                <span className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">Enter edit mode and provide resource URL/handle to preview</span>
              )}
              {exportJson && (
                <button
                  type="button"
                  onClick={() => {
                    const blob = new Blob([exportJson], { type: "application/json" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `seo-proposal-${productId}-${new Date().toISOString().slice(0, 10)}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  Export reviewed revision JSON
                </button>
              )}
            </div>
            {preview && (
              <div className="mt-6 rounded-xl border p-4 bg-gray-50 dark:border-gray-800 dark:bg-gray-800/40">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400 mb-2">Validation Result</p>
                <div className="flex items-center gap-3 mb-3">
                  <Badge size="sm" color={preview.valid ? "success" : "error"}>{preview.valid ? "Structurally valid — review only" : "Validation failed — review only"}</Badge>
                  <span className="text-xs text-gray-500">Zero production writes</span>
                  <span className="text-xs text-gray-500">Read-only preview</span>
                </div>
                <div className="overflow-x-auto">
                  <pre className="text-xs font-mono text-gray-600 dark:text-gray-300 overflow-x-auto whitespace-pre-wrap break-all">{JSON.stringify(preview, null, 2)}</pre>
                </div>
              </div>
            )}
            <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
              Export is local to this review session. It is not uploaded automatically and does not trigger any production write.
            </p>
          </section>
        </>
      )}
    </section>
  );
}

const itmart24Url = (url: string) => {
  try { return new URL(url).hostname.replace("www.", "") + new URL(url).pathname; } catch { return url; }
};

const evidenceBadgeColor = (status: string) => {
  switch (status) {
    case "verified": return "success";
    case "historical": return "light";
    case "unverified": return "warning";
    case "conflicting": return "error";
    case "vendor_confirmation_required": return "info";
    default: return "light";
  }
};

const safeHttpsUrl = (value: string) => { try { const u = new URL(value); return u.protocol === "https:" && !u.username && !u.password ? u.href : undefined; } catch { return undefined; } };
