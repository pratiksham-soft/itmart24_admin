const assert = require("node:assert/strict");
const test = require("node:test");
const harness = import("./helpers/writerSafetyHarness.mjs");
const originalStorefront = process.env.SHOPIFY_STOREFRONT_DOMAIN;
process.env.SHOPIFY_STOREFRONT_DOMAIN = "storefront.fixture.invalid";
test.after(() => {
  if (originalStorefront === undefined) delete process.env.SHOPIFY_STOREFRONT_DOMAIN;
  else process.env.SHOPIFY_STOREFRONT_DOMAIN = originalStorefront;
});

const pendingProduct = () => ({
  id: "p1", vendorId: "fixture-vendor", lifecycleStatus: "pending", shopify: {},
  ownership: { claimed: false, claimedByVendorId: null, claimedAt: null },
  vendor: { basic: { productName: "AI Hair Makeover", category: "Software", description: "<p>Vendor description</p>" }, features: [], pricing: { plans: [] } },
});

async function fixture(product = pendingProduct(), options = {}) {
  const { admin, seed, load, PK, RK } = await harness;
  const db = seed(product, options.records);
  const calls = [];
  const timestamp = "2026-12-15T12:00:00.000Z", deleted = "__DELETE_FIELD__";
  // Model the dotted update paths and FieldValue transforms used by the actual
  // status route, alongside the existing transactional Firestore fixture.
  const collection = db.collection.bind(db);
  function wrap(ref) {
    return { ...ref, doc: name => wrap(ref.doc(name)), collection: name => wrap(ref.collection(name)),
      async update(patch) {
        const value = structuredClone((await ref.get()).data());
        for (const [key, field] of Object.entries(patch)) {
          const parts = key.split("."); let target = value;
          for (const part of parts.slice(0, -1)) target = target[part] ??= {};
          if (field === deleted) delete target[parts.at(-1)];
          else target[parts.at(-1)] = field;
        }
        await ref.set(value);
      },
    };
  }
  db.collection = name => wrap(collection(name));
  const mutate = async (method, url, payload) => {
    calls.push({ method, url, payload: structuredClone(payload) });
    await options.beforeResponse?.(db);
    if (options.productError) throw options.productError;
    return options.response ?? { status: method === "POST" ? 201 : 200,
      data: { product: { id: 333, handle: "ai-hair-makeover-software", admin_graphql_api_id: "gid://shopify/Product/333" } } };
  };
  const { writer } = admin(db, {
    put: (url, payload) => mutate("PUT", url, payload),
    post: (url, payload) => url === "/products.json" ? mutate("POST", url, payload)
      : Promise.resolve({ status: 200, data: { data: { publications: { nodes: [], edges: [] } } } }),
  }, async () => { if (options.auxiliaryError) throw options.auxiliaryError; });
  const unused = new Proxy({}, { get: (_, name) => name === "__esModule" ? false : () => { throw Error("Unexpected dependency: " + String(name)); } });
  const mocks = {
    "../config/firebase": { firestore: db },
    "firebase-admin": { __esModule: true, default: { firestore: {
      Timestamp: class {}, FieldValue: { serverTimestamp: () => timestamp, delete: () => deleted },
    } } },
    "../services/shopifyProductSync": writer,
    "../utils/enrichProductsWithVendors": { enrichProductsWithVendors: async products => products },
  };
  for (const name of ["shopifyProductImport", "productsSyncLogs.service", "productsSyncProgress.service", "firestoreExport.service", "productDeletion.service"])
    mocks["../services/" + name] = unused;
  mocks["../utils/urlValidation"] = unused;
  mocks["../services/productSubmission.service"] = require("../src/services/productSubmission.service");
  const router = load("routes/products.routes.ts", mocks).default;
  const request = (status = "active", extra = {}) => new Promise((resolve, reject) => {
    const req = { method: "POST", url: "/p1/status", headers: {}, socket: {}, connection: {}, body: { lifecycleStatus: status, ...extra } };
    const res = { statusCode: 200, status(value) { this.statusCode = value; return this; }, json(payload) { resolve({ status: this.statusCode, payload }); } };
    router.handle(req, res, error => error ? reject(error) : resolve({ status: 404 }));
  });
  return { db, calls, request, product: () => db.records.get(PK), guard: () => db.records.get(RK)?.bodyWriteGuard };
}

test("Admin activation creates an unclaimed pending listing, saves its returned ID, and activates after Shopify succeeds", async () => {
  const f = await fixture(undefined, { beforeResponse: async db => {
    assert.equal(db.records.get("products/p1").lifecycleStatus, "pending");
  } });
  const result = await f.request();
  assert.equal(result.status, 200);
  assert.equal(f.calls.length, 1);
  assert.equal(f.calls[0].method, "POST");
  assert.equal(f.calls[0].url, "/products.json");
  assert.equal(f.calls[0].payload.product.title, "AI Hair Makeover");
  assert.equal(f.calls[0].payload.product.status, "active");
  assert.equal(f.calls[0].payload.product.body_html, "<p>Vendor description</p>");
  assert.equal(f.product().shopify.productId, 333);
  assert.equal(f.product().shopifyProductId, 333);
  assert.equal(f.product().shopify.graphqlId, "gid://shopify/Product/333");
  assert.equal(f.product().shopify.syncAction, "created");
  assert.equal(f.product().shopify.shopifyStatus, "active");
  assert.equal(f.product().lifecycleStatus, "active");
  assert.equal(f.product().verification.isProductActive, true);
  assert.equal(f.product().ownership.claimedByVendorId, "fixture-vendor");
  assert.equal(f.product().shopify.lastError, undefined);
  assert.equal(f.guard().creationIntent, "adminActivation");
  assert.equal(f.guard().active, false);
  assert.equal((await f.request()).status, 200);
  assert.equal(f.calls.length, 1, "repeated activation must not create another product");
});

