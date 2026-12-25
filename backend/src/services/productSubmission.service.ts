import type { Firestore } from "firebase-admin/firestore";

const iso = (value: any): string | null => {
  const date = value?.toDate?.() || (value?._seconds ? new Date(value._seconds * 1000) : value ? new Date(value) : null);
  return date && Number.isFinite(date.getTime()) ? date.toISOString() : null;
};
const stageLabels: Record<string, string> = {
  product_saved: "Product details saved", uploading_thumbnail: "Uploading thumbnail", thumbnail_saved: "Thumbnail saved",
  uploading_media: "Uploading product media", media_saved: "Product media saved", ready_to_submit: "Ready for Shopify and subscription",
  syncing_shopify: "Syncing Shopify product", creating_subscription: "Creating subscription", awaiting_payment: "Awaiting subscription payment", completed: "Registration completed",
};
export const isProductSubmissionReadyForReview = (product: Record<string, any>) =>
  product.submission?.schemaVersion !== 1 || product.submission?.status === "completed";

export function summarizeProductSubmission(product: Record<string, any>, subscriptions: Record<string, any>[], current: Record<string, any> | null, now = Date.now()) {
  if (!product.submission && (product.source === "shopify" || !product.vendorId || !product.vendor?.basic?.productName)) return null;
  const saved = product.submission || {};
  const owned = subscriptions.filter(s => s.vendorId === product.vendorId && s.productId === product.id);
  const currentSubscription = owned.find(s => s.id === current?.subscriptionId);
  const shopify = /^[1-9]\d*$/.test(String(product.shopify?.productId || product.shopify?.identifiers?.productId || product.shopifyProductId || ""));
  const registered = Boolean(currentSubscription && (currentSubscription.status === "active" || currentSubscription.startDate));
  const thumbnail = Boolean(product.vendor?.media?.thumbnailUrl);
  const missingThumbnail = Boolean(saved.requirements?.thumbnail) && !thumbnail;
  const missingMedia = Number(saved.requirements?.mediaCount || 0) > (product.vendor?.media?.gallery?.length || 0);
  const completed = shopify && registered && !missingThumbnail && !missingMedia;
  const awaitingPayment = !completed && shopify && owned.some(s => ["pending", "payment_failed"].includes(s.status));
  const lastActivity = iso(saved.updatedAt) || iso(product.vendor?.metadata?.updatedAt) || iso(product.updatedAt) || iso(product.createdAt);
  const recentlyActive = saved.status === "in_progress" && Boolean(lastActivity && now - Date.parse(lastActivity) < 15 * 60 * 1000);
  const status = completed ? "completed" : awaitingPayment ? "awaiting_payment" : saved.status === "failed" ? "failed" : recentlyActive ? "in_progress" : "incomplete";
  const labels: Record<string, string> = { completed: "Registration completed", awaiting_payment: "Registration incomplete — payment pending", failed: "Registration failed", in_progress: "Registration in progress", incomplete: "Registration incomplete" };
  const missing = [missingThumbnail && "thumbnail upload", missingMedia && "selected product media", !shopify && "Shopify product", !owned.length && "subscription", Boolean(owned.length) && !currentSubscription && !awaitingPayment && "current subscription link", awaitingPayment && "subscription payment"].filter(Boolean) as string[];
  const stage = completed ? "completed" : awaitingPayment ? "awaiting_payment" : saved.stage || (thumbnail ? "thumbnail_saved" : "product_saved");
  return {
    status, label: labels[status], lastStage: stageLabels[stage] || "Product details saved", lastActivity,
    completedAt: iso(saved.completedAt), subscriptionId: currentSubscription?.id || saved.subscriptionId || null,
    planName: currentSubscription?.plan?.planName || owned[0]?.plan?.planName || saved.selectedPlan?.planName || null,
    lastError: !completed && typeof saved.lastError === "string" ? saved.lastError : null,
    message: completed ? "Product, Shopify linkage and subscription records are saved."
      : awaitingPayment ? "Product and subscription details are saved. Payment has not been completed."
      : recentlyActive ? "The vendor is completing registration. Refresh to see the latest progress."
      : `Saved product details are present, but registration has not finished.${missing.length ? ` Still missing: ${missing.join(", ")}.` : ""} The saved records do not establish whether the vendor left the page or encountered an error.`,
    checks: [
      { label: "Product details", saved: true },
      { label: "Thumbnail", saved: thumbnail, optional: !saved.requirements?.thumbnail },
      { label: "Product media", saved: (product.vendor?.media?.gallery?.length || 0) >= Math.max(1, Number(saved.requirements?.mediaCount || 0)), optional: !Number(saved.requirements?.mediaCount || 0) },
      { label: "Shopify product", saved: shopify },
      { label: "Subscription", saved: owned.length > 0 },
      { label: "Current subscription link", saved: Boolean(currentSubscription) },
    ],
  };
}

export async function getProductSubmissionSummary(db: Firestore, product: Record<string, any>) {
  if (!product.submission && (product.source === "shopify" || !product.vendorId || !product.vendor?.basic?.productName)) return null;
  const [subscriptions, current] = await Promise.all([
    db.collection("subscriptions").where("productId", "==", product.id).get(),
    db.collection("products").doc(product.id).collection("subscription").doc("current").get(),
  ]);
  return summarizeProductSubmission(product, subscriptions.docs.map(d => ({ ...d.data(), id: d.id })), current.exists ? current.data() || null : null);
}
