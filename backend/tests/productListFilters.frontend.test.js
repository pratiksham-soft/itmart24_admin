const test = require("node:test");
const assert = require("node:assert/strict");
const React = require("../../frontend/node_modules/react");
const { renderToStaticMarkup } = require("../../frontend/node_modules/react-dom/server");
const { load } = require("./helpers/editorialHarness");
const state = load("../../frontend/src/pages/Products/productListFilterState.ts");

test("filter controls render accessible dates, sources, reset and export with the date convention", () => {
  const mod = load("../../frontend/src/pages/Products/ProductListFilters.tsx", { "./productListFilterState": state });
  const html = renderToStaticMarkup(React.createElement(mod.default, { id: "pending", filters: state.emptyProductListFilters, onChange() {}, exporting: false, exportError: "", onExport() {} }));
  for (const text of ["From date", "To date", "Created date", "Updated date", "Claimed date", "Vendor", "Admin", "Shopify import", "Unknown", "Export CSV", "Reset filters", "IST", "all matching products across pages"]) assert.ok(html.includes(text), text);
  assert.match(html, /for="pending-from"/);assert.match(html, /id="pending-from"/);
  assert.doesNotMatch(html, /disabled=/, "Export remains available independently of list loading/count state");
  const busy = renderToStaticMarkup(React.createElement(mod.default, { id: "pending", filters: state.emptyProductListFilters, onChange() {}, exporting: true, exportError: "", onExport() {} }));
  assert.match(busy, /role="status"/);assert.match(busy, /Preparing your CSV download/);
});
test("client query preserves search and every filter; reversed ranges fail validation", () => {
  const filters = { source: "admin", fromDate: "2026-12-01", toDate: "2026-12-20", dateField: "updatedAt" };
  const params = state.productListQuery(filters, "  Product & Vendor  ");
  assert.equal(params.get("search"), "Product & Vendor");assert.equal(params.get("source"), "admin");assert.equal(params.get("fromDate"), filters.fromDate);assert.equal(params.get("toDate"), filters.toDate);assert.equal(params.get("dateField"), "updatedAt");
  assert.ok(state.productFilterError({ ...filters, fromDate: "2027-01-01" }));
});

test("shared hook resets filtered pagination, ignores stale responses and downloads authenticated full-list CSV", async () => {
  const originals = { fetch: global.fetch, window: global.window, document: global.document, create: URL.createObjectURL, revoke: URL.revokeObjectURL };
  const slots = [], refs = [], dependencies = [];let cursor = 0, refCursor = 0, effectCursor = 0;
  const scheduled = [], requests = [], anchors = [];
  const hooks = {
    useState(initial) { const i = cursor++;if (!(i in slots)) slots[i] = initial;return [slots[i], value => { slots[i] = typeof value === "function" ? value(slots[i]) : value; }]; },
    useRef(initial) { const i = refCursor++;return refs[i] ??= { current: initial }; },
    useEffect(fn, deps) { const i = effectCursor++;if (!dependencies[i] || deps.some((d, n) => d !== dependencies[i][n])) { dependencies[i] = deps;scheduled.push(fn); } },
  };
  let deferred = null, exportMode = "success", exportTimeout, cleared = 0;
  global.window = { setTimeout: (fn, ms) => { if(ms === 120000) exportTimeout=fn;else fn();return ms; }, clearTimeout(ms) { if(ms === 120000) cleared++; } };
  global.document = { body: { appendChild: anchor => anchors.push(anchor) }, createElement: () => ({ click() { this.clicked = true; }, remove() {} }) };
  URL.createObjectURL = () => "blob:fixture";URL.revokeObjectURL = () => {};
  global.fetch = async (url, options) => {
    requests.push({ url: new URL(url), options });
    if (url.includes("/export/")) {
      if(exportMode === "http-error") return {ok:false};
      if(exportMode === "stalled") return new Promise((resolve,reject)=>options.signal.addEventListener("abort",()=>reject(new DOMException("Aborted","AbortError")),{once:true}));
      if(exportMode === "body-stalled") return {ok:true,headers:new Headers({"content-type":"text/csv"}),blob:()=>new Promise((resolve,reject)=>options.signal.addEventListener("abort",()=>reject(new DOMException("Aborted","AbortError")),{once:true}))};
      return { ok: true, headers: new Headers({"content-type":exportMode === "html" ? "text/html" : "text/csv"}), blob: async () => new Blob(["CSV"]) };
    }
    if (deferred) { const waiting = deferred;deferred = null;return new Promise(resolve => { waiting.resolve = resolve; }); }
    return { ok: true, json: async () => ({ success: true, data: [{ id: "fresh" }], count: 70, totalPages: 3 }) };
  };
  try {
    const mod = load("../../frontend/src/pages/Products/usePaginatedStatusProducts.ts", { react: hooks, "../../services/adminApi": { getAdminAuthHeaders: () => ({ Authorization: "Bearer fixture-admin" }), readApiError: async () => "Export failed" }, "./productListFilterState": state });
    const render = () => { cursor = refCursor = effectCursor = 0;const result = mod.usePaginatedStatusProducts({ endpoint: "https://admin.invalid/api/products/pending" });while (scheduled.length) scheduled.shift()();return result; };
    const settle = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };
    render();await settle();let result = render();result.handlePageClick(2);render();await settle();result = render();assert.equal(result.page, 2);
    const old = {};deferred = old;const pending = result.refetchProducts();
    result.setFilters({ ...state.emptyProductListFilters, source: "vendor", fromDate: "2026-12-01" });render();await settle();
    old.resolve({ ok: true, json: async () => ({ success: true, data: [{ id: "stale" }], count: 1 }) });await pending;
    result = render();assert.equal(result.page, 1);assert.equal(result.products[0].id, "fresh");
    assert.equal(requests.at(-1).url.searchParams.get("source"), "vendor");assert.equal(requests.at(-1).url.searchParams.get("fromDate"), "2026-12-01");
    result.setSearchQuery("New product");result = render();await result.exportCsv();
    const exported = requests.find(r => r.url.pathname.includes("/export/"));assert.ok(exported);assert.equal(exported.url.pathname, "/api/products/export/pending");assert.equal(exported.url.searchParams.get("page"), null);assert.equal(exported.url.searchParams.get("source"), "vendor");assert.equal(exported.url.searchParams.get("search"), "New product");assert.equal(exported.options.headers.Authorization, "Bearer fixture-admin");assert.equal(anchors.length, 1);assert.equal(anchors[0].clicked, true);assert.match(anchors[0].download, /^products-pending-.*\.csv$/);
    assert.equal(render().exporting,false);assert.equal(cleared,1);
    for(const mode of ["stalled","body-stalled"]) {
      exportMode=mode;const pendingExport=render().exportCsv();await settle();
      assert.equal(render().exporting,true);exportTimeout();await pendingExport;
      result=render();assert.equal(result.exporting,false);assert.match(result.exportError,/timed out/);
    }
    exportMode="http-error";await result.exportCsv();result=render();assert.equal(result.exporting,false);assert.equal(result.exportError,"Export failed");
    exportMode="html";await result.exportCsv();result=render();assert.match(result.exportError,/did not return a CSV/);assert.equal(anchors.length,1);
    exportMode="success";await result.exportCsv();result=render();assert.equal(result.exporting,false);assert.equal(result.exportError,"");assert.equal(anchors.length,2);
  } finally { global.fetch = originals.fetch;global.window = originals.window;global.document = originals.document;URL.createObjectURL = originals.create;URL.revokeObjectURL = originals.revoke; }
});
