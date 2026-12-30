import type { Firestore } from "firebase-admin/firestore";
import { getProductSubmissionSummary } from "./productSubmission.service";
import { resolveBodyProductIdentity } from "./productEditorial.body.domain";

const err = (status: number, message: string) => Object.assign(new Error(message), { status });

const normalize = (value: unknown) => String(value ?? "").trim();
const hasShopifyLink = (product: any) => { try { return resolveBodyProductIdentity(product) !== null; } catch { return false; } };
const isImage = (mime: string) => ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"].includes(String(mime || "").toLowerCase());
const isVideo = (mime: string) => ["video/mp4", "video/webm", "video/quicktime"].includes(String(mime || "").toLowerCase());
const safeName = (name: string, fallback: string) => {
  const ext = (name.match(/\.[a-z0-9]+$/i)?.[0] || "").toLowerCase();
  const base = (name.replace(/\.[^.]+$/, "") || fallback).replace(/[^a-z0-9-_]+/gi, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").toLowerCase() || fallback;
  return `${base}-${Date.now()}${ext}`;
};

export async function resolveOwnedProduct(db: Firestore, productId: string) {
  if (!/^[A-Za-z0-9_-]{1,180}$/.test(productId)) throw err(400, "Invalid product document ID.");
  const ref = db.collection("products").doc(productId);
  const snap = await ref.get();
  if (!snap.exists) throw err(404, "Product not found.");
  const data = snap.data() as Record<string, any>;
  if (data.id != null && data.id !== snap.id) throw err(409, "Product document identity mismatch.");
  const product: any = { ...data, id: snap.id };
  const vendorId = normalize(product.vendorId);
  if (!vendorId) throw err(409, "Product vendor identity is missing; recovery cannot be safely attributed.");
  return { ref, product, vendorId };
}

export async function validateCategorySelection(db: Firestore, input: { categoryName: string; subCategoryName: string; subSubCategoryName: string; }) {
  const categoryName = normalize(input.categoryName);
  const subCategoryName = normalize(input.subCategoryName);
  const subSubCategoryName = normalize(input.subSubCategoryName);
  if (!categoryName || !subCategoryName || !subSubCategoryName) throw err(400, "categoryName, subCategoryName and subSubCategoryName are required.");
  const mains = await db.collection("product_categories").where("isDeleted", "in", [false, null]).get();
  const main = mains.docs.find((doc) => normalize((doc.data() as any).name) === categoryName);
  if (!main) throw err(400, "Selected main category was not found.");
  const mainData = main.data() as any;
  if (mainData.isActive === false) throw err(400, "Selected main category is inactive.");
  const subs = await main.ref.collection("subcategories").where("isDeleted", "in", [false, null]).get();
  const sub = subs.docs.find((doc) => normalize((doc.data() as any).name) === subCategoryName);
  if (!sub) throw err(400, "Selected subcategory was not found under the selected main category.");
  const subData = sub.data() as any;
  if (subData.isActive === false) throw err(400, "Selected subcategory is inactive.");
  const subs2 = await sub.ref.collection("subsubcategories").where("isDeleted", "in", [false, null]).get();
  const leaf = subs2.docs.find((doc) => normalize((doc.data() as any).name) === subSubCategoryName);
  if (!leaf) throw err(400, "Selected sub-subcategory was not found under the selected subcategory.");
  const leafData = leaf.data() as any;
  if (leafData.isActive === false) throw err(400, "Selected sub-subcategory is inactive.");
  return {
    categoryName: normalize(mainData.name),
    subCategoryName: normalize(subData.name),
    subSubCategoryName: normalize(leafData.name),
    ids: { mainCategoryId: main.id, subCategoryId: sub.id, subSubCategoryId: leaf.id },
  };
}

export async function applyCategoryOnlyCorrection(db: Firestore, args: {
  productId: string;
  categoryName: string;
  subCategoryName: string;
  subSubCategoryName: string;
  actorId: number;
  actorEmail: string;
}) {
  // Preserve the service entry point without a Firestore-only success path.
  const { synchronizeCategoryOnly } = await import("./adminProductCategoryRecovery.service");
  const { createAdminRecoveryShopifyGateway } = await import("./adminProductRecovery.shopify");
  return synchronizeCategoryOnly(db, createAdminRecoveryShopifyGateway(), args);
}

export async function adminFinalizeRegistrationIfEligible(db: Firestore, args: { productId: string; actorId: number; actorEmail: string; }) {
  if (!Number.isSafeInteger(args.actorId) || args.actorId <= 0) throw err(403, "An authenticated Admin recovery actor is required.");
  const { ref } = await resolveOwnedProduct(db, args.productId);
  const result = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw err(404, "Product not found.");
    const data = snap.data() as Record<string, any>;
    if (data.id != null && data.id !== snap.id) throw err(409, "Product document identity mismatch.");
    const product: any = { ...data, id: snap.id };
    const vendorId = normalize(product.vendorId);
    if (!vendorId) throw err(409, "Product vendor identity is missing; recovery cannot be safely attributed.");
    const currentRef = ref.collection("subscription").doc("current");
    const subsQuery = db.collection("subscriptions").where("productId", "==", product.id).where("vendorId", "==", vendorId);
    const [currentSnap, subsSnap] = await Promise.all([tx.get(currentRef), tx.get(subsQuery)]);
    const current = currentSnap.exists ? ({ ...(currentSnap.data() as any), id: currentSnap.id }) : null;
    const subs = subsSnap.docs.map((d) => ({ ...(d.data() as any), id: d.id }));
    const currentSub = current?.subscriptionId ? subs.find((s: any) => s.id === current.subscriptionId) : null;
    const thumbnailPresent = Boolean(product?.vendor?.media?.thumbnailUrl);
    const requiredGallery = Number(product?.submission?.requirements?.mediaCount || 0);
    const galleryCount = Array.isArray(product?.vendor?.media?.gallery) ? product.vendor.media.gallery.length : 0;
    const shopifyLinked = hasShopifyLink(product);
    const activeOwned = subs.some((s: any) => s.vendorId === vendorId && s.productId === product.id && s.status === "active");
    const currentMatches = Boolean(currentSub && currentSub.vendorId === vendorId && currentSub.productId === product.id
      && currentSub.status === "active" && current?.subscriptionId === currentSub.id && current?.status === "active"
      && (current.vendorId == null || current.vendorId === vendorId) && (current.productId == null || current.productId === product.id));
    const missing: string[] = [];
    if (product?.submission?.requirements?.thumbnail && !thumbnailPresent) missing.push("thumbnail upload");
    if (requiredGallery > galleryCount) missing.push("selected product media");
    if (!shopifyLinked) missing.push("Shopify product");
    if (!activeOwned) missing.push("active owned subscription");
    if (activeOwned && !currentMatches) missing.push("current subscription link");
    if (missing.length) {
      return { completed: false, productId: product.id, vendorId, missing, currentSubscriptionId: currentSub?.id || null };
    }
    const existingCompleted = product?.submission?.status === "completed" && hasShopifyLink(product);
    if (!existingCompleted) {
      tx.update(ref, {
        "submission.status": "completed",
        "submission.stage": "completed",
        "submission.subscriptionId": currentSub.id,
        "submission.completedAt": new Date(),
        "submission.updatedAt": new Date(),
        "submission.lastError": null,
        "submission.finalizing": null,
        submittedAt: product.submittedAt || new Date(),
        updatedAt: new Date(),
        "adminRecovery.lastFinalizeAt": new Date(),
        "adminRecovery.lastFinalizeByAdminId": args.actorId,
        "adminRecovery.lastFinalizeByAdminEmail": args.actorEmail,
        "adminRecovery.lastFinalizeSubscriptionId": currentSub.id,
      });
    }
    return { completed: true, changed: !existingCompleted, productId: product.id, vendorId, subscriptionId: currentSub.id, missing: [] };
  });
  const fresh = await ref.get();
  const product = { ...(fresh.data() as any), id: fresh.id };
  const summary = await getProductSubmissionSummary(db, product);
  return { ...result, submissionSummary: summary };
}

