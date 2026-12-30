import type { Firestore } from "firebase-admin/firestore";
import { createHash, randomUUID } from "crypto";
import { recoveryIdentity, assertRecoveryScope, assertNoEditorialRecoveryConflict, mediaHelpers } from "./adminProductRecovery.service";

const fail = (status: number, message: string) => Object.assign(new Error(message), { status });
const hash = (value: Buffer | string) => createHash("sha256").update(value).digest("hex");
const bindingHash = (value: Record<string, any>) => hash(JSON.stringify(Object.fromEntries(Object.keys(value).sort().map(k => [k, value[k]]))));
export type RecoveryFile = { id: string; url: string | null; previewUrl?: string | null; status: string; marker?: string };
export type MediaRecoveryGateway = {
  verifyProduct(identity: ReturnType<typeof recoveryIdentity>): Promise<void>;
  findFile(filename: string, marker: string): Promise<RecoveryFile | null>;
  readFile(id: string): Promise<RecoveryFile>;
  uploadFile(input: { buffer: Buffer; filename: string; mimeType: string; contentType: "IMAGE" | "VIDEO"; marker: string }): Promise<RecoveryFile>;
  ensureProductFile(identity: ReturnType<typeof recoveryIdentity>, file: RecoveryFile): Promise<boolean>;
};
type Args = { productId: string; role: "thumbnail" | "gallery"; file: { buffer: Buffer; mimetype: string; originalname: string }; actorId: number; actorEmail: string };

