import type { Firestore } from "firebase-admin/firestore";
import { createHash, randomUUID } from "crypto";
import { recoveryIdentity, assertNoEditorialRecoveryConflict, validateCategorySelection } from "./adminProductRecovery.service";

const fail = (status: number, message: string) => Object.assign(new Error(message), { status });
const canonical = (x: any): any => Array.isArray(x) ? x.map(canonical) : x instanceof Date ? x.toISOString() : x && typeof x === "object"
  ? Object.fromEntries(Object.keys(x).sort().map(k => [k, canonical(x[k])])) : x;
const hash = (x: any) => createHash("sha256").update(JSON.stringify(canonical(x))).digest("hex");
type Identity = ReturnType<typeof recoveryIdentity>;
export type CategoryMapping = { productType: string; values: string[]; handle: string; collectionId: string; definitionId: string };
export type CategorySnapshot = { productType: string; classification: { value: string | null; type: string | null; digest: string | null };
  collectionHandles: string[]; protectedHash: string };
export type CategoryRecoveryGateway = {
  resolveCategory(selection: Awaited<ReturnType<typeof validateCategorySelection>>): Promise<CategoryMapping>;
  readCategory(identity: Identity): Promise<CategorySnapshot>;
  updateProductType(identity: Identity, productType: string): Promise<void>;
  setClassification(identity: Identity, value: string, compareDigest: string | null): Promise<void>;
};
const sourceCategory = (p: any) => ({ categoryName: p.vendor?.basic?.categoryName ?? null, category: p.vendor?.basic?.category ?? null,
  subCategoryName: p.vendor?.basic?.subCategoryName ?? null, subSubCategories: p.vendor?.basic?.subSubCategories ?? null });
const sourceProtectedHash = (p: any) => {
  const x = structuredClone(p); delete x.updatedAt; delete x.adminRecovery;
  if (x.vendor?.metadata) {
    delete x.vendor.metadata.updatedAt;
    if (!Object.keys(x.vendor.metadata).length) delete x.vendor.metadata;
  }
  for (const k of ["categoryName", "category", "subCategoryName", "subSubCategories"]) if (x.vendor?.basic) delete x.vendor.basic[k];
  return hash(x);
};

