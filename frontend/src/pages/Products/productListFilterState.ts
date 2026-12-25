export type ProductListFilters = {
  fromDate: string;
  toDate: string;
  dateField: "createdAt" | "updatedAt" | "claimedAt";
  source: "all" | "vendor" | "admin" | "shopify" | "unknown";
};
export const emptyProductListFilters: ProductListFilters = { fromDate: "", toDate: "", dateField: "createdAt", source: "all" };
export const productSourceLabels: Record<string, string> = { vendor: "Vendor", admin: "Admin", shopify: "Shopify import", unknown: "Unknown" };
export const productFilterError = (filters: ProductListFilters) => filters.fromDate && filters.toDate && filters.fromDate > filters.toDate ? "From date must be on or before To date." : "";
export function productListQuery(filters: ProductListFilters, search: string) {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (filters.source !== "all") params.set("source", filters.source);
  params.set("dateField", filters.dateField);
  if (filters.fromDate) params.set("fromDate", filters.fromDate);
  if (filters.toDate) params.set("toDate", filters.toDate);
  return params;
}