/** A durable dispatch fence + deterministic provider filename survives lost acknowledgements. */
export async function recoverAdminProductMedia(db: Firestore, gateway: MediaRecoveryGateway, args: Args, now = Date.now) {
  if (!Number.isSafeInteger(args.actorId) || args.actorId <= 0 || !["thumbnail", "gallery"].includes(args.role)) throw fail(403, "An authenticated Admin recovery actor is required.");
  if (!/^[A-Za-z0-9_-]{1,180}$/.test(args.productId)) throw fail(400, "Invalid product document ID.");
  const file = args.file ? { ...args.file, mimetype: String(args.file.mimetype || "").trim().toLowerCase() } : null;
  if (!file || !Buffer.isBuffer(file.buffer) || !file.buffer.length || file.buffer.length > 25 * 1024 * 1024
    || (!mediaHelpers.isImage(file.mimetype) && (args.role === "thumbnail" || !mediaHelpers.isVideo(file.mimetype)))) {
    throw fail(400, "A supported recovery file within the 25 MB limit is required.");
  }
  const ref = db.doc(`products/${args.productId}`), first = await ref.get();
  if (!first.exists) throw fail(404, "Product not found.");
  const identity = recoveryIdentity(first.data()!, args.productId), fingerprint = hash(file.buffer);
  const binding = { ...identity, role: args.role, fingerprint, mimeType: file.mimetype };
  const operationId = bindingHash(binding), marker = `admin-recovery:${operationId}`;
  const extension: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/svg+xml": "svg", "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };
  const filename = `recovery-${operationId}.${extension[file.mimetype]}`;
  const opRef = ref.collection("adminRecoveryMediaOperations").doc(operationId);
  const lockRef = ref.collection("adminRecoveryMediaLocks").doc(args.role === "thumbnail" ? "thumbnail" : operationId);
  // Serialize identical content across *both* roles as well as same-role retries.
  const contentRef = ref.collection("adminRecoveryMediaContent").doc(fingerprint);
  const editorialRef = db.doc(`productEditorial/${args.productId}`), token = randomUUID();
  const associated = (p: any, op: any) => args.role === "thumbnail"
    ? p.vendor?.media?.shopifyFileId === op.file?.id && p.vendor?.media?.thumbnailFingerprint === fingerprint
    : (p.vendor?.media?.gallery || []).some((x: any) => x.shopifyFileId === op.file?.id && x.contentFingerprint === fingerprint);
  const acquired = await db.runTransaction(async tx => {
    const [ps, os, ls, es, cs] = await Promise.all([tx.get(ref), tx.get(opRef), tx.get(lockRef), tx.get(editorialRef), tx.get(contentRef)]);
    if (!ps.exists || JSON.stringify(recoveryIdentity(ps.data()!, args.productId)) !== JSON.stringify(identity)) throw fail(409, "Authoritative recovery identity changed.");
    const product = ps.data()!, op = os.data() as any, lock = ls.data() as any;
    // Firestore map ordering is not a serialization guarantee.
    if (op && (!op.binding || bindingHash(op.binding) !== bindingHash(binding))) throw fail(409, "Recovery operation binding mismatch.");
    if (op?.state === "completed") {
      if (!associated(product, op)) throw fail(409, "Completed recovery receipt no longer matches current media.");
      return { ...op, replay: true };
    }
    assertRecoveryScope(product, args.role); assertNoEditorialRecoveryConflict(es.data());
    if (args.role === "thumbnail" && product.vendor?.media?.thumbnailUrl && !associated(product, op || {})) throw fail(409, "An existing thumbnail must be preserved.");
    // Even an expired *different* thumbnail operation cannot be replaced while uncertain.
    if (lock?.operationId && lock.operationId !== operationId && lock.state !== "completed") throw fail(409, "Another thumbnail recovery requires reconciliation.");
    if (op?.leaseUntil > now()) throw fail(409, "This recovery is already running; retry the same content after it finishes.");
    const content = cs.data() as any;
    if (content?.operationId !== undefined && content.operationId !== operationId && content.state !== "completed") {
      throw fail(409, "This content is already being recovered in another media role; reconcile that operation first.");
    }
    const existingMedia = product.vendor?.media || {};
    const existingContentId = existingMedia.thumbnailFingerprint === fingerprint ? existingMedia.shopifyFileId
      : (existingMedia.gallery || []).find((x: any) => x.contentFingerprint === fingerprint)?.shopifyFileId;
    // Legacy content without a durable receipt must be reviewed, never reuploaded.
    if (existingContentId && (!content?.file || content.file.id !== existingContentId)) throw fail(409, "Identical media already exists without a matching recovery receipt; preserve it for review.");
    const reusable = content?.state === "completed" && content.file?.id === existingContentId ? content.file : null;
    const current = { ...(op || {}), binding, filename, marker, state: op?.state || "prepared", token, leaseUntil: now() + 120000,
      ...(reusable && !op ? { state: "uploaded", file: reusable, expectedFileMarker: reusable.marker } : {}),
      actorId: args.actorId, actorEmail: args.actorEmail, updatedAt: new Date(now()) };
    tx.set(opRef, current); tx.set(lockRef, { operationId, state: current.state });
    tx.set(contentRef, { operationId, state: current.state, ...(current.file ? { file: current.file } : {}) });
    return { ...current, replay: false } as any;
  });
  if (acquired.replay) return { completed: true, reused: true, operationId, file: acquired.file };
  const persist = async (patch: Record<string, any>) => db.runTransaction(async tx => {
    const snap = await tx.get(opRef);
    if (snap.data()?.token !== token) throw fail(409, "Recovery claim changed.");
    tx.update(opRef, { ...patch, updatedAt: new Date(now()) });
  });
  const pending = async (state: string, remote?: RecoveryFile) => {
    await persist({ state, leaseUntil: 0, ...(remote ? { file: remote } : {}) });
    return { completed: false, pending: true, operationId, state, file: remote || acquired.file || null };
  };
  let dispatchPossible = acquired.state !== "prepared";
  try {
    await gateway.verifyProduct(identity);
    let remote: RecoveryFile | null = acquired.file || null;
    if (remote) remote = await gateway.readFile(remote.id);
    else if (acquired.state !== "prepared") {
      // No result is NOT evidence that a dispatch failed: never issue a second upload.
      remote = await gateway.findFile(filename, marker);
      if (!remote) return await pending("uncertain");
    } else {
      await persist({ state: "dispatching", dispatchedAt: new Date(now()) });
      dispatchPossible = true;
      remote = await gateway.uploadFile({ buffer: file.buffer, filename, mimeType: file.mimetype,
        contentType: mediaHelpers.isVideo(file.mimetype) ? "VIDEO" : "IMAGE", marker });
    }
    if (!remote?.id || remote.marker !== (acquired.expectedFileMarker || marker)) throw fail(409, "Provider file does not match the durable recovery operation.");
    await persist({ state: "uploaded", file: remote });
    if (remote.status !== "READY" || !remote.url) return await pending("processing", remote);
    // Persist before the provider association mutation; adding the same reference is idempotent.
    await persist({ state: "attaching" });
    if (!await gateway.ensureProductFile(identity, remote)) return await pending("attaching", remote);
    const result = await db.runTransaction(async tx => {
      const [ps, os, es] = await Promise.all([tx.get(ref), tx.get(opRef), tx.get(editorialRef)]);
      const product: any = ps.data(), op: any = os.data();
      if (!product || op?.token !== token || JSON.stringify(recoveryIdentity(product, args.productId)) !== JSON.stringify(identity)) throw fail(409, "Recovery identity or operation changed before media commit.");
      assertRecoveryScope(product, args.role); assertNoEditorialRecoveryConflict(es.data());
      const media = product.vendor?.media || {}, gallery = Array.isArray(media.gallery) ? media.gallery : [];
      let published: any = remote;
      const patch: Record<string, any> = { "vendor.metadata.updatedAt": new Date(now()), updatedAt: new Date(now()),
        "adminRecovery.lastMediaOperationId": operationId, "adminRecovery.lastMediaRecoveryByAdminId": args.actorId };
      if (args.role === "thumbnail") {
        if (media.thumbnailUrl && !associated(product, { file: remote })) throw fail(409, "A concurrent thumbnail must be preserved.");
        Object.assign(patch, { "vendor.media.thumbnailUrl": remote!.url, "vendor.media.shopifyFileId": remote!.id,
          "vendor.media.thumbnailPending": false, "vendor.media.thumbnailFingerprint": fingerprint });
      } else {
        const existing = gallery.find((x: any) => x.shopifyFileId === remote!.id || x.contentFingerprint === fingerprint);
        if (existing && existing.shopifyFileId !== remote!.id) throw fail(409, "A concurrent identical gallery entry must be reconciled without replacement.");
        published = existing || { id: `recovery_${operationId}`, type: mediaHelpers.isVideo(file.mimetype) ? "video" : "image",
          originalName: file.originalname, mimeType: file.mimetype, size: file.buffer.length, url: remote!.url,
          previewUrl: remote!.previewUrl || remote!.url, shopifyFileId: remote!.id, status: remote!.status,
          contentFingerprint: fingerprint, recoveryOperationId: operationId, position: gallery.length + 1,
          createdAt: new Date(now()), uploadedBy: "admin_recovery", uploadedByAdminId: args.actorId };
        const next = existing ? gallery : [...gallery, published];
        Object.assign(patch, { "vendor.media.gallery": next, "vendor.media.imageCount": next.filter((x: any) => x.type === "image").length,
          "vendor.media.videoCount": next.filter((x: any) => x.type === "video").length, "vendor.media.totalCount": next.length });
      }
      tx.update(ref, patch); tx.update(opRef, { state: "completed", file: remote, result: published, leaseUntil: 0, completedAt: new Date(now()) });
      tx.set(lockRef, { operationId, state: "completed" });
      tx.set(contentRef, { operationId, state: "completed", file: remote });
      return published;
    });
    return { completed: true, reused: false, operationId, file: remote, media: result };
  } catch (error: any) {
    // Dispatch evidence already exists even if all subsequent Firestore writes fail.
    // Never delete provider files or restart an uncertain upload.
    try { await persist({ state: dispatchPossible ? "uncertain" : "prepared", leaseUntil: 0, lastError: error?.status ? String(error.message).slice(0, 250) : "Recovery requires reconciliation" }); } catch {}
    throw Object.assign(fail(error?.status || 503, error?.status ? error.message : "Recovery outcome is pending; retry the same product, role and content to reconcile."), { operationId });
  }
}