test("Admin activation also permits ID-less imported records without vendor ownership", async () => {
  const p = pendingProduct(); delete p.vendorId; p.source = "shopify";
  const f = await fixture(p);
  assert.equal((await f.request()).status, 200);
  assert.equal(f.calls[0].method, "POST");
  assert.equal(f.product().source, "shopify");
  assert.equal(f.product().ownership.claimed, false);
});

test("Admin activation updates an existing Shopify product instead of creating", async () => {
  const p = pendingProduct(); p.shopify = { identifiers: { productId: 333 }, shopifyStatus: "draft" };
  const f = await fixture(p);
  assert.equal((await f.request()).status, 200);
  assert.equal(f.calls.length, 1);
  assert.equal(f.calls[0].method, "PUT");
  assert.equal(f.calls[0].url, "/products/333.json");
  assert.equal(f.product().shopifyProductId, 333);
});

test("Admin activation failure keeps the product pending and prevents unsafe creation retries", async () => {
  const f = await fixture(undefined, { productError: Object.assign(Error("Shopify timeout"), { code: "ETIMEDOUT" }) });
  assert.equal((await f.request()).status, 400);
  assert.equal(f.product().lifecycleStatus, "pending");
  assert.equal(f.product().shopifyProductId, undefined);
  assert.equal(f.product().shopify.lastError, "Shopify timeout");
  assert.equal(f.guard().active, true);
  assert.equal((await f.request()).status, 400);
  assert.equal(f.calls.length, 1);
});

test("Admin activation retains accepted Shopify linkage if later synchronization fails", async () => {
  const f = await fixture(undefined, { auxiliaryError: Error("Metafield sync failed") });
  assert.equal((await f.request()).status, 400);
  assert.equal(f.product().lifecycleStatus, "pending");
  assert.equal(f.product().shopify.productId, 333);
  assert.equal(f.product().shopifyProductId, 333);
  assert.equal(f.guard().active, true);
  assert.equal((await f.request()).status, 400);
  assert.equal(f.calls.length, 1);
});

test("Overlapping Admin activations issue only one Shopify product creation", async () => {
  let entered; const dispatched = new Promise(resolve => { entered = resolve; });
  let release; const paused = new Promise(resolve => { release = resolve; });
  const f = await fixture(undefined, { beforeResponse: async () => { entered(); await paused; } });
  const first = f.request();
  await dispatched;
  const second = await f.request();
  assert.equal(second.status, 400);
  assert.equal(f.calls.length, 1);
  release();
  assert.equal((await first).status, 200);
  assert.equal(f.product().shopifyProductId, 333);
});

test("Non-active status changes never authorize missing-target creation", async () => {
  const f = await fixture();
  assert.equal((await f.request("on-hold", { allowCreate: true, creationIntent: "adminActivation" })).status, 200);
  assert.equal(f.calls.length, 0);
  assert.equal(f.product().lifecycleStatus, "on-hold");
  assert.equal(f.product().shopifyProductId, undefined);
});

test("Deactivating a linked product writes draft status and clears the active flag", async () => {
  const p = pendingProduct(); p.lifecycleStatus = "active";
  p.shopify = { productId: 333, shopifyStatus: "active" }; p.verification = { isProductActive: true };
  const f = await fixture(p);
  assert.equal((await f.request("on-hold")).status, 200);
  assert.equal(f.calls[0].method, "PUT");
  assert.equal(f.calls[0].payload.product.status, "draft");
  assert.equal(f.product().shopify.shopifyStatus, "draft");
  assert.equal(f.product().shopifyStatus, "draft");
  assert.equal(f.product().verification.isProductActive, false);
});

test("Conflicting linkage cannot be replaced with a newly created Shopify product", async () => {
  const p = pendingProduct(); p.shopify = { productId: 333, identifiers: { productId: 444 } };
  const f = await fixture(p);
  assert.equal((await f.request()).payload.success, false);
  assert.equal(f.calls.length, 0);
  assert.equal(f.product().lifecycleStatus, "pending");
});

test("Activation preserves editorial ownership protection when a product ID is missing", async () => {
  const { owned, OK } = await harness;
  const f = await fixture(undefined, { records: { [OK]: owned } });
  assert.equal((await f.request()).status, 400);
  assert.equal(f.calls.length, 0);
  assert.equal(f.product().lifecycleStatus, "pending");
});
