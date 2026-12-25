const test = require("node:test");
const assert = require("node:assert/strict");
const { load } = require("./helpers/editorialHarness");
const filters = load("services/productListFilters.service.ts");
const { Readable } = require("node:stream");
const csvParser = require("csv-parser");

test("inclusive IST dates include midnight/end of day and exclude the next day", () => {
  const f = filters.parseProductListFilters({ fromDate: "2026-12-20", toDate: "2026-12-20" });
  for (const [date, expected] of [["2026-12-19T18:29:59.999Z", false], ["2026-12-19T18:30:00.000Z", true], ["2026-12-20T18:29:59.999Z", true], ["2026-12-20T18:30:00.000Z", false]]) assert.equal(filters.matchesProductListFilters({ createdAt: date }, f), expected, date);
  assert.equal(filters.matchesProductListFilters({}, f), false);
  assert.equal(filters.matchesProductListFilters({}, filters.parseProductListFilters({})), true);
});
test("date filters support open ranges, claimed/updated dates and serialized Firestore timestamps", () => {
  const p = { createdAt: "2025-01-01", updatedAt: { seconds: Date.parse("2026-12-20T05:00:00Z") / 1000 }, ownership: { claimedAt: { _seconds: Date.parse("2026-12-21T05:00:00Z") / 1000 } } };
  assert.equal(filters.matchesProductListFilters(p, filters.parseProductListFilters({ dateField: "updatedAt", fromDate: "2026-12-20" })), true);
  assert.equal(filters.matchesProductListFilters(p, filters.parseProductListFilters({ dateField: "claimedAt", toDate: "2026-12-20" })), false);
  assert.equal(filters.productDateIso({ seconds: 0 }), "1970-01-01T00:00:00.000Z");
});
test("invalid dates, reversed ranges and unsupported filters are rejected", () => {
  for (const query of [{ fromDate: "2026-02-30" }, { toDate: "20-12-2026" }, { fromDate: "2026-12-21", toDate: "2026-12-20" }, { source: "injected" }, { dateField: "password" }, { source: ["vendor", "admin"] }]) assert.throws(() => filters.parseProductListFilters(query), error => error.statusCode === 400);
});
test("source resolution distinguishes vendor drafts, Admin and legacy Shopify imports", () => {
  for (const [record, expected] of [[{ source: "admin" }, "admin"], [{ source: "vendor" }, "vendor"], [{ source: "shopify" }, "shopify"], [{ vendorId: "v1", vendor: { basic: { productName: "Vendor product" } } }, "vendor"], [{ vendorId: "unknown", shopify: { product: { title: "Imported" }, identifiers: { productId: 1 } } }, "shopify"], [{ createdByAdminId: 1 }, "admin"], [{ source: "other" }, "unknown"], [{}, "unknown"]]) assert.equal(filters.resolveProductSource(record), expected);
});

function memoryDatabase(initial) {
  const records = new Map(Object.entries(initial));
  const reads = [];
  const valueAt = (record, path) => path.split(".").reduce((value, key) => value?.[key], record);
  const ref = path => ({ path, id: path.split("/").at(-1), parent: { parent: { id: path.split("/").at(-3) } }, collection: name => ref(path + "/" + name), doc: id => ref(path + "/" + id) });
  const snap = path => ({ id: path.split("/").at(-1), ref: ref(path), exists: records.has(path), data: () => records.get(path) });
  function query(path, predicates = [], order = [], start = 0, limit = Infinity) {
    const data = () => [...records].filter(([key, record]) => key.startsWith(path + "/") && key.split("/").length === path.split("/").length + 1 && predicates.every(([field, op, value]) => { const raw = valueAt(record, field), actual = value instanceof Date ? Date.parse(raw) : raw, expected = value instanceof Date ? value.getTime() : value;return op === "==" ? actual === expected : op === ">=" ? actual >= expected : op === "<" ? actual < expected : actual !== undefined && actual !== expected; }) && order.every(([field]) => valueAt(record, field) !== undefined)).sort((a, b) => {
      for (const [field, direction] of order) { const x = valueAt(a[1], field), y = valueAt(b[1], field); if (x !== y) return (x < y ? -1 : 1) * (direction === "desc" ? -1 : 1); } return 0;
    });
    return { ...ref(path), where: (field, op, value) => query(path, [...predicates, [field, op, value]], order, start, limit), orderBy: (field, direction) => query(path, predicates, [...order, [field, direction]], start, limit), offset: n => query(path, predicates, order, n, limit), limit: n => query(path, predicates, order, start, n), select: (...fields) => { reads.push({ projection: fields });return query(path, predicates, order, start, limit); }, count: () => ({ get: async () => ({ data: () => ({ count: data().length }) }) }), get: async () => ({ docs: data().slice(start, start + limit).map(([key]) => snap(key)) }) };
  }
  return { records, reads, collection: name => query(name), getAll: async (...refs) => { reads.push({ fullDocs: refs.length });return refs.map(r => snap(r.path)); } };
}
const enrich = async products => products.map(p => ({ ...p, vendorResolved: { businessName: p.vendorId === "v1" ? "Vendor, Business" : "Other" } }));
const exportModule = load("services/productListExport.service.ts", { "../utils/enrichProductsWithVendors": { enrichProductsWithVendors: enrich }, "./productListFilters.service": filters });
function productsRouter(db) {
  const unused = new Proxy({}, { get: (_, key) => key === "__esModule" ? false : () => { throw Error("Unexpected dependency " + String(key)); } });
  const mocks = { "../config/firebase": { firestore: db }, "firebase-admin": { __esModule: true, default: {} }, "../utils/enrichProductsWithVendors": { enrichProductsWithVendors: enrich }, "../services/productSubmission.service": unused };
  for (const name of ["shopifyProductSync", "shopifyProductImport", "productsSyncLogs.service", "productsSyncProgress.service", "firestoreExport.service", "productDeletion.service"]) mocks["../services/" + name] = unused;
  mocks["../utils/urlValidation"] = unused;
  return load("routes/products.routes.ts", mocks).default;
}
const invoke = (router, url, query = {}, token = "") => new Promise((resolve, reject) => {
  const result = { status: 200, headers: {} };
  const req = { method: "GET", url, query, headers: { authorization: token }, socket: {}, connection: {} };
  let body = "";
  const res = { status(code) { result.status = code; return this; }, setHeader(key, value) { result.headers[key] = value; }, json(body) { resolve({ ...result, body }); }, send(body) { resolve({ ...result, body }); }, write(chunk) { body += chunk;return true; }, end() { resolve({ ...result, body }); } };
  router.handle(req, res, error => error ? reject(error) : resolve({ status: 404 }));
});
const parseCsv = text => new Promise((resolve, reject) => { const rows = []; Readable.from([text.replace(/^\uFEFF/, "")]).pipe(csvParser()).on("data", row => rows.push(row)).on("end", () => resolve(rows)).on("error", reject); });

