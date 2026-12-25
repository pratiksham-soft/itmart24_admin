import type { Firestore } from "firebase-admin/firestore";
import { enrichProductsWithVendors } from "../utils/enrichProductsWithVendors";
import { applyProductCreatedDateRange, getStatusProductQuery, matchesProductListFilters, parseProductListFilters, productDateIso, productListMetadata, productListSearchMatches, PRODUCT_FILTER_FIELDS, type ProductListStatus } from "./productListFilters.service";

const json = (value: unknown) => value == null ? "" : JSON.stringify(value);
const columns: Array<[string, (p: any, s: any, linked: boolean) => unknown]> = [
  ["Product ID", p => p.id], ["Product name", p => p.vendor?.basic?.productName ?? p.shopify?.product?.title ?? "Unnamed Product"],
  ["Status", p => p.lifecycleStatus], ["Source", p => productListMetadata(p).source], ["Recorded source", p => p.source],
  ["Created at (UTC)", p => productListMetadata(p).createdAt], ["Updated at (UTC)", p => productListMetadata(p).updatedAt],
  ["Vendor ID", p => p.vendorId], ["Vendor business", p => p.vendorResolved?.businessName],
  ["Claimed", p => Boolean(p.ownership?.claimed)], ["Claimed by vendor ID", p => p.ownership?.claimedByVendorId],
  ["Claimed by business", p => p.claimedByBusinessName], ["Claimed at (UTC)", p => productListMetadata(p).claimedAt],
  ["Vendor profile URL", p => p.vendor_profile_url],
  ["Category ID", p => p.vendor?.basic?.categoryId], ["Category", p => p.vendor?.basic?.categoryName ?? p.vendor?.basic?.category ?? p.shopify?.product?.category],
  ["Subcategory ID", p => p.vendor?.basic?.subCategoryId], ["Subcategory", p => p.vendor?.basic?.subCategoryName],
  ["Product/service types (JSON)", p => json(p.vendor?.basic?.subSubCategories)],
  ["Description", p => p.vendor?.basic?.description ?? p.shopify?.product?.descriptionHtml],
  ["Keywords (JSON)", p => json(p.vendor?.basic?.keywords ?? p.shopify?.product?.tags)],
  ["Features (JSON)", p => json(p.vendor?.features)],
  ["Official URL", p => p.vendor?.productPlanPricing?.affiliateUrl ?? p.vendor?.pricing?.affiliateUrl], ["Demo URL", p => p.vendor?.basic?.demoLink],
  ["Product pricing (JSON)", p => json(p.vendor?.productPlanPricing ?? p.vendor?.pricing ?? p.shopify?.shopifyData?.variants)],
  ["Shopify product ID", p => p.shopify?.productId ?? p.shopify?.identifiers?.productId ?? p.shopifyProductId],
  ["Shopify status", p => p.shopify?.shopifyStatus ?? p.shopifyStatus],
  ["Shopify handle", p => p.shopify?.handle ?? p.shopify?.identifiers?.handle ?? p.shopify?.product?.handle],
  ["Shopify URL", p => p.shopify?.shopifyProductURL ?? p.shopify?.identifiers?.shopifyProductURL ?? p.shopifyProductURL],
  ["Thumbnail URL", p => p.vendor?.media?.thumbnailUrl], ["Gallery (JSON)", p => json((p.vendor?.media?.gallery ?? []).map((m: any) => ({ type: m.type, name: m.originalName, url: m.url, mimeType: m.mimeType, size: m.size })))],
  ["Registration status", p => p.submission?.status], ["Last registration step", p => p.submission?.stage],
  ["Registration error", p => p.submission?.lastError], ["Registration completed at (UTC)", p => productDateIso(p.submission?.completedAt)],
  ["Selected listing plan", p => p.submission?.selectedPlan?.planName], ["Selected listing plan ID", p => p.submission?.selectedPlan?.planId],
  ["Selected listing period ID", p => p.submission?.selectedPlan?.periodId],
  ["Thumbnail required", p => p.submission?.requirements?.thumbnail], ["Required gallery count", p => p.submission?.requirements?.mediaCount],
  ["Saved gallery count", p => p.vendor?.media?.gallery?.length ?? 0],
  ["Subscription ID", (_p, s) => s?.id], ["Current subscription linked", (_p, _s, linked) => linked],
  ["Subscription status", (_p, s) => s?.status], ["Listing plan", (_p, s) => s?.plan?.planName], ["Listing plan ID", (_p, s) => s?.plan?.planId],
  ["Billing period ID", (_p, s) => s?.plan?.periodId], ["Billing cycle", (_p, s) => s?.plan?.billingCycle ?? s?.plan?.periodLabel],
  ["Duration in months", (_p, s) => s?.plan?.durationInMonths], ["Auto renew", (_p, s) => s?.autoRenew],
  ["Listing plan price", (_p, s) => s?.plan?.price], ["Currency", (_p, s) => s?.plan?.currency],
  ["Subscription start (UTC)", (_p, s) => productDateIso(s?.startDate)], ["Subscription end (UTC)", (_p, s) => productDateIso(s?.endDate)],
  ["Payment provider", (_p, s) => s?.payment?.gateway], ["Payment status", (_p, s) => s?.payment?.status],
  ["Payment amount", (_p, s) => s?.payment?.amount], ["Payment currency", (_p, s) => s?.payment?.currency],
  ["Payment ID", (_p, s) => s?.payment?.paymentId], ["Order ID", (_p, s) => s?.payment?.orderId],
  ["Paid at (UTC)", (_p, s) => productDateIso(s?.payment?.paidAt)], ["Invoice ID", (_p, s) => s?.invoiceId],
];

