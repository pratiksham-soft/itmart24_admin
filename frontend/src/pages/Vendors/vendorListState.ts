export type Vendor = {
  id: string;
  businessName: string;
  businessType: string;
  country: string;
  website: string;
  address: string;
  agreement: boolean;
  contactEmail: string;
  contactName: string;
  contactPhone: string;
  email: string;
  phone: string;
  regNo: string;
  taxNumber: string;
  taxRegistered: string;
  onboardingStatus: string;
  logoUrl: string;
  createdAt: string | null;
  updatedAt: string | null;
};

export type VendorListFilters = {
  dateField: "createdAt" | "updatedAt";
  fromDate: string;
  toDate: string;
  country: string;
  businessType: string;
  onboardingStatus: string;
  agreement: "" | "accepted" | "not-accepted";
  taxRegistered: string;
};

export const emptyVendorListFilters: VendorListFilters = {
  dateField: "createdAt", fromDate: "", toDate: "", country: "",
  businessType: "", onboardingStatus: "", agreement: "", taxRegistered: "",
};

export const vendorFilterFields = [
  { key: "country", label: "Country", allLabel: "All countries" },
  { key: "businessType", label: "Business type", allLabel: "All business types" },
  { key: "onboardingStatus", label: "Onboarding status", allLabel: "All statuses" },
  { key: "taxRegistered", label: "Tax registration", allLabel: "All tax registrations" },
] as const;

const normalize = (value: unknown) => String(value ?? "").trim().toLowerCase();
// Prefix recorded values so literal vendor text cannot collide with the missing-value option.
const optionValue = (value: unknown) => normalize(value) ? `value:${normalize(value)}` : "missing";

export function vendorFilterOptions(vendors: Vendor[], field: typeof vendorFilterFields[number]["key"]) {
  const options = new Map<string, string>();
  for (const vendor of vendors) {
    const value = optionValue(vendor[field]);
    if (!options.has(value)) options.set(value, String(vendor[field] ?? "").trim() || "Not recorded");
  }
  return Array.from(options, ([value, label]) => ({ value, label }))
    .sort((left, right) => left.label.localeCompare(right.label));
}

export const vendorFilterError = (filters: VendorListFilters) =>
  filters.fromDate && filters.toDate && filters.fromDate > filters.toDate
    ? "From date must be on or before To date." : "";

export function filterVendors(vendors: Vendor[], filters: VendorListFilters, search: string) {
  if (vendorFilterError(filters)) return [];
  const query = normalize(search);
  const from = filters.fromDate ? Date.parse(`${filters.fromDate}T00:00:00+05:30`) : null;
  const to = filters.toDate ? Date.parse(`${filters.toDate}T23:59:59.999+05:30`) : null;
  return vendors.filter(vendor => {
    if (vendorFilterFields.some(({ key }) => filters[key] && optionValue(vendor[key]) !== filters[key])) return false;
    if (filters.agreement && Boolean(vendor.agreement) !== (filters.agreement === "accepted")) return false;
    if (from !== null || to !== null) {
      const time = Date.parse(vendor[filters.dateField] || "");
      if (!Number.isFinite(time) || (from !== null && time < from) || (to !== null && time > to)) return false;
    }
    return !query || [
      vendor.id, vendor.businessName, vendor.contactName, vendor.contactEmail,
      vendor.email, vendor.phone, vendor.contactPhone, vendor.country, vendor.businessType,
      vendor.website, vendor.regNo, vendor.onboardingStatus, vendor.taxNumber,
    ].some(value => normalize(value).includes(query));
  });
}

const csvCell = (value: unknown) => {
  let text = String(value ?? "");
  // Keep spreadsheet applications from interpreting vendor-supplied values as formulas.
  if (/^[\s\uFEFF]*[=+@-]/.test(text) || /^[\t\r\n]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

export function buildVendorsCsv(vendors: Vendor[]) {
  const headers = [
    "Vendor ID", "Business Name", "Business Type", "Country", "Onboarding Status",
    "Agreement Accepted", "Tax Registered", "Tax Number", "Registration Number",
    "Contact Name", "Contact Email", "Contact Phone", "Email", "Phone", "Website",
    "Address", "Logo URL", "Created At (UTC)", "Updated At (UTC)",
  ];
  const rows = vendors.map(vendor => [
    vendor.id, vendor.businessName, vendor.businessType, vendor.country, vendor.onboardingStatus,
    vendor.agreement ? "Yes" : "No", vendor.taxRegistered, vendor.taxNumber, vendor.regNo,
    vendor.contactName, vendor.contactEmail, vendor.contactPhone, vendor.email, vendor.phone,
    vendor.website, vendor.address, vendor.logoUrl, vendor.createdAt, vendor.updatedAt,
  ]);
  return "\uFEFF" + [headers, ...rows].map(row => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

export function formatVendorDate(value: string | null) {
  const date = value ? new Date(value) : null;
  return date && Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(date)
    : "Not recorded";
}
