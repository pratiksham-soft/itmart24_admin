import { createHash } from "crypto";
import DOMPurify from "isomorphic-dompurify";

export const SEO_SCHEMA_VERSION = 1;
export const ALLOWED_SEO_FIELDS = ["seo.title", "seo.description", "descriptionHtml"] as const;
export type AllowedSeoField = typeof ALLOWED_SEO_FIELDS[number];
export const PROTECTED_FIELDS = ["id", "shopifyId (identity only)", "handle", "product.title", "vendor", "variants", "price", "inventory", "images", "publicationStatus", "collections", "affiliateDestination", "vendorPolicy", "metafields", "approvedProsCons", "relationships"] as const;
export type SeoFieldState = { kind: "unknown" } | { kind: "empty" } | { kind: "value"; value: string } | { kind: "unchanged" };
export type SeoCurrent = { title: SeoFieldState; description: SeoFieldState; body?: SeoFieldState };
export type SeoProposed = { title?: string; description?: string; bodyHtml?: string | null };
export type SourceReference = {
  sourceId: string; sourceUrl: string; sourceTitle: string; providerIdentity: string; checkedDate: string;
  relevantProductOrEdition: string; applicableRegion: string; claimSupported: string;
  evidenceStatus: "verified" | "historical" | "unverified" | "conflicting" | "vendor_confirmation_required";
  reviewerNotes?: string; knownLimitations?: string;
};
export type SeoProposal = {
  proposalId: string; proposalRevision?: number; schemaVersion: number; resourceType: "product" | "collection";
  resourceId: string; shopifyId?: number | null; existingUrl: string;
  expectedResourceIdentity: { name: string; handle: string };
  baselineSource: string; baselineRetrievedAt: string | null; baselineRevisionOrFingerprint?: string | null;
  currentSeo: SeoCurrent; proposedSeo: SeoProposed; selectedFieldChanges: AllowedSeoField[];
  bodyChangeApproved: boolean; targetQueries: string[]; searchIntent: string;
  historicalPerformance?: Record<string, unknown> | null; factualSources: SourceReference[];
  unknownInformation: string[];
  reviewDecisions: Partial<Record<AllowedSeoField, "approve_replacement" | "pending" | "reject">>;
  proposalStatus: "draft" | "reviewed" | "approved" | "rejected"; exportTimestamp?: string | null;
};
export type FieldDiff = { field: string; currentKind: string; currentValue: string | null; proposedValue: string | null; changed: boolean; blockedReason?: string };
export type PreviewResult = {
  valid: boolean; structurallyValid: boolean;
  errors: Array<{ field: string; code: string; message: string }>;
  warnings: Array<{ field: string; code: string; message: string }>;
  diffs: FieldDiff[]; preservedFields: string[]; rejectedFields: string[];
  bodyRequiresSeparateApproval: boolean; unsafeHtmlDetected: boolean; zeroWrites: boolean;
  proposalFingerprint: string; baselineFingerprint: string;
  baselineVerified: false; factualVerification: "not_independently_verified"; productionReady: false;
  exportClassification: "review_only" | "rejected_review_only";
};
export const hashContent = (value: string) => createHash("sha256").update(value).digest("hex");
export const fail = (message: string, status = 400): never => { throw Object.assign(new Error(message), { status }); };
export const safeId = (v: unknown): string => typeof v === "string" && /^[a-zA-Z0-9_.:-]{1,160}$/.test(v) ? v : fail("Invalid identifier.");
export const revision = (v: unknown): number => typeof v === "number" && Number.isSafeInteger(v) && v >= 0 ? v : fail("An explicit nonnegative revision is required.");
export const object = (v: unknown): Record<string, any> => v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, any> : {};
const canonical = (v: any): any => Array.isArray(v) ? v.map(canonical) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canonical(v[k])])) : v;
export const proposalFingerprint = (v: unknown) => hashContent(JSON.stringify(canonical(v)));
export const baselineFingerprint = (p: SeoProposal) => proposalFingerprint({ resourceType: p.resourceType, resourceId: p.resourceId, shopifyId: p.shopifyId ?? null, existingUrl: p.existingUrl, expectedResourceIdentity: p.expectedResourceIdentity, currentSeo: p.currentSeo });
const MAX_BODY = 50000;
const plain = (v: string) => !/[<>\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(v);
const keys = (o: Record<string, any>, allowed: string[], path: string) => {
  for (const key of Object.keys(o)) if (!allowed.includes(key)) fail(`Unexpected field in ${path}.`);
};
const record = (v: unknown, path: string): Record<string, any> => {
  if (!v || typeof v !== "object" || Array.isArray(v) || ![Object.prototype, null].includes(Object.getPrototypeOf(v))) fail(`${path} must be an object.`);
  return v as Record<string, any>;
};
const str = (v: unknown, path: string, max = 2000, blank = false): string => {
  if (typeof v !== "string" || v.length > max || (!blank && !v.trim())) fail(`${path} must be a ${blank ? "" : "nonblank "}string of at most ${max} characters.`);
  return v as string;
};
const date = (v: unknown, path: string) => {
  const s = str(v, path, 40);
  if (!/^\d{4}-\d\d-\d\d(?:T\d\d:\d\d:\d\d(?:\.\d{1,3})?Z)?$/.test(s) || !Number.isFinite(Date.parse(s)) || new Date(s).toISOString().slice(0,10) !== s.slice(0,10)) fail(`${path} must be an ISO UTC date or timestamp.`);
};
const url = (v: unknown, path: string): URL => {
  try { const u = new URL(str(v, path, 2000)); if (u.protocol !== "https:" || u.username || u.password) fail("Invalid URL."); return u; }
  catch { return fail(`${path} must be an HTTPS URL without credentials.`); }
};
const stringArray = (v: unknown, path: string, max = 100) => {
  if (!Array.isArray(v) || v.length > max) fail(`${path} must be an array of at most ${max} strings.`);
  (v as unknown[]).forEach(item => str(item, path));
};
const state = (v: unknown, path: string): SeoFieldState => {
  const s = record(v, path);
  keys(s, s.kind === "value" ? ["kind", "value"] : ["kind"], path);
  if (s.kind === "value") { str(s.value, `${path}.value`, MAX_BODY, true); if (s.value === "") fail("Use the empty state for a known empty string."); return s as SeoFieldState; }
  if (!["unknown", "empty", "unchanged"].includes(s.kind)) fail(`${path} has an unrecognized baseline state. Replacements belong in proposedSeo and reviewDecisions.`);
  return s as SeoFieldState;
};

// Installed DOMPurify/jsdom parses HTML and URLs. Never silently substitute cleaned
// HTML for reviewed text: reject unsafe content and require a new exact diff.
export function unsafeSeoHtml(html: string): boolean {
  // An inert leading paragraph keeps fragment-only scripts in the body parser.
  DOMPurify.sanitize(`<p></p>${html}`, {
    ALLOWED_TAGS: ["body", "p", "br", "h2", "h3", "h4", "ul", "ol", "li", "strong", "em", "b", "i", "a", "table", "thead", "tbody", "tr", "th", "td", "caption", "blockquote"],
    ALLOWED_ATTR: ["href", "title", "scope", "colspan", "rowspan"], ALLOW_DATA_ATTR: false, ALLOW_ARIA_ATTR: false,
    ADD_URI_SAFE_ATTR: ["scope", "colspan", "rowspan"],
    ALLOWED_URI_REGEXP: /^(?:https:\/\/|\/(?!\/)|#)/i,
  });
  return DOMPurify.removed.some(item => Boolean(item && ("element" in item || "attribute" in item)));
}

/** Structural preview only. Caller-owned currentProduct context is never proof of
 * freshness. The HTTP route passes no client product record. No network or writes. */
export function validateSeoProposal(input: unknown, currentProduct: Record<string, any> = {}, actorRole = ""): PreviewResult {
  if (!["admin", "superadmin", "owner", "editor", "moderator"].includes(actorRole.toLowerCase().replace(/[ _-]/g, ""))) fail("You do not have permission to preview SEO proposals.", 403);
  let encoded: string;
  try { encoded = JSON.stringify(input); } catch { return fail("Proposal must be bounded JSON."); }
  if (!encoded || Buffer.byteLength(encoded) > 100000) fail("Proposal exceeds the 100 KB preview limit.", 413);
  const p = record(input, "proposal") as SeoProposal;
  keys(p, ["proposalId", "proposalRevision", "schemaVersion", "resourceType", "resourceId", "shopifyId", "existingUrl", "expectedResourceIdentity", "baselineSource", "baselineRetrievedAt", "baselineRevisionOrFingerprint", "currentSeo", "proposedSeo", "selectedFieldChanges", "bodyChangeApproved", "targetQueries", "searchIntent", "historicalPerformance", "factualSources", "unknownInformation", "reviewDecisions", "proposalStatus", "exportTimestamp"], "proposal");
  safeId(p.proposalId); safeId(p.resourceId);
  if (p.proposalRevision !== undefined) revision(p.proposalRevision);
  if (p.schemaVersion !== SEO_SCHEMA_VERSION) fail(`Unsupported schema version. Expected ${SEO_SCHEMA_VERSION}.`);
  if (!["product", "collection"].includes(p.resourceType)) fail("resourceType must be product or collection.");
  if (p.shopifyId !== undefined && p.shopifyId !== null && (!Number.isSafeInteger(p.shopifyId) || p.shopifyId <= 0)) fail("shopifyId must be a positive integer or null.");
  const identity = record(p.expectedResourceIdentity, "expectedResourceIdentity");
  keys(identity, ["name", "handle"], "expectedResourceIdentity"); str(identity.name, "identity.name", 500); str(identity.handle, "identity.handle", 200);
  const existing = url(p.existingUrl, "existingUrl");
  if (existing.hostname !== "itmart24.com" || existing.port || existing.search || existing.hash || existing.pathname !== `/${p.resourceType === "product" ? "products" : "collections"}/${identity.handle}`) fail("Resource URL, type and expected handle must agree on itmart24.com.");
  str(p.baselineSource, "baselineSource");
  if (p.baselineRetrievedAt !== null) date(p.baselineRetrievedAt, "baselineRetrievedAt");
  if (p.baselineRevisionOrFingerprint != null) {
    const token = str(p.baselineRevisionOrFingerprint, "baselineRevisionOrFingerprint", 200);
    if (token.startsWith("updatedAt:")) date(token.slice(10), "baseline revision");
    else if (!/^sha256:[a-f0-9]{64}$/.test(token)) fail("Baseline token must be sha256:<canonical baseline hash> or updatedAt:<ISO UTC timestamp>.");
  }
  if (p.exportTimestamp != null) date(p.exportTimestamp, "exportTimestamp");
  const current = record(p.currentSeo, "currentSeo"); keys(current, ["title", "description", "body"], "currentSeo");
  state(current.title, "currentSeo.title"); state(current.description, "currentSeo.description"); if (current.body !== undefined) state(current.body, "currentSeo.body");
  const proposed = record(p.proposedSeo, "proposedSeo"); keys(proposed, ["title", "description", "bodyHtml"], "proposedSeo");
  for (const f of ["title", "description"]) if (proposed[f] !== undefined) str(proposed[f], `proposedSeo.${f}`, 2000, true);
  if (proposed.bodyHtml !== undefined && proposed.bodyHtml !== null) str(proposed.bodyHtml, "proposedSeo.bodyHtml", MAX_BODY, true);
  if (!Array.isArray(p.selectedFieldChanges) || p.selectedFieldChanges.some(f => !ALLOWED_SEO_FIELDS.includes(f)) || new Set(p.selectedFieldChanges).size !== p.selectedFieldChanges.length) fail("selectedFieldChanges must contain unique allowlisted fields only.");
  if (typeof p.bodyChangeApproved !== "boolean") fail("bodyChangeApproved must be Boolean.");
  stringArray(p.targetQueries, "targetQueries"); str(p.searchIntent, "searchIntent", 2000, true); stringArray(p.unknownInformation, "unknownInformation");
  const decisions = record(p.reviewDecisions, "reviewDecisions"); keys(decisions, [...ALLOWED_SEO_FIELDS], "reviewDecisions");
  for (const v of Object.values(decisions)) if (!["approve_replacement", "pending", "reject"].includes(v as string)) fail("Unrecognized reviewer decision.");
  if (!["draft", "reviewed", "approved", "rejected"].includes(p.proposalStatus)) fail("Unrecognized proposalStatus.");
  if (p.historicalPerformance != null) {
    const h = record(p.historicalPerformance, "historicalPerformance"); keys(h, ["scope", "period", "source", "clicks", "impressions", "ctr", "averagePosition"], "historicalPerformance");
    for (const k of ["scope", "period", "source"]) str(h[k], `historicalPerformance.${k}`);
    if (!["page", "query-page"].includes(h.scope)) fail("Metric scope must be page or query-page.");
    for (const k of ["clicks", "impressions", "ctr", "averagePosition"]) if (h[k] !== null && (typeof h[k] !== "number" || !Number.isFinite(h[k]) || h[k] < 0)) fail("Metrics must be nonnegative numbers or null.");
  }
  if (!Array.isArray(p.factualSources) || p.factualSources.length > 100) fail("factualSources must be a bounded array.");
  const ids = new Set<string>();
  for (const value of p.factualSources) {
    const s = record(value, "source");
    keys(s, ["sourceId", "sourceUrl", "sourceTitle", "providerIdentity", "checkedDate", "relevantProductOrEdition", "applicableRegion", "claimSupported", "evidenceStatus", "reviewerNotes", "knownLimitations"], "source");
    safeId(s.sourceId); if (ids.has(s.sourceId)) fail("Source IDs must be unique."); ids.add(s.sourceId);
    url(s.sourceUrl, "sourceUrl"); date(s.checkedDate, "checkedDate");
    for (const k of ["sourceTitle", "providerIdentity", "relevantProductOrEdition", "applicableRegion", "claimSupported"]) str(s[k], `source.${k}`);
    for (const k of ["reviewerNotes", "knownLimitations"]) if (s[k] !== undefined) str(s[k], `source.${k}`, 2000, true);
    if (!["verified", "historical", "unverified", "conflicting", "vendor_confirmation_required"].includes(s.evidenceStatus)) fail("Unrecognized evidenceStatus.");
  }
  const errors: PreviewResult["errors"] = [], warnings: PreviewResult["warnings"] = [], diffs: FieldDiff[] = [];
  const add = (field: string, code: string, message: string) => errors.push({ field, code, message });
  const fingerprint = baselineFingerprint(p);
  if (p.baselineRevisionOrFingerprint?.startsWith("sha256:") && p.baselineRevisionOrFingerprint !== `sha256:${fingerprint}`) add("baselineRevisionOrFingerprint", "baseline_fingerprint_mismatch", "The baseline fingerprint does not match the supplied baseline.");
  if (currentProduct.id !== undefined && currentProduct.id !== p.resourceId) add("resourceId", "resource_mismatch", "Resource ID differs from caller-owned context.");
  const linked = currentProduct.shopify?.identifiers?.productId ?? currentProduct.shopify?.productId;
  if (linked != null && p.shopifyId !== Number(linked)) add("shopifyId", "incorrect_shopify_id", "Shopify linkage differs from caller-owned context.");
  for (const [value, expected] of [[currentProduct.shopify?.identifiers?.handle, identity.handle], [currentProduct.shopify?.product?.title, identity.name]]) {
    if (typeof value === "string" && value !== expected) add("expectedResourceIdentity", "identity_mismatch", "Identity differs from caller-owned context.");
  }
  const observedRevision = currentProduct.shopify?.updatedAt;
  if (typeof observedRevision === "string" && p.baselineRevisionOrFingerprint?.startsWith("updatedAt:") && p.baselineRevisionOrFingerprint !== `updatedAt:${observedRevision}`) add("baselineRevisionOrFingerprint", "stale_baseline", "Expected revision differs from caller-owned context. Refresh the baseline.");
  let unsafeHtmlDetected = false;
  if (typeof proposed.bodyHtml === "string" && unsafeSeoHtml(proposed.bodyHtml)) { unsafeHtmlDetected = true; add("descriptionHtml", "dangerous_html", "Body HTML contains unsupported tags, attributes or unsafe URLs. Edit the source and review the exact diff again."); }
  const mapping = [["seo.title", "title", "title"], ["seo.description", "description", "description"], ["descriptionHtml", "body", "bodyHtml"]] as const;
  for (const [field, beforeKey, afterKey] of mapping) {
    const before = current[beforeKey] ?? { kind: "unknown" };
    const beforeValue = before.kind === "empty" ? "" : before.kind === "value" ? before.value : null;
    const after = proposed[afterKey] ?? null;
    const selected = p.selectedFieldChanges.includes(field), start = errors.length;
    if (!selected && after !== null) add(field, "unselected_proposal", "Omit proposed values for unselected fields.");
    if (selected) {
      if (beforeValue === null) add(field, "unknown_baseline", "Unknown or unchanged state is not an exact current baseline.");
      if (typeof after !== "string" || !after.trim()) add(field, "empty_proposed_value", "A selected change requires nonblank text; null never clears a field.");
      if (field !== "descriptionHtml" && typeof after === "string" && !plain(after)) add(field, "unsafe_metadata", "Use plain text without markup or control characters.");
      if (field === "descriptionHtml" && p.bodyChangeApproved !== true) add(field, "body_requires_separate_approval", "Body replacement requires separate explicit approval.");
      if (field !== "descriptionHtml" && before.kind === "value" && after !== beforeValue && decisions[field] !== "approve_replacement") add(field, "replacement_review_required", "Explicitly acknowledge replacement of existing nonblank metadata.");
      if (decisions[field] === "reject" || p.proposalStatus === "rejected") add(field, "review_rejected", "This change was rejected by the reviewer.");
      const advisory = field === "seo.title" ? 120 : field === "seo.description" ? 160 : MAX_BODY;
      if (typeof after === "string" && after.length > advisory) warnings.push({ field, code: "length_guidance", message: `Proposed text exceeds the ${advisory}-character guidance; no text was truncated.` });
      if (field === "seo.title" && typeof after === "string" && /(?:[,|:\-]|\s(?:and|or|the|of|for|in|to|by|with|from))\s*$/i.test(after)) warnings.push({ field, code: "incomplete_title", message: "Title may end with an incomplete fragment." });
      if (after === beforeValue) warnings.push({ field, code: "unchanged", message: "The exact value is unchanged." });
    }
    diffs.push({ field, currentKind: before.kind, currentValue: beforeValue, proposedValue: selected ? after : null, changed: selected && beforeValue !== null && after !== null && after !== beforeValue, ...(errors.length > start ? { blockedReason: errors.slice(start).map(e => e.message).join(" ") } : {}) });
  }
  warnings.push({ field: "baseline", code: "unverified_baseline", message: "Input values, dates, revisions and reviewer flags are self-reported. No live Shopify baseline or factual verification was performed." });
  if (!p.factualSources.length) warnings.push({ field: "factualSources", code: "missing_factual_evidence", message: "No factual source references provided." });
  if (p.unknownInformation.length) warnings.push({ field: "unknownInformation", code: "unresolved_facts", message: "Unresolved facts require review before publication." });
  return { valid: errors.length === 0, structurallyValid: true, errors, warnings, diffs,
    preservedFields: [...PROTECTED_FIELDS, ...ALLOWED_SEO_FIELDS.filter(f => !p.selectedFieldChanges.includes(f))], rejectedFields: [...new Set(errors.map(e => e.field))],
    bodyRequiresSeparateApproval: p.selectedFieldChanges.includes("descriptionHtml"), unsafeHtmlDetected, zeroWrites: true,
    proposalFingerprint: proposalFingerprint(p), baselineFingerprint: fingerprint,
    baselineVerified: false, factualVerification: "not_independently_verified", productionReady: false,
    exportClassification: errors.length ? "rejected_review_only" : "review_only" };
}