/** Product type + existing type_multiple smart-collection contract, never broad sync. */
export async function synchronizeCategoryOnly(db: Firestore, gateway: CategoryRecoveryGateway, args: {
  productId: string; categoryName: string; subCategoryName: string; subSubCategoryName: string; actorId: number; actorEmail: string;
}, now = Date.now) {
  if (!Number.isSafeInteger(args.actorId) || args.actorId <= 0) throw fail(403, "An authenticated Admin recovery actor is required.");
  if (!/^[A-Za-z0-9_-]{1,180}$/.test(args.productId)) throw fail(400, "Invalid product document ID.");
  const selection = await validateCategorySelection(db, args), ref = db.doc(`products/${args.productId}`);
  const first = await ref.get(); if (!first.exists) throw fail(404, "Product not found.");
  const identity = recoveryIdentity(first.data()!, args.productId);
  const mapping = await gateway.resolveCategory(selection);
  const desiredSource = { categoryName: selection.categoryName, category: selection.categoryName,
    subCategoryName: selection.subCategoryName, subSubCategories: [selection.subSubCategoryName] };
  const desiredValue = JSON.stringify(mapping.values);
  const desiredRemote = (r: CategorySnapshot) => r.productType === mapping.productType && r.classification.type === "list.single_line_text_field"
    && r.classification.value === desiredValue && r.collectionHandles.length === 1 && r.collectionHandles[0] === mapping.handle;
  const before = await gateway.readCategory(identity), opRef = ref.collection("adminRecoveryCategory").doc("current");
  const editorialRef = db.doc(`productEditorial/${args.productId}`), token = randomUUID();
  const binding = { ...identity, selection: selection.ids, mapping };
  const operationId = hash(binding);
  const acquired = await db.runTransaction(async tx => {
    const [ps, os, es] = await Promise.all([tx.get(ref), tx.get(opRef), tx.get(editorialRef)]);
    if (!ps.exists || JSON.stringify(recoveryIdentity(ps.data()!, args.productId)) !== JSON.stringify(identity)) throw fail(409, "Category product identity changed.");
    assertNoEditorialRecoveryConflict(es.data());
    const op: any = os.data(), product = ps.data()!;
    if (op && op.operationId !== operationId && op.state !== "completed") throw fail(409, "Another category correction requires reconciliation first.");
    if (op?.operationId === operationId) {
      if (op.leaseUntil > now()) throw fail(409, "Category correction is already running.");
      if (op.state === "completed") {
        if (hash(sourceCategory(product)) !== hash(desiredSource) || !desiredRemote(before)) throw fail(409, "Completed category receipt no longer matches current state; review is required.");
        return { ...op, replay: true };
      }
      if (sourceProtectedHash(product) !== op.sourceProtectedHash) throw fail(409, "Unrelated source fields changed during category recovery.");
      tx.update(opRef, { token, leaseUntil: now() + 120000 });
      return { ...op, token, replay: false };
    }
    // Preserve completed historical evidence when a later, different category is selected.
    if (op) tx.set(ref.collection("adminRecoveryCategoryHistory").doc(op.operationId), op);
    const current = { operationId, binding, state: "prepared", token, leaseUntil: now() + 120000,
      sourceBefore: sourceCategory(product), sourceProtectedHash: sourceProtectedHash(product), remoteBefore: before,
      desiredSource, desiredValue, actorId: args.actorId, actorEmail: args.actorEmail, createdAt: new Date(now()) };
    tx.set(opRef, current); return { ...current, replay: false };
  });
  if (acquired.replay) return { completed: true, changed: false, verified: true, operationId, productId: args.productId };
  const persist = async (patch: Record<string, any>) => db.runTransaction(async tx => {
    const snap = await tx.get(opRef); if (snap.data()?.token !== token) throw fail(409, "Category recovery claim changed.");
    tx.update(opRef, { ...patch, updatedAt: new Date(now()) });
  });
  const validateRemote = (r: CategorySnapshot) => {
    if (r.protectedHash !== acquired.remoteBefore.protectedHash) throw fail(409, "Unrelated Shopify fields changed; category recovery remains unresolved.");
    if (![acquired.remoteBefore.productType, mapping.productType].includes(r.productType)) throw fail(409, "Concurrent Shopify product-type edit.");
    const original = acquired.remoteBefore.classification;
    if (!(r.classification.value === desiredValue && r.classification.type === "list.single_line_text_field")
      && !(r.classification.value === original.value && r.classification.digest === original.digest && r.classification.type === original.type)) {
      throw fail(409, "Concurrent Shopify classification edit.");
    }
  };
  const pending = async (state: string) => { await persist({ state, leaseUntil: 0 }); return { completed: false, changed: false, verified: false, operationId, state }; };
  try {
    let remote = await gateway.readCategory(identity); validateRemote(remote);
    if (remote.classification.type && remote.classification.type !== "list.single_line_text_field") throw fail(409, "Existing category metafield type conflicts.");
    if (remote.productType !== mapping.productType) {
      await persist({ state: "productTypeDispatching" });
      // Native productType has no CAS: immediate baseline and independent readback fence it.
      await gateway.updateProductType(identity, mapping.productType);
      remote = await gateway.readCategory(identity); validateRemote(remote);
      if (remote.productType !== mapping.productType) throw fail(503, "Product-type write is not independently confirmed.");
    }
    if (remote.classification.value !== desiredValue) {
      await persist({ state: "classificationDispatching" });
      await gateway.setClassification(identity, desiredValue, remote.classification.digest);
      remote = await gateway.readCategory(identity); validateRemote(remote);
    }
    if (!desiredRemote(remote)) return await pending("awaitingShopifyCategoryVerification");
    await persist({ state: "firestoreCommitPending", shopifyVerifiedAt: new Date(now()) });
    await db.runTransaction(async tx => {
      const [ps, os, es] = await Promise.all([tx.get(ref), tx.get(opRef), tx.get(editorialRef)]);
      const product = ps.data(), op: any = os.data();
      if (!product || op?.token !== token || JSON.stringify(recoveryIdentity(product, args.productId)) !== JSON.stringify(identity)) throw fail(409, "Category identity changed before source commit.");
      assertNoEditorialRecoveryConflict(es.data());
      if (sourceProtectedHash(product) !== acquired.sourceProtectedHash
        || ![hash(acquired.sourceBefore), hash(desiredSource)].includes(hash(sourceCategory(product)))) throw fail(409, "Concurrent source edit prevents category commit.");
      if (hash(sourceCategory(product)) !== hash(desiredSource)) {
        tx.update(ref, { "vendor.basic.categoryName": desiredSource.categoryName, "vendor.basic.category": desiredSource.category,
          "vendor.basic.subCategoryName": desiredSource.subCategoryName, "vendor.basic.subSubCategories": desiredSource.subSubCategories,
          "vendor.metadata.updatedAt": new Date(now()), updatedAt: new Date(now()),
          "adminRecovery.lastCategoryOperationId": operationId, "adminRecovery.lastCategoryCorrectionByAdminId": args.actorId });
      }
      tx.update(opRef, { state: "firestoreApplied" });
    });
    const [sourceAfter, remoteAfter] = await Promise.all([ref.get(), gateway.readCategory(identity)]);
    validateRemote(remoteAfter);
    if (!sourceAfter.exists || sourceProtectedHash(sourceAfter.data()) !== acquired.sourceProtectedHash
      || hash(sourceCategory(sourceAfter.data())) !== hash(desiredSource) || !desiredRemote(remoteAfter)) return await pending("awaitingBothSystemsVerification");
    await persist({ state: "completed", leaseUntil: 0, completedAt: new Date(now()), firestoreVerified: true, shopifyVerified: true });
    return { completed: true, verified: true, changed: hash(acquired.sourceBefore) !== hash(desiredSource)
      || acquired.remoteBefore.productType !== mapping.productType || acquired.remoteBefore.classification.value !== desiredValue,
      operationId, productId: args.productId, selection: selection.ids };
  } catch (error: any) {
    try { await persist({ state: "uncertain", leaseUntil: 0, lastError: error?.status ? String(error.message).slice(0, 250) : "Category recovery requires reconciliation" }); } catch {}
    throw Object.assign(fail(error?.status || 503, error?.status ? error.message : "Category synchronization is incomplete; retry the same correction to reconcile."), { operationId });
  }
}
