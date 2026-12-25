import type { Firestore, Query } from "firebase-admin/firestore";

export const PRODUCT_LIST_STATUSES = ["pending", "active", "claimed", "rejected", "on-hold"] as const;
export type ProductListStatus = typeof PRODUCT_LIST_STATUSES[number];
export type ProductSource = "vendor" | "admin" | "shopify" | "unknown";
export type ProductDateField = "createdAt" | "updatedAt" | "claimedAt";
export type ProductListFilters = {
  source: ProductSource | "all";
  dateField: ProductDateField;
  fromDate: string;
  toDate: string;
  fromMs: number | null;
  toExclusiveMs: number | null;
};
const IST_OFFSET_MS = 330 * 60 * 1000;
const badFilter = (message: string) => Object.assign(new Error(message), { statusCode: 400 });
const readQuery = (query: Record<string, unknown>, name: string) => {
  const value = query[name];
  if (value == null || value === "") return "";
  if (typeof value !== "string") throw badFilter(`Invalid ${name} filter.`);
  return value.trim();
};
function dateStart(value: string): number | null {
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number(value.slice(0, 4)) < 1970) throw badFilter("Dates must use YYYY-MM-DD.");
  const ms = Date.parse(`${value}T00:00:00.000Z`);
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== value) throw badFilter("Invalid calendar date.");
  return ms - IST_OFFSET_MS;
}
export function parseProductListFilters(query: Record<string, unknown>): ProductListFilters {
  const source = readQuery(query, "source") || "all";
  const dateField = readQuery(query, "dateField") || "createdAt";
  if (!["all", "vendor", "admin", "shopify", "unknown"].includes(source)) throw badFilter("Invalid product source.");
  if (!["createdAt", "updatedAt", "claimedAt"].includes(dateField)) throw badFilter("Invalid date field.");
  const fromDate = readQuery(query, "fromDate"), toDate = readQuery(query, "toDate");
  const fromMs = dateStart(fromDate), toMs = dateStart(toDate);
  if (fromMs !== null && toMs !== null && fromMs > toMs) throw badFilter("From date must be on or before To date.");
  return { source: source as ProductListFilters["source"], dateField: dateField as ProductDateField, fromDate, toDate, fromMs, toExclusiveMs: toMs === null ? null : toMs + 86400000 };
}
export function productDateIso(value: any): string | null {
  if (value == null || value === "") return null;
  try {
    const seconds = value.seconds ?? value._seconds;
    const date = value.toDate?.() ?? (seconds != null ? new Date(Number(seconds) * 1000 + Number(value.nanoseconds ?? value._nanoseconds ?? 0) / 1e6) : new Date(value));
    return Number.isFinite(date.getTime()) ? date.toISOString() : null;
  } catch { return null; }
}
export function resolveProductSource(product: Record<string, any>): ProductSource {
  const raw = String(product.source ?? "").trim().toLowerCase();
  if (["admin", "admin_portal", "admin-portal"].includes(raw)) return "admin";
  if (["vendor", "vendors", "vendor_portal", "vendor-portal"].includes(raw)) return "vendor";
  if (["shopify", "shopify_import", "shopify-import"].includes(raw)) return "shopify";
  // Preserve unsupported recorded origins instead of guessing who created them.
  if (raw) return "unknown";
  if (product.createdByAdminId || product.createdBy?.role === "admin") return "admin";
  if (product.submission?.schemaVersion || (product.vendor?.basic?.productName && product.vendorId && product.vendorId !== "unknown")) return "vendor";
  if (product.shopify?.product && (product.shopify?.identifiers?.productId || product.shopify?.productId)) return "shopify";
  return "unknown";
}
export function productListMetadata(product: Record<string, any>) {
  return {
    source: resolveProductSource(product), recordedSource: String(product.source ?? ""),
    createdAt: productDateIso(product.createdAt ?? product.vendor?.metadata?.createdAt),
    updatedAt: productDateIso(product.updatedAt ?? product.vendor?.metadata?.updatedAt ?? product.shopify?.updatedAt),
    claimedAt: productDateIso(product.ownership?.claimedAt),
  };
}
export function matchesProductListFilters(product: Record<string, any>, filters: ProductListFilters): boolean {
  const meta = productListMetadata(product);
  if (filters.source !== "all" && meta.source !== filters.source) return false;
  if (filters.fromMs === null && filters.toExclusiveMs === null) return true;
  const date = meta[filters.dateField];
  if (!date) return false;
  const ms = Date.parse(date);
  return (filters.fromMs === null || ms >= filters.fromMs) && (filters.toExclusiveMs === null || ms < filters.toExclusiveMs);
}
export const PRODUCT_FILTER_FIELDS = ["source", "createdByAdminId", "createdBy.role", "vendorId", "submission.schemaVersion", "vendor.basic.productName", "shopify.product.title", "shopify.product.handle", "shopify.productId", "shopify.identifiers.productId", "createdAt", "updatedAt", "vendor.metadata.createdAt", "vendor.metadata.updatedAt", "shopify.updatedAt", "ownership.claimedAt"];
export function applyProductCreatedDateRange(query: Query, filters: ProductListFilters): Query {
  if (filters.dateField !== "createdAt") return query;
  if (filters.fromMs !== null) query = query.where("createdAt", ">=", new Date(filters.fromMs));
  if (filters.toExclusiveMs !== null) query = query.where("createdAt", "<", new Date(filters.toExclusiveMs));
  return query;
}
export function getStatusProductQuery(db: Firestore, status: ProductListStatus): { filterQuery: Query; orderedQuery: Query } {
  let filterQuery: Query = db.collection("products");
  if (status === "claimed") filterQuery = filterQuery.where("ownership.claimed", "==", true).where("lifecycleStatus", "==", "pending");
  else filterQuery = filterQuery.where("lifecycleStatus", "==", status);
  if (status === "pending") filterQuery = filterQuery.where("ownership.claimed", "!=", true);
  if (status === "active") filterQuery = filterQuery.where("shopify.shopifyStatus", "==", "active");
  const orderedQuery = status === "pending" ? filterQuery.orderBy("ownership.claimed").orderBy("createdAt", "desc") : filterQuery.orderBy("createdAt", "desc");
  return { filterQuery, orderedQuery };
}

export const productListSearchMatches = (product: Record<string, any>, search: string) => {
  const query = search.trim().toLowerCase();
  return !query || [product.id, product.vendorId, product.vendorResolved?.businessName, product.lifecycleStatus,
    product.vendor?.basic?.subCategoryName ?? "-", product.vendor?.basic?.productName ?? product.shopify?.product?.title ?? "Unnamed Product",
    product.vendor?.basic?.category ?? product.shopify?.product?.category ?? "-",
    product.vendor?.basic?.description ?? product.shopify?.product?.descriptionHtml ?? "",
    product.vendor?.pricing?.selectedPlan ?? product.shopify?.shopifyData?.metafields?.plan ?? "default",
    Number(product.vendor?.pricing?.price ?? product.shopify?.shopifyData?.variants?.[0]?.price ?? 0),
  ].some(value => String(value ?? "").trim().toLowerCase().includes(query));
};
