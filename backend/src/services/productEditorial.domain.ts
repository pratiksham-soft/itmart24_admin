import { createHash } from "crypto";

export const object = (value: unknown): Record<string, any> => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, any> : {};
export const clean = <T>(value: T): T => {
  if (Array.isArray(value)) return value.filter(v => v !== undefined).map(clean) as T;
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined).map(([k, v]) => [k, clean(v)])) as T;
  }
  return value;
};
const canonical = (value: unknown): unknown => Array.isArray(value) ? value.map(canonical) : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).filter(([, v]) => v !== undefined).map(([k, v]) => [k, canonical(v)])) : value;
export const hashContent = (value: string) => createHash("sha256").update(value).digest("hex");
export const hashObject = (value: unknown) => hashContent(JSON.stringify(canonical(value)));
export function fail(message: string, status = 400): never { throw Object.assign(new Error(message), { status }); }
export const revision = (value: unknown): number => typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : fail("An explicit nonnegative expected revision is required.");
export const safeId = (value: unknown): string => typeof value === "string" && /^[a-zA-Z0-9_.:-]{1,160}$/.test(value) ? value : fail("Invalid identifier.");
export type Evidence = { title: string; excerpt: string; url?: string; origin?: "vendor" | "official" | "admin"; fetchedAt?: string };
export type Point = {
  id: string; kind: "pro" | "con"; text: string; sourceIds: string[]; excerpt: string; appliesTo?: string;
  evidenceStatus: "verified" | "needs_verification" | "excluded"; reviewedBy?: number; reviewedAt?: string;
};
export type Draft = { revision: number; pros: Point[]; cons: Point[]; evidence: Record<string, Evidence>; unresolvedQuestions: string[]; internalNotes?: string; inputFingerprint?: string; updatedAt: string };
export type Proposal = { proposalId: string; baseRevision: number; inputFingerprint: string; pros: Point[]; cons: Point[]; evidence: Record<string, Evidence>; unresolvedQuestions: string[]; outcome: string; model: string; createdAt: string; accepted: boolean; rejected?: boolean; outdated?: boolean };
export type Snapshot = { shopifyProductId: number; type: string; value: string; compareDigest: string | null; status: string; onlineStoreUrl: string | null; exists: boolean; retrievedAt: string };
export type Publication = { revision: number; pros: Point[]; cons: Point[]; contentHash: string; serializedPayload: string; approverId: number; approverName: string; approvedAt: string; shopifyMetafieldType: string; attemptId: string };
export type Attempt = { attemptId: string; idempotencyKey: string; productId: string; shopifyProductId: number; revision: number; contentHash: string; serializedPayload: string; type: string; baseline: Snapshot; state: "pending" | "succeeded" | "failed" | "uncertain" | "conflict"; actorId: number; actorName: string; pros: Point[]; cons: Point[]; createdAt: string; updatedAt: string; error?: string; leaseOwner?: string; leaseExpiresAt?: string };
export type Job = { jobId: string; productId: string; inputFingerprint: string; baseRevision: number; inputSnapshot: Record<string, any>; environment: string; status: "queued" | "running" | "succeeded" | "failed" | "outdated"; attemptCount: number; maxAttempts: number; createdAt: string; updatedAt: string; nextAttemptAt?: string; leaseOwner?: string; leaseExpiresAt?: string; error?: string; proposalId?: string; outcome?: string };

