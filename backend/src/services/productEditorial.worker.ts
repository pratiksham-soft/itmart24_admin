import { randomUUID } from "crypto";
import admin from "firebase-admin";
import { firestore } from "../config/firebaseAdmin";
import { Point, Proposal, isEligible } from "./productEditorial.domain";
import { claimJob, completeJob, enqueueGeneration, environment, failJob, jobsRef, renewJob } from "./productEditorial.store";
import { collectEvidence } from "./productEditorial.research";
import { generateProsConsDraft, ProsConsAiError } from "./productProsConsAi.service";

const enabled = (name: string) => ["true", "1", "yes"].includes(String(process.env[name] || "").toLowerCase());
export const workerAvailable = () => enabled("PROS_CONS_WORKER_ENABLED") && !!process.env.PROS_CONS_FIREBASE_PROJECT_ID && process.env.PROS_CONS_FIREBASE_PROJECT_ID === process.env.FIREBASE_PROJECT_ID;
let timer: NodeJS.Timeout | null = null;
let cycling = false;
let stopping = false;
const active = new Map<string, Promise<void>>();
const owner = randomUUID();

export async function reconcileNewSubmissions() {
  if (!enabled("PROS_CONS_AUTO_PREPARE_ENABLED")) return;
  const checkpoint = firestore.collection("_productEditorialWorker").doc(`submissions-${environment()}`);
  let state = (await checkpoint.get()).data();
  if (!state) {
    // The initial activation boundary is durable; existing catalog records are never backfilled.
    await firestore.runTransaction(async tx => { const doc = await tx.get(checkpoint); if (!doc.exists) tx.set(checkpoint, { activatedAt: admin.firestore.Timestamp.now() }); });
    state = (await checkpoint.get()).data()!;
  }
  // Re-scan the last minute to catch delayed server-timestamp commits; deterministic jobs deduplicate it.
  const cursorTime = state.cursorTime?.toMillis ? state.cursorTime.toMillis() : state.activatedAt.toMillis();
  const scanStart = admin.firestore.Timestamp.fromMillis(Math.max(state.activatedAt.toMillis(), cursorTime - 60000));
  let query = firestore.collection("products").where("createdAt", ">=", scanStart).orderBy("createdAt").orderBy(admin.firestore.FieldPath.documentId()).limit(100);
  if (state.pageTime && state.pageId) query = query.startAfter(state.pageTime, state.pageId);
  const snapshot = await query.get();
  for (const doc of snapshot.docs) {
    const product = doc.data();
    if (product.vendorId && isEligible(product)) {
      try { await enqueueGeneration(doc.id, product, "automatic", true); }
      catch (error: any) { if (error.status !== 429) throw error; }
    }
  }
  const last = snapshot.docs[snapshot.docs.length - 1];
  if (last) await checkpoint.set(snapshot.size === 100 ? { pageTime: last.data().createdAt, pageId: last.id } : { cursorTime: last.data().createdAt, pageTime: null, pageId: null }, { merge: true });
  else if (state.pageId) await checkpoint.set({ cursorTime: state.pageTime, pageTime: null, pageId: null }, { merge: true });
}
async function processJob(jobId: string) {
  const job = await claimJob(jobId, `${owner}:${jobId}`); if (!job) return;
  const heartbeat = setInterval(() => { renewJob(jobId, job.leaseOwner!).catch(() => {}); }, 45000);
  try {
    const facts = job.inputSnapshot.facts;
    const { evidence, unavailable } = await collectEvidence(facts);
    const result = await generateProsConsDraft({ productId: job.productId, ...facts, evidenceSources: Object.entries(evidence).map(([id, source]) => ({ ...source, id, type: source.origin === "official" ? "official_doc" : "product_field" })) });
    const points = (list: typeof result.pros, kind: "pro" | "con"): Point[] => list.map((p, i) => ({ id: `${kind}-${job.jobId.slice(0, 16)}-${i}`, kind, text: p.text, sourceIds: p.sourceIds, excerpt: p.excerpt, ...(p.appliesTo ? { appliesTo: p.appliesTo } : {}), evidenceStatus: "needs_verification" }));
    const proposal: Proposal = { proposalId: job.jobId, baseRevision: job.baseRevision, inputFingerprint: job.inputFingerprint, pros: points(result.pros, "pro"), cons: points(result.cons, "con"), evidence, unresolvedQuestions: [...new Set([...result.unresolvedQuestions, ...unavailable])].slice(0, 10), outcome: result.outcome, model: result.model, createdAt: new Date().toISOString(), accepted: false };
    await completeJob(job, proposal);
  } catch (error: any) {
    const retryable = error instanceof ProsConsAiError ? ["rate_limit", "network", "server"].includes(error.category) : error.status !== 409 && error.status !== 400;
    // Provider error bodies can contain unnecessary details. Keep operator messages bounded and sanitized.
    const message = error instanceof ProsConsAiError && error.category === "unavailable" ? "AI preparation is not configured. Add a manual assessment or configure the selected provider." : "Draft preparation failed. Review provider configuration and retry, or write manually.";
    await failJob(job, message, retryable);
  } finally { clearInterval(heartbeat); }
}
export async function runEditorialWorkerCycle() {
  if (cycling || stopping || !workerAvailable()) return;
  cycling = true;
  try {
    await reconcileNewSubmissions();
    const docs = await jobsRef().where("environment", "==", environment()).where("status", "in", ["queued", "running"]).limit(50).get();
    const limit = Math.max(1, Math.min(5, Number(process.env.PROS_CONS_CONCURRENCY || 3)));
    for (const doc of docs.docs) {
      if (active.size >= limit) break;
      if (active.has(doc.id)) continue;
      const job = doc.data();
      if (job.nextAttemptAt && Date.parse(job.nextAttemptAt) > Date.now() || job.status === "running" && Date.parse(job.leaseExpiresAt || "") > Date.now()) continue;
      const task = processJob(doc.id).catch(() => { console.error("Editorial worker: a job needs recovery."); }).finally(() => active.delete(doc.id));
      active.set(doc.id, task);
    }
  } finally { cycling = false; }
}
export const startEditorialWorker = () => {
  if (timer || !workerAvailable()) return;
  stopping = false;
  const run = () => runEditorialWorkerCycle().catch(() => console.error("Editorial worker: cycle failed; check Firestore indexes and configuration."));
  timer = setInterval(run, 15000); timer.unref(); void run();
};
export const stopEditorialWorker = async () => { stopping = true; if (timer) clearInterval(timer); timer = null; await Promise.allSettled([...active.values()]); };