export const mediaHelpers = { isImage, isVideo, safeName, normalize, hasShopifyLink };

/** No caller-supplied target/vendor ID can override this authoritative linkage. */
export function recoveryIdentity(product: Record<string, any>, documentId: string) {
  if (!/^[A-Za-z0-9_-]{1,180}$/.test(documentId)) throw err(400, "Invalid product document ID.");
  const shopifyId = resolveBodyProductIdentity(product, documentId);
  if (!shopifyId || !product.vendorId || product.source !== "vendor" || product.lifecycleStatus !== "active"
    || product.ownership?.claimed !== true || product.ownership.claimedByVendorId !== product.vendorId) {
    throw err(409, "Recovery requires an active, claimed vendor product with unambiguous existing Shopify linkage.");
  }
  return { productId: documentId, vendorId: product.vendorId as string, shopifyId, gid: `gid://shopify/Product/${shopifyId}` };
}

export function assertRecoveryScope(product: Record<string, any>, role: "thumbnail" | "gallery") {
  const submission = product.submission;
  if (submission?.schemaVersion !== 1 || !["incomplete", "failed", "in_progress"].includes(submission.status)
    || submission.finalizing || (role === "thumbnail" ? submission.requirements?.thumbnail !== true
      : !(Number.isSafeInteger(submission.requirements?.mediaCount) && submission.requirements.mediaCount > 0))) {
    throw err(409, "This product is not in the intended incomplete-registration media recovery scope.");
  }
}

export function assertNoEditorialRecoveryConflict(editorial: Record<string, any> = {}) {
  if (editorial.activePublication || editorial.activeBodyPublication || editorial.bodyWriteGuard?.active || editorial.publicationUncertain) {
    throw err(409, "An unresolved editorial publication protects this product; recovery must wait.");
  }
}



