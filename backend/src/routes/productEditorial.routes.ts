import { Router, Response } from "express";
import { firestore } from "../config/firebaseAdmin";
import { AuthenticatedAdminRequest, requireAdminAuth } from "../middleware/adminAuth.middleware";
import { clean, fail, isEligible, normalizeFingerprint, object, resolveShopifyProductId, revision, safeId, validateDraft } from "../services/productEditorial.domain";
import { acceptEditorialGenerationProposal, captureInitialSnapshot, enqueueGeneration, getEditorialDraft, getEditorialGenerationProposals, getEditorialHistory, getEditorialJob, getEditorialPublished, getEditorialRecord, rejectProposal, rootRef, saveEditorialDraft } from "../services/productEditorial.store";
import { baselineToken, readShopifySnapshot, serializeForType } from "../services/productEditorial.shopify";
import { publishAssessment } from "../services/productEditorial.publish";
import { workerAvailable } from "../services/productEditorialWorker.service";

const router = Router();
export const permissionsFor = (role: string) => {
  const r = String(role).toLowerCase().replace(/[ _-]/g, "");
  const admin = ["admin", "superadmin", "owner"].includes(r);
  return { read: admin || ["editor", "moderator"].includes(r), edit: admin || r === "editor", publish: admin };
};
const route = (permission: "read" | "edit" | "publish", handler: (req: AuthenticatedAdminRequest, res: Response, id: string) => Promise<unknown>) => async (req: AuthenticatedAdminRequest, res: Response) => {
  try {
    if (!req.adminUser || !permissionsFor(req.adminUser.role)[permission]) return res.status(403).json({ success: false, message: "You do not have permission for this editorial action." });
    return await handler(req, res, safeId(req.params.id));
  } catch (error: any) {
    return res.status(error.status || 500).json({ success: false, message: error.status ? error.message : "The editorial action could not be completed. Please retry." });
  }
};
async function productFor(id: string) { const doc = await firestore.collection("products").doc(id).get(); if (!doc.exists) fail("Product not found.", 404); return doc.data()!; }

router.get("/:id/pros-cons", requireAdminAuth, route("read", async (req, res, id) => {
  const product = await productFor(id);
  const [record, draft, published, proposals] = await Promise.all([getEditorialRecord(id), getEditorialDraft(id), getEditorialPublished(id), getEditorialGenerationProposals(id)]);
  const shopifyProductId = resolveShopifyProductId(product);
  let remote = null, shopifyError: string | null = null;
  if (shopifyProductId) { try { remote = await readShopifySnapshot(shopifyProductId); await captureInitialSnapshot(id, remote); } catch (error: any) { shopifyError = error.status ? error.message : "Shopify baseline could not be read or retained. Publishing is unavailable until it can be verified."; } }
  let activeAttempt = null;
  if (record?.activePublication) { const doc = await rootRef(id).collection("publicationAttempts").doc(record.activePublication).get(); if (doc.exists) { const a = doc.data()!; activeAttempt = { idempotencyKey: a.idempotencyKey, revision: a.revision, state: a.state }; } }
  const stale = !!draft && draft.inputFingerprint !== normalizeFingerprint(product);
  const latestJob = record?.latestJobId ? await getEditorialJob(id, record.latestJobId) : null;
  const job = latestJob ? { jobId: latestJob.jobId, status: latestJob.status, error: latestJob.error } : null;
  return res.json({ success: true, data: clean({ productId: id, draft, published, proposals, stale, activeAttempt, remote, job, baselineToken: remote ? baselineToken(remote) : null, shopifyError, hasShopifyLink: !!shopifyProductId, permissions: permissionsFor(req.adminUser!.role), generationAvailable: workerAvailable(), generationMessage: workerAvailable() ? null : "Background preparation is disabled or not configured. You can still write and review a draft manually." }) });
}));

router.patch("/:id/pros-cons/draft", requireAdminAuth, route("edit", async (req, res, id) => {
  const body = object(req.body), expected = revision(body.expectedRevision), draft = validateDraft(body);
  const result = await saveEditorialDraft(id, draft, expected, req.adminUser!.id);
  return res.json({ success: true, data: result, message: "Draft saved. Shopify content has not changed." });
}));
router.post("/:id/pros-cons/generate", requireAdminAuth, route("edit", async (req, res, id) => {
  if (!workerAvailable()) fail("Background preparation is disabled or not configured. Manual editing remains available.", 503);
  const product = await productFor(id);
  if (!isEligible(product)) fail("Save a product name and a meaningful description or official URL before preparing a draft.", 422);
  const requestId = safeId(object(req.body).requestId || "initial");
  const job = await enqueueGeneration(id, product, requestId);
  return res.status(202).json({ success: true, data: job, message: "Draft preparation queued. Your current assessment will be preserved." });
}));
router.get("/:id/pros-cons/jobs/:jobId", requireAdminAuth, route("read", async (req, res, id) => {
  const job = await getEditorialJob(id, safeId(req.params.jobId));
  if (!job) fail("Job not found.", 404);
  const { inputSnapshot: _, ...summary } = job;
  return res.json({ success: true, data: summary });
}));
router.post("/:id/pros-cons/proposals/:proposalId/accept", requireAdminAuth, route("edit", async (req, res, id) => {
  const draft = await acceptEditorialGenerationProposal(id, safeId(req.params.proposalId), revision(object(req.body).expectedBaseRevision), req.adminUser!.id);
  return res.json({ success: true, data: draft, message: "Proposal accepted as a draft. Review its evidence before publishing." });
}));
router.post("/:id/pros-cons/proposals/:proposalId/reject", requireAdminAuth, route("edit", async (req, res, id) => {
  await rejectProposal(id, safeId(req.params.proposalId), req.adminUser!.id); return res.json({ success: true });
}));
router.post("/:id/pros-cons/publish", requireAdminAuth, route("publish", async (req, res, id) => {
  const body = object(req.body);
  const result = await publishAssessment(id, await productFor(id), { expectedRevision: revision(body.expectedRevision), idempotencyKey: safeId(body.idempotencyKey), baselineToken: typeof body.baselineToken === "string" ? body.baselineToken : undefined, replaceExisting: body.replaceExisting === true, allowSingleList: body.allowSingleList === true }, req.adminUser!);
  return res.json({ success: true, data: result });
}));
router.post("/:id/pros-cons/preview", requireAdminAuth, route("read", async (req, res, id) => {
  await productFor(id); const draft = validateDraft(req.body);
  const pros = draft.pros.filter(p => p.evidenceStatus !== "excluded"), cons = draft.cons.filter(p => p.evidenceStatus !== "excluded");
  return res.json({ success: true, data: { serialized: serializeForType(pros, cons, "multi_line_text_field") } });
}));
router.get("/:id/pros-cons/history", requireAdminAuth, route("read", async (req, res, id) => {
  const after = typeof req.query.afterId === "string" ? safeId(req.query.afterId) : undefined;
  return res.json({ success: true, data: await getEditorialHistory(id, 30, after) });
}));
export default router;
