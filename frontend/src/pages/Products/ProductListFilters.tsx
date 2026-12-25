import { emptyProductListFilters, productFilterError, productSourceLabels, type ProductListFilters as Filters } from "./productListFilterState";

type Props = {
  id: string;
  filters: Filters;
  onChange: (filters: Filters) => void;
  exporting: boolean;
  onExport: () => void;
  exportError: string;
};
const inputClass = "h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";
export default function ProductListFilters({ id, filters, onChange, exporting, onExport, exportError }: Props) {
  const error = productFilterError(filters);
  return <div className="space-y-2 rounded-lg border border-gray-200 p-3 dark:border-gray-700">
    <div className="flex flex-wrap items-end gap-3">
      <label htmlFor={`${id}-date-field`} className="flex flex-col gap-1 text-xs text-gray-600 dark:text-gray-300">Date field
        <select id={`${id}-date-field`} value={filters.dateField} disabled={exporting} onChange={e => onChange({ ...filters, dateField: e.target.value as Filters["dateField"] })} className={inputClass}>
          <option value="createdAt">Created date</option><option value="updatedAt">Updated date</option><option value="claimedAt">Claimed date</option>
        </select>
      </label>
      <label htmlFor={`${id}-from`} className="flex flex-col gap-1 text-xs text-gray-600 dark:text-gray-300">From date
        <input id={`${id}-from`} type="date" min="1970-01-01" value={filters.fromDate} disabled={exporting} max={filters.toDate || undefined} onChange={e => onChange({ ...filters, fromDate: e.target.value })} className={inputClass} />
      </label>
      <label htmlFor={`${id}-to`} className="flex flex-col gap-1 text-xs text-gray-600 dark:text-gray-300">To date
        <input id={`${id}-to`} type="date" min={filters.fromDate || "1970-01-01"} value={filters.toDate} disabled={exporting} onChange={e => onChange({ ...filters, toDate: e.target.value })} className={inputClass} />
      </label>
      <label htmlFor={`${id}-source`} className="flex flex-col gap-1 text-xs text-gray-600 dark:text-gray-300">Source
        <select id={`${id}-source`} value={filters.source} disabled={exporting} onChange={e => onChange({ ...filters, source: e.target.value as Filters["source"] })} className={inputClass}>
          <option value="all">All sources</option>{Object.entries(productSourceLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <button type="button" disabled={exporting} onClick={() => onChange({ ...emptyProductListFilters })} className="h-10 rounded-lg border border-gray-300 px-3 text-sm text-gray-700 disabled:opacity-50 dark:border-gray-600 dark:text-gray-200">Reset filters</button>
      <button type="button" disabled={exporting || !!error} aria-busy={exporting} onClick={onExport} className="h-10 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white disabled:opacity-50">{exporting ? "Exporting…" : "Export CSV"}</button>
    </div>
    <p className="text-xs text-gray-500 dark:text-gray-400">Dates include the full day in IST. CSV exports all matching products across pages, including the current search.</p>
    {exporting && <p role="status" className="text-xs text-gray-500 dark:text-gray-400">Preparing your CSV download. Large exports may take up to two minutes.</p>}
    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    {exportError && <p role="alert" className="text-sm text-red-600">{exportError}</p>}
  </div>;
}

export function ProductOriginDetails({ product }: { product: { source?: string; createdAt?: string | null } }) {
  const date = product.createdAt ? new Date(product.createdAt) : null;
  const created = date && Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(date) + " IST" : "Date not recorded";
  return <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">{productSourceLabels[product.source || "unknown"] || "Unknown"} · {created}</span>;
}