export function csvCell(value: unknown): string {
  let text = String(value ?? "").replace(/\u0000/g, "");
  // Neutralize spreadsheet formulas, including values preceded by whitespace.
  if (/^[\s\uFEFF]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) text = "'" + text;
  return `"${text.replace(/"/g, '""')}"`;
}
export function productCsvRow(product: any, subscription: any = null, linked = false): string {
  return columns.map(([, read]) => csvCell(read(product, subscription, linked))).join(",") + "\r\n";
}
export const productCsvHeader = () => "\uFEFF" + columns.map(([label]) => csvCell(label)).join(",") + "\r\n";

async function readDocs(db: Firestore, refs: FirebaseFirestore.DocumentReference[]) {
  const result: FirebaseFirestore.DocumentSnapshot[] = [];
  for (let i = 0; i < refs.length; i += 200) result.push(...await db.getAll(...refs.slice(i, i + 200)));
  return result;
}
export async function buildProductListCsv(db: Firestore, status: ProductListStatus, query: Record<string, unknown>, options: { write?: (chunk: string) => void | Promise<void> } = {}) {
  const filters = parseProductListFilters(query);
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const { orderedQuery } = getStatusProductQuery(db, status);
  const chunks: string[] = [];
  const write = async (chunk: string) => { if (options.write) await options.write(chunk); else chunks.push(chunk); };
  await write(productCsvHeader());
  const snapshot = await applyProductCreatedDateRange(orderedQuery, filters).select(...PRODUCT_FILTER_FIELDS).get();
  const candidates = snapshot.docs.filter(doc => matchesProductListFilters(doc.data(), filters));
  let count = 0;
  for (let offset = 0; offset < candidates.length; offset += 200) {
    const docs = await readDocs(db, candidates.slice(offset, offset + 200).map(doc => doc.ref));
    const products = await enrichProductsWithVendors(docs.filter(doc => doc.exists).map(doc => ({ ...doc.data(), id: doc.id })));
    const matches = products.filter(p => productListSearchMatches(p, search));
    const currentDocs = await readDocs(db, matches.map(p => db.collection("products").doc(p.id).collection("subscription").doc("current")));
    const current = new Map(currentDocs.map(d => [d.ref.parent.parent!.id, d.exists ? d.data() : null]));
    const ids = [...new Set(matches.map(p => current.get(p.id)?.subscriptionId ?? p.submission?.subscriptionId).filter((id): id is string => typeof id === "string" && !!id && !id.includes("/")))];
    const subscriptionDocs = await readDocs(db, ids.map(id => db.collection("subscriptions").doc(id)));
    const subscriptions = new Map(subscriptionDocs.filter(d => d.exists).map(d => [d.id, { ...d.data(), id: d.id } as Record<string, any>]));
    const rows = matches.map(p => {
      const pointer = current.get(p.id)?.subscriptionId;
      const candidate = subscriptions.get(pointer ?? p.submission?.subscriptionId);
      const ownerId = p.ownership?.claimedByVendorId ?? p.vendorId;
      const subscription = candidate && candidate.productId === p.id && [p.vendorId, ownerId].includes(candidate.vendorId) ? candidate : null;
      return productCsvRow(p, subscription, !!subscription && pointer === subscription.id);
    }).join("");
    if (rows) await write(rows);
    count += matches.length;
  }
  return { csv: chunks.join(""), count };
}