export function productFacts(product: Record<string, any>) {
  const vendor = object(product.vendor), basic = object(vendor.basic), shopify = object(product.shopify);
  const p = object(shopify.product || product.product);
  const rawFeatures = vendor.features || basic.features || p.features || [];
  const features = Array.isArray(rawFeatures) ? rawFeatures.slice(0, 30).map(f => typeof f === "string" ? { name: f.slice(0, 200), description: "" } : { name: String(object(f).name || object(f).title || "").slice(0, 200), description: String(object(f).description || "").slice(0, 1200) }) : [];
  const rawPricing = object(vendor.productPlanPricing || vendor.pricing);
  const pricing = clean({ selectedPlan: rawPricing.selectedPlan, price: rawPricing.price, plans: Array.isArray(rawPricing.plans) ? rawPricing.plans.slice(0, 20).map(v => { const plan = object(v); return clean(Object.fromEntries(["name", "price", "introPrice", "introTerm", "renewalPrice", "renewalTerm", "billingCycle", "features"].filter(key => plan[key] !== undefined).map(key => [key, typeof plan[key] === "string" ? plan[key].slice(0, 1200) : Array.isArray(plan[key]) ? plan[key].slice(0, 20).map((f: unknown) => String(f).slice(0, 200)) : typeof plan[key] === "number" ? plan[key] : null]))); }) : [] });
  return clean({
    productName: String(basic.productName || p.title || "").slice(0, 200), description: String(basic.description || p.descriptionHtml || p.body_html || "").slice(0, 12000),
    category: basic.category || p.category || "", features,
    pricing, supportInfo: object(vendor.support || basic.support),
    platforms: vendor.platforms || basic.platforms || [], integrations: vendor.integrations || basic.integrations || [],
    officialLinks: [...new Set([basic.demoLink, basic.website, basic.officialUrl, ...(Array.isArray(basic.officialLinks) ? basic.officialLinks : [])].filter(v => typeof v === "string" && v.length < 2048))].slice(0, 3),
  });
}
export const normalizeFingerprint = (product: Record<string, any>) => hashObject(productFacts(product));
export const isEligible = (product: Record<string, any>) => { const facts = productFacts(product); return !!facts.productName.trim() && (facts.description.trim().length >= 40 || facts.officialLinks.length > 0); };
export function resolveShopifyProductId(product: Record<string, any>): number | null {
  const s = object(product.shopify), identifiers = object(s.identifiers);
  for (const v of [identifiers.productId, s.productId, product.shopifyProductId, identifiers.graphqlId, object(s.product).id]) {
    const n = Number(String(v ?? "").split("/").pop()); if (Number.isSafeInteger(n) && n > 0) return n;
  }
  return null;
}
const text = (v: unknown, max: number, required = false): string => {
  if (v === undefined && !required) return "";
  if (typeof v !== "string" || v.length > max || (required && !v.trim())) return fail(`Expected ${required ? "nonempty " : ""}text of at most ${max} characters.`);
  if (/[<>\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(v)) return fail("Use plain text without markup or control characters.");
  return v.trim();
};
export function validateDraft(raw: unknown): Draft {
  const b = object(raw); if (Buffer.byteLength(JSON.stringify(b)) > 150000) fail("Draft is too large.", 413);
  const ev = object(b.evidence); if (Object.keys(ev).length > 50) fail("Too many evidence records.");
  const evidence: Record<string, Evidence> = Object.create(null);
  for (const [id, v] of Object.entries(ev)) {
    safeId(id); const s = object(v);
    const url = s.url ? String(s.url) : undefined;
    if (url) { let u: URL; try { u = new URL(url); } catch { return fail("Invalid source URL."); } if (!["http:", "https:"].includes(u.protocol) || u.username || u.password || url.length > 2048) fail("Use a public HTTP/HTTPS source URL without credentials."); }
    evidence[id] = clean({ title: text(s.title, 200, true), excerpt: text(s.excerpt, 6000, true), url, origin: s.origin === "official" || s.origin === "vendor" ? s.origin : "admin", fetchedAt: typeof s.fetchedAt === "string" ? s.fetchedAt.slice(0, 40) : undefined });
  }
  const ids = new Set<string>();
  const points = (value: unknown, kind: "pro" | "con"): Point[] => {
    if (!Array.isArray(value) || value.length > 20) return fail("Each list must contain at most 20 points.");
    return value.map(v => {
      const p = object(v), id = safeId(p.id); if (ids.has(id)) fail("Point IDs must be unique."); ids.add(id);
      if (!Array.isArray(p.sourceIds) || p.sourceIds.length > 10 || p.sourceIds.some((s: unknown) => typeof s !== "string" || !Object.prototype.hasOwnProperty.call(evidence, s))) fail("Every source reference must identify an existing evidence record.");
      return clean({ id, kind, text: text(p.text, 500, true), sourceIds: [...new Set(p.sourceIds)] as string[], excerpt: text(p.excerpt, 600), appliesTo: text(p.appliesTo, 150), evidenceStatus: p.evidenceStatus === "verified" || p.evidenceStatus === "excluded" ? p.evidenceStatus : "needs_verification" });
    });
  };
  if (!Array.isArray(b.unresolvedQuestions) || b.unresolvedQuestions.length > 10) fail("Use at most 10 unresolved questions.");
  return { revision: revision(b.expectedRevision ?? b.revision), pros: points(b.pros, "pro"), cons: points(b.cons, "con"), evidence, unresolvedQuestions: b.unresolvedQuestions.map((q: unknown) => text(q, 500, true)), internalNotes: text(b.internalNotes, 2000), updatedAt: new Date().toISOString() };
}
export function pointSignature(point: Point, evidence: Record<string, Evidence>) {
  return hashObject({ kind: point.kind, text: point.text, excerpt: point.excerpt, appliesTo: point.appliesTo || "", sources: [...point.sourceIds].sort().map(id => [id, evidence[id]]) });
}
export function stampReviews(next: Draft, previous: Draft | null, actorId: number): Draft {
  const old = new Map([...(previous?.pros || []), ...(previous?.cons || [])].map(p => [p.id, p]));
  const points = (list: Point[]) => list.map(p => {
    const before = old.get(p.id), unchanged = before && pointSignature(before, previous!.evidence) === pointSignature(p, next.evidence);
    if (p.evidenceStatus === "verified") {
      if (!p.sourceIds.length || !p.excerpt.trim()) fail("Verified points require supporting evidence and an explanation.");
      // Changed previously verified claims require a separate save before re-review.
      if (before?.evidenceStatus === "verified" && !unchanged) return { ...p, evidenceStatus: "needs_verification" as const };
      return { ...p, reviewedBy: unchanged && before?.reviewedBy ? before.reviewedBy : actorId, reviewedAt: unchanged && before?.reviewedAt ? before.reviewedAt : new Date().toISOString() };
    }
    return p;
  });
  return { ...next, pros: points(next.pros), cons: points(next.cons) };
}
export function publishable(draft: Draft, allowSingleList: boolean) {
  const pros = draft.pros.filter(p => p.evidenceStatus !== "excluded"), cons = draft.cons.filter(p => p.evidenceStatus !== "excluded");
  const included = [...pros, ...cons];
  if (!included.length) fail("Include at least one reviewed statement.");
  if (included.some(p => p.evidenceStatus !== "verified" || !p.reviewedBy || !p.reviewedAt || !p.excerpt || !p.sourceIds.length || p.sourceIds.some(id => !draft.evidence[id]?.excerpt))) fail("Review every included statement and its supporting evidence before publishing.");
  if (draft.unresolvedQuestions.length) fail("Resolve the outstanding research questions before publishing.");
  if ((!pros.length || !cons.length) && !allowSingleList) fail("Confirm the editorial decision to publish only one list.");
  return { pros, cons };
}
export const serializeProsConsForShopify = (pros: Array<{ text: string }>, cons: Array<{ text: string }>) => [pros.length ? `Pros\n${pros.map(p => `• ${p.text}`).join("\n")}` : "", cons.length ? `Cons\n${cons.map(p => `• ${p.text}`).join("\n")}` : ""].filter(Boolean).join("\n\n");
