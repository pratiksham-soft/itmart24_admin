const test = require("node:test");
const assert = require("node:assert/strict");
const React = require("../../frontend/node_modules/react");
const { renderToStaticMarkup } = require("../../frontend/node_modules/react-dom/server");
const { load } = require("./helpers/editorialHarness");
const state = load("../../frontend/src/pages/Vendors/vendorListState.ts");
const defaults = state.emptyVendorListFilters;
const vendor = (changes = {}) => ({
  id: "vendor-1", businessName: "Acme", businessType: "Software", country: "India",
  onboardingStatus: "approved", agreement: true, taxRegistered: "yes", taxNumber: "TAX-1",
  regNo: "REG-1", contactName: "Ada", contactEmail: "ada@example.test", contactPhone: "+919876543210",
  email: "office@example.test", phone: "123", website: "https://example.test", address: "Mumbai",
  logoUrl: "", createdAt: "2026-12-23T18:30:00.000Z", updatedAt: "2026-12-24T18:29:59.999Z",
  ...changes,
});
const ids = rows => rows.map(row => row.id);

test("vendor filters combine search, business attributes, tax and agreement; missing values stay searchable", () => {
  const rows = [vendor(), vendor({ id: "vendor-2", country: "UK", agreement: false }),
    vendor({ id: "vendor-3", country: " India ", businessType: " software ", taxRegistered: "no" }),
    vendor({ id: "vendor-4", country: "", businessType: null, contactName: null })];
  assert.equal(state.filterVendors(rows, defaults, "").length, 4);
  const filters = { ...defaults, country: "value:india", businessType: "value:software", onboardingStatus: "value:approved", taxRegistered: "value:yes", agreement: "accepted" };
  assert.deepEqual(ids(state.filterVendors(rows, filters, "  ADA@EXAMPLE.TEST  ")), ["vendor-1"]);
  assert.deepEqual(ids(state.filterVendors(rows, defaults, "vendor-2")), ["vendor-2"]);
  assert.deepEqual(ids(state.filterVendors(rows, { ...defaults, agreement: "not-accepted" }, "")), ["vendor-2"]);
  assert.deepEqual(ids(state.filterVendors(rows, { ...defaults, country: "missing" }, "")), ["vendor-4"]);
  assert.equal(state.filterVendors(rows, defaults, "absent").length, 0);
  assert.equal(state.filterVendors(rows, defaults, "REG-1").length, 4);
  const options = state.vendorFilterOptions(rows, "country");
  assert.equal(options.length, 3);
  assert.ok(options.some(option => option.value === "missing" && option.label === "Not recorded"));
  assert.equal(options.filter(option => option.value === "value:india").length, 1);
});

test("date filters include the full IST day, handle open ranges and exclude missing timestamps only when filtering", () => {
  const rows = [
    vendor({ id: "before", createdAt: "2026-12-23T18:29:59.999Z" }),
    vendor({ id: "start", createdAt: "2026-12-23T18:30:00.000Z" }),
    vendor({ id: "end", createdAt: "2026-12-24T18:29:59.999Z" }),
    vendor({ id: "after", createdAt: "2026-12-24T18:30:00.000Z" }),
    vendor({ id: "missing", createdAt: null, updatedAt: null }),
    vendor({ id: "invalid", createdAt: "invalid", updatedAt: "invalid" }),
  ];
  const filters = { ...defaults, fromDate: "2026-12-24", toDate: "2026-12-24" };
  assert.deepEqual(ids(state.filterVendors(rows, filters, "")), ["start", "end"]);
  assert.deepEqual(ids(state.filterVendors(rows, { ...filters, toDate: "" }, "")), ["start", "end", "after"]);
  assert.deepEqual(ids(state.filterVendors(rows, { ...filters, fromDate: "" }, "")), ["before", "start", "end"]);
  assert.equal(state.filterVendors(rows, { ...filters, dateField: "updatedAt" }, "").length, 4);
  assert.equal(state.filterVendors(rows, defaults, "").length, 6);
  const reversed = { ...filters, fromDate: "2026-12-25" };
  assert.match(state.vendorFilterError(reversed), /From date/);
  assert.equal(state.filterVendors(rows, reversed, "").length, 0);
  assert.equal(state.formatVendorDate("2026-12-23T18:30:00.000Z"), "24 Dec 2026");
  assert.equal(state.formatVendorDate(null), "Not recorded");
});

test("CSV preserves Unicode, commas, quotes and line breaks, and neutralizes spreadsheet formulas", () => {
  const csv = state.buildVendorsCsv([vendor({ businessName: 'Caf?, "Tools"', address: "Line 1\nLine 2", contactName: " =1+1", email: "@SUM(A1)", phone: "-123", website: "\t=bad" })]);
  assert.ok(csv.startsWith("\uFEFF"));
  assert.ok(csv.includes('"Caf?, ""Tools"""'));
  assert.ok(csv.includes('"Line 1\nLine 2"'));
  for (const value of ["' =1+1", "'@SUM(A1)", "'-123", "'+919876543210", "'\t=bad"]) assert.ok(csv.includes(value), value);
  assert.ok(csv.includes('"Created At (UTC)"'));
  assert.ok(csv.endsWith("\r\n"));
  assert.doesNotMatch(csv, /undefined|null/);
});