for (const status of filters.PRODUCT_LIST_STATUSES) test(status + " filters before pagination and exports every matching row with identical IDs", async () => {
  const initial = {};
  for (let i = 1; i <= 5; i++) initial["products/p" + i] = { vendorId: "v1", source: i === 5 ? "admin" : "vendor", lifecycleStatus: status === "claimed" ? "pending" : status, ownership: { claimed: status === "claimed" }, shopify: { shopifyStatus: "active", productId: i }, createdAt: i === 4 ? "2025-01-01T00:00:00Z" : "2026-12-20T05:00:00Z", vendor: { basic: { productName: "Example " + i, category: "Software", description: "Comma, quote \" and\nnew line" }, pricing: { price: 0, selectedPlan: "Free" } } };
  const db = memoryDatabase(initial), router = productsRouter(db), query = { source: "vendor", fromDate: "2026-12-20", toDate: "2026-12-20", search: "Vendor, Business", pageSize: "2" };
  const first = await invoke(router, "/" + status, { ...query, page: "1" });
  const second = await invoke(router, "/" + status, { ...query, page: "2" });
  assert.equal(first.status, 200);assert.equal(first.body.count, 3);assert.equal(first.body.data.length, 2);assert.equal(second.body.data.length, 1);
  const output = await exportModule.buildProductListCsv(db, status, query), rows = await parseCsv(output.csv);
  assert.equal(output.count, 3);assert.deepEqual(rows.map(row => row["Product ID"]), [...first.body.data, ...second.body.data].map(p => p.id));
  assert.equal(rows[0].Description, 'Comma, quote " and\nnew line');assert.equal(rows[0].Source, "vendor");
});
test("export includes real linked plan/payment data, preserves missing selections and rejects unrelated subscription records", async () => {
  const p = { vendorId: "v1", source: "vendor", lifecycleStatus: "pending", createdAt: "2026-12-20", ownership: { claimed: false }, submission: { selectedPlan: { planId: "free", planName: "Free" }, status: "failed", lastError: "Upload failed" } };
  const db = memoryDatabase({ "products/p1": p, "products/p2": { ...p }, "products/p1/subscription/current": { subscriptionId: "sub1" }, "products/p2/subscription/current": { subscriptionId: "other" }, "subscriptions/sub1": { productId: "p1", vendorId: "v1", status: "active", plan: { planName: "Free", price: 0, currency: "USD" }, startDate: "2026-12-20" }, "subscriptions/other": { productId: "not-p2", vendorId: "wrong-owner", plan: { planName: "PRIVATE" } } });
  const rows = await parseCsv((await exportModule.buildProductListCsv(db, "pending", {})).csv);
  assert.equal(rows[0]["Listing plan"], "Free");assert.equal(rows[0]["Listing plan price"], "0");assert.equal(rows[0]["Current subscription linked"], "true");
  assert.equal(rows[1]["Subscription ID"], "");assert.equal(rows[1]["Selected listing plan"], "Free");assert.equal(rows[1]["Registration error"], "Upload failed");assert.ok(!JSON.stringify(rows).includes("PRIVATE"));
});
test("CSV prevents spreadsheet formulas and quotes multiline Unicode fields without truncation", async () => {
  for (const value of ["=HYPERLINK(\"bad\")", " +SUM(1,2)", "\t@cmd", "-10", "@test"]) assert.ok(exportModule.csvCell(value).startsWith('"\''));
  const row = { id: "p1", vendor: { basic: { productName: 'AI, "नमस्ते"\nExample' } } };
  assert.equal((await parseCsv(exportModule.productCsvHeader() + exportModule.productCsvRow(row)))[0]["Product name"], row.vendor.basic.productName);
});
test("CSV endpoint requires Admin authentication and returns safe download headers", async () => {
  const db = memoryDatabase({});
  const router = load("routes/productListExport.routes.ts", { "../config/firebase": { firestore: db }, "../middleware/adminAuth.middleware": { requireAdminReadOnlyAuth(req, res, next) { if (req.headers.authorization !== "Bearer fixture-admin") return res.status(401).json({ success: false }); next(); } }, "../services/productListFilters.service": filters, "../services/productListExport.service": exportModule }).default;
  assert.equal((await invoke(router, "/export/pending")).status, 401);
  const result = await invoke(router, "/export/pending", {}, "Bearer fixture-admin");assert.equal(result.status, 200);assert.match(result.headers["Content-Type"], /text\/csv/);assert.equal(result.headers["Cache-Control"], "no-store");assert.match(result.headers["Content-Disposition"], /^attachment; filename="products-pending-/);
  assert.equal((await invoke(router, "/export/invalid", {}, "Bearer fixture-admin")).status, 400);
  assert.equal((await invoke(router, "/export/pending", { fromDate: "bad" }, "Bearer fixture-admin")).status, 400);
});
test("source filtering reads only lightweight metadata and hydrates the requested page", async () => {
  const records = {};
  for (let i = 0; i < 70; i++) records['products/p' + i] = { source: "vendor", lifecycleStatus: "active", shopify: { shopifyStatus: "active" }, createdAt: "2026-12-20T05:00:00Z", vendorId: "v1" };
  const db = memoryDatabase(records);
  const response = await invoke(productsRouter(db), "/active", { source: "vendor", pageSize: "25", page: "2" });
  assert.equal(response.body.count, 70);assert.equal(response.body.data.length, 25);
  assert.ok(db.reads.some(r => r.projection && !r.projection.includes("shopify.product.descriptionHtml")));
  assert.deepEqual(db.reads.filter(r => r.fullDocs).map(r => r.fullDocs), [25]);
});
test("streamed CSV matches buffered CSV while hydrating bounded batches", async () => {
  const records = {};
  for (let i = 0; i < 205; i++) records['products/p' + i] = { source: "vendor", lifecycleStatus: "pending", ownership: { claimed: false }, createdAt: "2026-12-20T05:00:00Z", vendorId: "v1" };
  const db = memoryDatabase(records), chunks = [];
  const streamed = await exportModule.buildProductListCsv(db, "pending", {}, { write: async chunk => chunks.push(chunk) });
  assert.equal(streamed.count, 205);assert.equal(streamed.csv, "");assert.equal(chunks.length, 3);assert.ok(db.reads.filter(r => r.fullDocs).every(r => r.fullDocs <= 200));
  const buffered = await exportModule.buildProductListCsv(db, "pending", {});
  assert.equal(chunks.join(""), buffered.csv);assert.equal((await parseCsv(buffered.csv)).length, 205);
});

test("filtered CSV completes over a real HTTP response, including an empty list", async () => {
  const express = require("express");
  const db = memoryDatabase({ "products/p1": { source: "vendor", vendorId: "v1", lifecycleStatus: "pending", ownership: { claimed: false }, createdAt: "2026-12-20T05:00:00Z" } });
  const router = load("routes/productListExport.routes.ts", { "../config/firebase": { firestore: db }, "../middleware/adminAuth.middleware": { requireAdminReadOnlyAuth(req, res, next) { next(); } }, "../services/productListFilters.service": filters, "../services/productListExport.service": exportModule }).default;
  const app = express();app.use("/api/products", router);
  const server = await new Promise(resolve => { const s = app.listen(0, "127.0.0.1", () => resolve(s)); });
  try {
    for (const status of ["pending", "claimed"]) {
      const response = await fetch(`http://127.0.0.1:${server.address().port}/api/products/export/${status}?source=vendor&fromDate=2026-12-20&toDate=2026-12-20`, { signal: AbortSignal.timeout(3000) });
      assert.equal(response.status, 200);assert.match(response.headers.get("content-type"), /text\/csv/);
      const rows = await parseCsv(await response.text());assert.equal(rows.length, status === "pending" ? 1 : 0);
    }
  } finally { await new Promise(resolve => server.close(resolve)); }
});
