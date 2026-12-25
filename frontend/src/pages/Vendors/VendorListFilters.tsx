import {
  emptyVendorListFilters, vendorFilterError, vendorFilterFields, vendorFilterOptions,
  type Vendor, type VendorListFilters as Filters,
} from "./vendorListState";

type Props = {
  vendors: Vendor[];
  filters: Filters;
  onChange: (filters: Filters) => void;
  onExport: () => void;
  exportError: string;
  exportDisabled: boolean;
};

const inputClass = "h-10 min-w-0 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";
const labelClass = "flex min-w-0 flex-col gap-1 text-xs text-gray-600 dark:text-gray-300";

export default function VendorListFilters({ vendors, filters, onChange, onExport, exportError, exportDisabled }: Props) {
  const error = vendorFilterError(filters);
  return (
    <div className="space-y-2 rounded-lg border border-gray-200 p-3 dark:border-gray-700">
      <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label htmlFor="vendors-date-field" className={labelClass}>
          Date field
          <select id="vendors-date-field" value={filters.dateField} onChange={event => onChange({ ...filters, dateField: event.target.value as Filters["dateField"] })} className={inputClass}>
            <option value="createdAt">Created date</option>
            <option value="updatedAt">Updated date</option>
          </select>
        </label>
        <label htmlFor="vendors-from" className={labelClass}>
          From date
          <input id="vendors-from" type="date" min="1970-01-01" max={filters.toDate || undefined} value={filters.fromDate} onChange={event => onChange({ ...filters, fromDate: event.target.value })} className={inputClass} />
        </label>
        <label htmlFor="vendors-to" className={labelClass}>
          To date
          <input id="vendors-to" type="date" min={filters.fromDate || "1970-01-01"} value={filters.toDate} onChange={event => onChange({ ...filters, toDate: event.target.value })} className={inputClass} />
        </label>
        {vendorFilterFields.map(({ key, label, allLabel }) => (
          <label key={key} htmlFor={`vendors-${key}`} className={labelClass}>
            {label}
            <select id={`vendors-${key}`} value={filters[key]} onChange={event => onChange({ ...filters, [key]: event.target.value })} className={inputClass}>
              <option value="">{allLabel}</option>
              {vendorFilterOptions(vendors, key).map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
        ))}
        <label htmlFor="vendors-agreement" className={labelClass}>
          Agreement
          <select id="vendors-agreement" value={filters.agreement} onChange={event => onChange({ ...filters, agreement: event.target.value as Filters["agreement"] })} className={inputClass}>
            <option value="">All agreements</option>
            <option value="accepted">Accepted</option>
            <option value="not-accepted">Not accepted</option>
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button type="button" onClick={() => onChange({ ...emptyVendorListFilters })} className="h-10 rounded-lg border border-gray-300 px-3 text-sm text-gray-700 dark:border-gray-600 dark:text-gray-200">Reset filters</button>
        <button type="button" disabled={exportDisabled || !!error} onClick={onExport} className="h-10 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50">Export CSV</button>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">Dates include the full day in IST. CSV exports all matching vendors across pages, including the current search.</p>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {exportError && <p role="alert" className="text-sm text-red-600">{exportError}</p>}
    </div>
  );
}