test("vendor page exports all filtered pages, resets pagination, and blocks export after a loading failure", async () => {
  const originals = { fetch: global.fetch, document: global.document, window: global.window, create: URL.createObjectURL, revoke: URL.revokeObjectURL };
  const slots = [], deps = [], pendingEffects = [], downloads = [];
  let cursor = 0, effectCursor = 0, blob, failLoad = false;
  const data = Array.from({ length: 61 }, (_, index) => vendor({ id: "vendor-" + index, country: index < 55 ? "India" : "UK" }));
  const hooks = {
    useState(initial) { const i = cursor++; if (!(i in slots)) slots[i] = initial; return [slots[i], value => { slots[i] = typeof value === "function" ? value(slots[i]) : value; }]; },
    useMemo(fn) { return fn(); },
    useEffect(fn, next) { const i = effectCursor++; if (!deps[i] || next.some((value, n) => value !== deps[i][n])) { deps[i] = next; pendingEffects.push(fn); } },
  };
  const Stub = () => null;
  const Search = () => null, Filters = () => null;
  global.fetch = async () => ({ ok: !failLoad, json: async () => failLoad ? { success: false, message: "Load failed" } : { success: true, data } });
  global.document = { body: { appendChild() {} }, createElement: () => ({ click() { downloads.push(this.download); }, remove() {} }) };
  global.window = { setTimeout(fn) { fn(); } };
  URL.createObjectURL = value => { blob = value; return "blob:vendors"; };
  URL.revokeObjectURL = () => {};
  const Component = load("../../frontend/src/pages/Vendors/Vendors.tsx", {
    react: hooks, "react-router": { useSearchParams: () => [new URLSearchParams(), () => {}] },
    "../../components/common/ComponentCard": Stub, "../../components/ui/modal": { Modal: Stub },
    "../../components/ui/table": { Table: Stub, TableBody: Stub, TableCell: Stub, TableHeader: Stub, TableRow: Stub },
    "../Products/ProductSearchBar": Search, "./VendorDetailsModal": Stub, "./VendorListFilters": Filters,
    "./vendorListState": state, "../../config/api": { API_BASE_URL: "https://admin.invalid" },
  }).default;
  const walk = (node, found = []) => { if (Array.isArray(node)) node.forEach(item => walk(item, found)); else if (node && typeof node === "object") { found.push(node); walk(node.props?.children, found); } return found; };
  const render = () => { cursor = effectCursor = 0; const tree = Component(); while (pendingEffects.length) pendingEffects.shift()(); return walk(tree); };
  const settle = async () => { for (let i = 0; i < 10; i++) await Promise.resolve(); };
  const controls = tree => tree.find(node => node.type === Filters).props;
  try {
    render(); await settle(); let tree = render();
    tree.find(node => node.type === "button" && node.props.children === "Next").props.onClick();
    tree = render(); assert.ok(tree.some(node => node.type === "span" && Array.isArray(node.props.children) && node.props.children[0] === 26), "second page starts at vendor 26");
    controls(tree).onChange({ ...defaults, country: "value:india" });
    render(); tree = render();
    assert.equal(tree.find(node => node.type === "button" && node.props.children === "Previous").props.disabled, true);
    controls(tree).onExport();
    let csv = await blob.text();
    assert.equal(csv.trim().split("\r\n").length, 56, "header plus 55 matching vendors across three pages");
    assert.ok(csv.includes('"vendor-54"')); assert.ok(!csv.includes('"vendor-55"'));
    assert.match(downloads[0], /^vendors-.*\.csv$/);
    tree.find(node => node.type === Search).props.onChange("vendor-54"); render(); tree = render();
    controls(tree).onExport(); csv = await blob.text();
    assert.equal(csv.trim().split("\r\n").length, 2);
    controls(tree).onChange({ ...defaults, fromDate: "2026-12-25", toDate: "2026-12-24" }); render(); tree = render();
    assert.equal(controls(tree).exportDisabled, true);
    controls(tree).onExport(); assert.equal(downloads.length, 2);
    controls(tree).onChange({ ...defaults }); tree.find(node => node.type === Search).props.onChange(""); render(); tree = render();
    failLoad = true;
    await tree.find(node => typeof node.props?.onUpdated === "function").props.onUpdated();
    tree = render(); assert.equal(controls(tree).exportDisabled, true);
    controls(tree).onExport(); assert.equal(downloads.length, 2);
  } finally {
    global.fetch = originals.fetch; global.document = originals.document; global.window = originals.window;
    URL.createObjectURL = originals.create; URL.revokeObjectURL = originals.revoke;
  }
});


test("vendor filter controls expose data-derived choices and prevent invalid or empty exports", () => {
  const Filters = load("../../frontend/src/pages/Vendors/VendorListFilters.tsx", { "./vendorListState": state }).default;
  const props = { vendors: [vendor()], filters: defaults, onChange() {}, onExport() {}, exportError: "", exportDisabled: false };
  const html = renderToStaticMarkup(React.createElement(Filters, props));
  for (const label of ["Country", "Business type", "Onboarding status", "Tax registration", "Agreement", "Created date", "Updated date", "Reset filters", "Export CSV", "IST", "all matching vendors across pages"]) assert.ok(html.includes(label), label);
  assert.ok(html.includes('for="vendors-country"')); assert.ok(html.includes('id="vendors-country"'));
  assert.ok(html.includes('value="value:india"')); assert.ok(html.includes('value="value:approved"'));
  assert.doesNotMatch(html, /disabled=/);
  const invalid = renderToStaticMarkup(React.createElement(Filters, { ...props, filters: { ...defaults, fromDate: "2026-12-25", toDate: "2026-12-24" } }));
  assert.match(invalid, /role="alert"/); assert.match(invalid, /disabled=""/);
  const empty = renderToStaticMarkup(React.createElement(Filters, { ...props, exportDisabled: true, exportError: "Download failed" }));
  assert.match(empty, /disabled=""/); assert.match(empty, /Download failed/);
});
