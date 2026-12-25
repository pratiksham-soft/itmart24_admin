import { randomUUID } from "crypto";
import { firestore } from "../config/firebaseAdmin";
import { Attempt, Draft, Job, Proposal, Publication, Snapshot, clean, fail, hashObject, normalizeFingerprint, productFacts, stampReviews } from "./productEditorial.domain";
export * from "./productEditorial.domain";
export const environment = () => String(process.env.APP_ENV || process.env.NODE_ENV || "development");
export const rootRef = (id: string) => firestore.collection("productEditorial").doc(id);
const sub = (id: string, name: string, key = "current") => rootRef(id).collection(name).doc(key);
export const jobsRef = () => firestore.collection("_productEditorialJobs");
const now = () => new Date().toISOString();
const data = <T>(doc: FirebaseFirestore.DocumentSnapshot) => doc.exists ? doc.data() as T : null;
export const getEditorialRecord = async (id: string) => data<Record<string, any>>(await rootRef(id).get());
export async function captureInitialSnapshot(id: string, snapshot: Snapshot) {
  await firestore.runTransaction(async tx => {
    const root = await tx.get(rootRef(id));
    if (!root.data()?.initialShopifySnapshot) tx.set(rootRef(id), { initialShopifySnapshot: snapshot }, { merge: true });
  });
}
export const getEditorialDraft = async (id: string) => {
  const draft = data<Draft>(await sub(id, "draft").get()); if (!draft) return null;
  const normalize = (list: import("./productEditorial.domain").Point[], kind: "pro" | "con") => (list || []).map((p, i) => clean({ ...p, id: p.id || `${kind}-${i}`, kind, text: p.text || "", sourceIds: p.sourceIds || [], excerpt: p.excerpt || "", evidenceStatus: p.evidenceStatus === "excluded" ? "excluded" as const : p.evidenceStatus === "verified" && p.reviewedBy && p.reviewedAt ? "verified" as const : "needs_verification" as const }));
  return { ...draft, pros: normalize(draft.pros, "pro"), cons: normalize(draft.cons, "con"), evidence: draft.evidence || {}, unresolvedQuestions: draft.unresolvedQuestions || [] };
};
export const getEditorialPublished = async (id: string) => data<Publication>(await sub(id, "published").get());
export const getEditorialJob = async (id: string, jobId: string) => { const job = data<Job>(await jobsRef().doc(jobId).get()); return job?.productId === id && job.environment === environment() ? job : null; };
export const getEditorialGenerationProposals = async (id: string) => (await rootRef(id).collection("proposals").orderBy("createdAt", "desc").limit(10).get()).docs.map(d => d.data() as Proposal).filter(p => !p.accepted && !p.rejected);
const history = (tx: FirebaseFirestore.Transaction, id: string, action: string, actorId?: number, details: Record<string, unknown> = {}) => tx.set(rootRef(id).collection("history").doc(), clean({ action, actorId, details, timestamp: now() }));

export async function saveEditorialDraft(id: string, draft: Draft, expectedRevision: number, actorId: number) {
  return firestore.runTransaction(async tx => {
    const [doc, root, product] = await Promise.all([tx.get(sub(id, "draft")), tx.get(rootRef(id)), tx.get(firestore.collection("products").doc(id))]);
    if (!product.exists) fail("Product not found.", 404);
    const previous = data<Draft>(doc);
    if ((previous?.revision || 0) !== expectedRevision) fail("Another admin saved a newer revision. Your local work has been retained.", 409);
    if (root.data()?.activePublication) fail("Complete or reconcile the current publication before saving another revision.", 409);
    for (const [key, source] of Object.entries(draft.evidence)) {
      const original = previous?.evidence[key];
      if (!original || hashObject(source) !== hashObject(original)) draft.evidence[key] = { title: source.title, excerpt: source.excerpt, ...(source.url ? { url: source.url } : {}), origin: "admin" };
    }
    const fingerprint = normalizeFingerprint(product.data()!);
    const next = clean(stampReviews({ ...draft, revision: expectedRevision + 1, inputFingerprint: fingerprint, updatedAt: now() }, previous, actorId));
    if (previous?.inputFingerprint && previous.inputFingerprint !== fingerprint) {
      const reset = (p: import("./productEditorial.domain").Point) => p.evidenceStatus === "excluded" ? p : clean({ ...p, evidenceStatus: "needs_verification" as const, reviewedBy: undefined, reviewedAt: undefined });
      next.pros = next.pros.map(reset); next.cons = next.cons.map(reset);
    }
    tx.set(sub(id, "draft"), next);
    // Shared roots owned by the body workflow retain its version/guard contract.
    tx.set(rootRef(id), { productId: id, schemaVersion: root.data()?.schemaVersion === 1 ? 1 : 2, updatedAt: now() }, { merge: true });
    history(tx, id, "saved", actorId, { revision: next.revision }); return next;
  });
}
export async function acceptEditorialGenerationProposal(id: string, proposalId: string, expectedRevision: number, actorId: number) {
  return firestore.runTransaction(async tx => {
    const ref = sub(id, "proposals", proposalId);
    const [proposalDoc, draftDoc, product, root] = await Promise.all([tx.get(ref), tx.get(sub(id, "draft")), tx.get(firestore.collection("products").doc(id)), tx.get(rootRef(id))]);
    const proposal = data<Proposal>(proposalDoc), draft = data<Draft>(draftDoc);
    if (!proposal || !product.exists) fail("Proposal or product not found.", 404);
    if (proposal.accepted || proposal.rejected || proposal.outdated || proposal.baseRevision !== expectedRevision || (draft?.revision || 0) !== expectedRevision || proposal.inputFingerprint !== normalizeFingerprint(product.data()!)) fail("The proposal's saved facts or base revision changed. Prepare another proposal.", 409);
    if (root.data()?.activePublication) fail("Finish the current publication first.", 409);
    const next: Draft = clean({ revision: expectedRevision + 1, pros: proposal.pros, cons: proposal.cons, evidence: proposal.evidence, unresolvedQuestions: proposal.unresolvedQuestions, inputFingerprint: proposal.inputFingerprint, updatedAt: now() });
    tx.set(sub(id, "draft"), next); tx.update(ref, { accepted: true, acceptedBy: actorId });
    tx.set(rootRef(id), { productId: id, schemaVersion: root.data()?.schemaVersion === 1 ? 1 : 2, updatedAt: now() }, { merge: true });
    history(tx, id, "proposal_accepted", actorId, { proposalId, revision: next.revision }); return next;
  });
}
export async function rejectProposal(id: string, proposalId: string, actorId: number) {
  await firestore.runTransaction(async tx => {
    const ref = sub(id, "proposals", proposalId), doc = await tx.get(ref);
    if (!doc.exists) fail("Proposal not found.", 404);
    if (doc.data()?.accepted) fail("This proposal has already been accepted.", 409);
    tx.update(ref, { rejected: true }); history(tx, id, "proposal_rejected", actorId, { proposalId });
  });
}
export async function getEditorialHistory(id: string, limit = 30, afterId?: string) {
  let query = rootRef(id).collection("history").orderBy("timestamp", "desc").limit(limit);
  if (afterId) { const last = await rootRef(id).collection("history").doc(afterId).get(); if (last.exists) query = query.startAfter(last); }
  const docs = (await query.get()).docs;
  return { entries: docs.map(d => ({ id: d.id, ...d.data() })), lastId: docs.length === limit ? docs[docs.length - 1].id : undefined };
}
export async function enqueueGeneration(id: string, product: Record<string, any>, requestId = "initial", automatic = false) {
  const fp = normalizeFingerprint(product);
  return firestore.runTransaction(async tx => {
    const root = await tx.get(rootRef(id)), draft = data<Draft>(await tx.get(sub(id, "draft")));
    if (automatic && (draft || root.data()?.automaticQueued || root.data()?.latestJobId)) return null;
    const jobId = hashObject({ environment: environment(), id, fp, base: draft?.revision || 0, requestId });
    const ref = jobsRef().doc(jobId), old = data<Job>(await tx.get(ref));
    if (old) return old;
    if (root.data()?.lastGenerationAt && Date.now() - Date.parse(root.data()!.lastGenerationAt) < 60000) fail("Please wait a minute before preparing another proposal.", 429);
    const job: Job = clean({ jobId, productId: id, inputFingerprint: fp, baseRevision: draft?.revision || 0, inputSnapshot: { facts: productFacts(product) }, environment: environment(), status: "queued", attemptCount: 0, maxAttempts: 5, createdAt: now(), updatedAt: now() });
    tx.set(ref, job);
    tx.set(rootRef(id), { productId: id, schemaVersion: root.data()?.schemaVersion === 1 ? 1 : 2, latestJobId: jobId, lastGenerationAt: now(), ...(automatic ? { automaticQueued: true } : {}), updatedAt: now() }, { merge: true });
    return job;
  });
}
export async function claimJob(jobId: string, owner: string): Promise<Job | null> {
  return firestore.runTransaction(async tx => {
    const ref = jobsRef().doc(jobId), job = data<Job>(await tx.get(ref));
    if (!job || job.environment !== environment() || !["queued", "running"].includes(job.status) || (job.nextAttemptAt && Date.parse(job.nextAttemptAt) > Date.now()) || (job.status === "running" && Date.parse(job.leaseExpiresAt || "") > Date.now())) return null;
    if (job.attemptCount >= job.maxAttempts) { tx.update(ref, { status: "failed", updatedAt: now(), error: "Retry limit reached." }); return null; }
    const budgetRef = firestore.collection("_productEditorialWorker").doc(`${environment()}-${now().slice(0, 10)}`), budget = await tx.get(budgetRef);
    if ((budget.data()?.used || 0) >= Number(process.env.PROS_CONS_DAILY_LIMIT || 100)) return null;
    const next: Job = { ...job, status: "running", attemptCount: job.attemptCount + 1, leaseOwner: owner, leaseExpiresAt: new Date(Date.now() + 180000).toISOString(), updatedAt: now() };
    tx.set(ref, next); tx.set(budgetRef, { used: (budget.data()?.used || 0) + 1 }); return next;
  });
}
export async function renewJob(jobId: string, owner: string) {
  return firestore.runTransaction(async tx => {
    const ref = jobsRef().doc(jobId), job = data<Job>(await tx.get(ref));
    if (!job || job.status !== "running" || job.leaseOwner !== owner || Date.parse(job.leaseExpiresAt || "") <= Date.now()) return false;
    tx.update(ref, { leaseExpiresAt: new Date(Date.now() + 180000).toISOString() }); return true;
  });
}
export async function completeJob(job: Job, proposal: Proposal) {
  return firestore.runTransaction(async tx => {
    const ref = jobsRef().doc(job.jobId), current = data<Job>(await tx.get(ref));
    const [product, draft] = await Promise.all([tx.get(firestore.collection("products").doc(job.productId)), tx.get(sub(job.productId, "draft"))]);
    if (!current || current.status !== "running" || current.leaseOwner !== job.leaseOwner || Date.parse(current.leaseExpiresAt || "") <= Date.now()) fail("Generation lease expired.", 409);
    const outdated = !product.exists || normalizeFingerprint(product.data()!) !== job.inputFingerprint || (draft.data()?.revision || 0) !== job.baseRevision;
    tx.set(sub(job.productId, "proposals", proposal.proposalId), clean({ ...proposal, outdated }));
    tx.update(ref, { status: outdated ? "outdated" : "succeeded", proposalId: proposal.proposalId, outcome: proposal.outcome, updatedAt: now(), leaseOwner: null, leaseExpiresAt: null });
    history(tx, job.productId, "generated", undefined, { jobId: job.jobId, proposalId: proposal.proposalId, outdated });
  });
}
export async function failJob(job: Job, error: string, retryable: boolean) {
  await firestore.runTransaction(async tx => {
    const ref = jobsRef().doc(job.jobId), current = data<Job>(await tx.get(ref));
    if (!current || current.status !== "running" || current.leaseOwner !== job.leaseOwner) return;
    const retry = retryable && current.attemptCount < current.maxAttempts;
    tx.update(ref, { status: retry ? "queued" : "failed", error: error.slice(0, 300), nextAttemptAt: new Date(Date.now() + Math.min(300000, 15000 * 2 ** current.attemptCount)).toISOString(), leaseOwner: null, leaseExpiresAt: null, updatedAt: now() });
  });
}
export async function getAttempt(id: string, key: string) { return data<Attempt>(await sub(id, "publicationAttempts", hashObject(key)).get()); }
export async function beginAttempt(id: string, draft: Draft, attempt: Attempt) {
  return firestore.runTransaction(async tx => {
    const ref = sub(id, "publicationAttempts", attempt.attemptId);
    const [existing, current, root, product] = await Promise.all([tx.get(ref), tx.get(sub(id, "draft")), tx.get(rootRef(id)), tx.get(firestore.collection("products").doc(id))]);
    if (existing.exists) {
      const old = existing.data() as Attempt;
      if (old.revision !== attempt.revision || old.contentHash !== attempt.contentHash) fail("Idempotency key was already used for different content.", 409);
      return old;
    }
    if (current.data()?.revision !== draft.revision || !product.exists || draft.inputFingerprint !== normalizeFingerprint(product.data()!)) fail("Saved facts or draft changed. Review and save again.", 409);
    if (root.data()?.activePublication) fail("Another publication must be completed or reconciled first.", 409);
    tx.set(ref, clean(attempt)); tx.set(rootRef(id), { activePublication: attempt.attemptId }, { merge: true });
    history(tx, id, "publication_started", attempt.actorId, { attemptId: attempt.attemptId, revision: attempt.revision }); return attempt;
  });
}
export async function claimAttempt(id: string, attemptId: string): Promise<{ attempt: Attempt; owner: string } | null> {
  const owner = randomUUID();
  return firestore.runTransaction(async tx => {
    const ref = sub(id, "publicationAttempts", attemptId), doc = await tx.get(ref), root = await tx.get(rootRef(id)), attempt = data<Attempt>(doc);
    if (!attempt || attempt.state === "succeeded" || attempt.state === "conflict") return null;
    if (root.data()?.activePublication !== attemptId) fail("Publication no longer owns this product.", 409);
    if (Date.parse(attempt.leaseExpiresAt || "") > Date.now()) fail("Publication is in progress. Retry shortly with the same request.", 409);
    tx.update(ref, { leaseOwner: owner, leaseExpiresAt: new Date(Date.now() + 90000).toISOString(), updatedAt: now() }); return { attempt, owner };
  });
}
export async function finishAttempt(id: string, attempt: Attempt, owner: string, remote: Snapshot) {
  await firestore.runTransaction(async tx => {
    const ref = sub(id, "publicationAttempts", attempt.attemptId), doc = await tx.get(ref), root = await tx.get(rootRef(id));
    if (doc.data()?.state === "succeeded") return;
    if (doc.data()?.leaseOwner !== owner || root.data()?.activePublication !== attempt.attemptId || Date.parse(doc.data()?.leaseExpiresAt || "") <= Date.now()) fail("Publication ownership changed. Reconcile the original request.", 409);
    const publication: Publication = { revision: attempt.revision, pros: attempt.pros, cons: attempt.cons, contentHash: attempt.contentHash, serializedPayload: attempt.serializedPayload, shopifyMetafieldType: attempt.type, approverId: attempt.actorId, approverName: attempt.actorName, approvedAt: now(), attemptId: attempt.attemptId };
    tx.set(sub(id, "published", attempt.attemptId), publication); tx.set(sub(id, "published"), publication);
    tx.update(ref, { state: "succeeded", updatedAt: now(), leaseOwner: null, leaseExpiresAt: null });
    tx.set(rootRef(id), { activePublication: null, lastShopifySnapshot: remote, updatedAt: now() }, { merge: true });
    history(tx, id, "published", attempt.actorId, { attemptId: attempt.attemptId, revision: attempt.revision });
  });
}
export async function markAttempt(id: string, attemptId: string, owner: string, state: "uncertain" | "conflict", error: string) {
  await firestore.runTransaction(async tx => {
    const ref = sub(id, "publicationAttempts", attemptId), doc = await tx.get(ref), root = await tx.get(rootRef(id));
    if (doc.data()?.leaseOwner !== owner || doc.data()?.state === "succeeded") return;
    tx.update(ref, { state, error: error.slice(0, 300), updatedAt: now(), leaseOwner: null, leaseExpiresAt: null });
    if (state === "conflict" && root.data()?.activePublication === attemptId) tx.set(rootRef(id), { activePublication: null }, { merge: true });
    history(tx, id, "publish_failed", undefined, { attemptId, state });
  });
}
