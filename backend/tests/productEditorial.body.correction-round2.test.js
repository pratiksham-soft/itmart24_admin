const test = require("node:test");
const assert = require("node:assert/strict");
const { load, versionedFirestore } = require("./helpers/editorialHarness");

const PRODUCT = {
  id: "p1", vendorId: "unknown", vendorName: "Fixture",
  shopify: { identifiers: { productId: 111, graphqlId: "gid://shopify/Product/111", handle: "p1" }, shopifyStatus: "active" },
  basic: { productName: "Fixture", description: "<p>Vendor source</p>", category: "Servers" },
  features: [], pricing: { plans: [] },
};
const PK = "products/p1", RK = "productEditorial/p1", OK = RK + "/bodyApproved/current", LK = RK + "/bodyLease/current";
const HTML = "<h2>Owned</h2><p>Approved body.</p>";
const domain = load("services/productEditorial.body.domain.ts");
const core = load("services/productEditorial.domain.ts");
const OWNED = {
  schemaVersion: 1, adminDocumentId: "p1", shopifyProductId: 111, shopifyGraphqlId: "gid://shopify/Product/111",
  handle: "p1", ownershipState: "approved", bodyRevision: 1, bodyHtml: HTML, bodyHash: domain.bodyHashContent(HTML),
  sourceFactsFingerprint: "fp", inputFingerprint: "ifp", approverId: 7, approverName: "Reviewer",
  approvedAt: "2026-01-01T00:00:00Z", updatedAt: "2026-01-01T00:00:00Z",
};
const state = db => JSON.stringify([...db.records]);
const input = (op = "op-a", holder = "holder", extra = {}) => ({
  productId: "p1", mode: "sync", holder, ttlMs: 60000,
  operationId: op, expected: { adminDocumentId: "p1", shopifyProductId: 111 }, ...extra,
});

function admin(db, transport = {}) {
  const store = load("services/productEditorial.body.store.ts", {
    "./shopifyHttp": { shopifyRest: { get: async () => ({ status: 200, data: { product: { id: 111, handle: "p1", body_html: "<p>Unchanged remote vendor body</p>" } } }), ...transport } },
    "../config/firebaseAdmin": { firestore: db }, "./productEditorial.body.domain": domain, "./productEditorial.domain": core,
  });
  const service = load("services/productEditorial.body.service.ts", {
    "../config/firebaseAdmin": { firestore: db }, "./productEditorial.body.store": store,
    "./productEditorial.body.domain": domain, "./productEditorial.domain": core,
  });
  return { store, service };
}

function adminWriter(db, boundary = {}, meta = async () => {}) {
  const http = {
    put: async () => { throw new Error("UNEXPECTED_PUT"); },
    post: async () => ({ status: 200, data: { data: { publications: { nodes: [], pageInfo: { hasNextPage: false } } } } }),
    get: async () => { throw new Error("UNEXPECTED_GET"); },
    ...boundary,
  };
  const { store, service } = admin(db, http);
  const writer = load("services/shopifyProductSync.ts", {
    "./shopifyHttp": { shopifyRest: http },
    "./shopifyProductMapper": load("services/shopifyProductMapper.ts"),
    "./shopifyMetafields": { setProductMetafields: meta },
    "../config/firebase": { firestore: db },
    "./productEditorial.body.service": service,
  });
  return { writer, store, service };
}

test("standalone setBodyWriteGuard is retired and cannot create protection", async () => {
  const db = versionedFirestore();
  const { store } = admin(db);
  await assert.rejects(store.setBodyWriteGuard("p1", { active: true, holder: "h", mode: "sync", shopifyProductId: 111, operationId: "arbitrary", startedAt: new Date().toISOString(), resolvedAt: null }), /retired|acquireBodyCoordination/);
  assert.equal(db.records.size, 0);
  assert.equal(db.stats.writes, 0);
});

test("old-operation succeeded attempt cannot resolve a newer guard", async () => {
  const completion = { kind: "remoteAccepted", operationId: "new-op", leaseId: "lease-new", mode: "publish", requestTarget: 111, responseTarget: 111, httpStatus: 200, completedAt: "2026-01-01T00:05:00Z" };
  const guard = { active: true, mode: "publish", holder: "publisher", shopifyProductId: 111, leaseId: "lease-new", startedAt: "2026-01-01T00:00:00Z", resolvedAt: null, operationId: "new-op", expectedRevision: 1, bodyHash: OWNED.bodyHash, publicationAttemptId: "attempt", lifecycle: { state: "completed", completion, updatedAt: "2026-01-01T00:05:00Z" } };
  const attempt = { attemptId: "attempt", state: "succeeded", productId: "p1", shopifyProductId: 222, operationId: "old-op", revision: 1, bodyHash: OWNED.bodyHash };
  const db = versionedFirestore({ [PK]: PRODUCT, [RK]: { bodyWriteGuard: guard }, [`${RK}/bodyAttempts/attempt`]: attempt });
  const { store } = admin(db);
  assert.equal(await store.resolveBodyWriteGuard("p1", "publisher", "new-op"), false);
  assert.equal(db.records.get(RK).bodyWriteGuard.active, true);
});

test("wrong-target or identity-less succeeded attempt cannot resolve", async () => {
  const completion = { kind: "remoteAccepted", operationId: "new-op", leaseId: "lease-new", mode: "publish", requestTarget: 111, responseTarget: 111, httpStatus: 200, completedAt: "2026-01-01T00:05:00Z" };
  const guard = { active: true, mode: "publish", holder: "publisher", shopifyProductId: 111, leaseId: "lease-new", startedAt: "2026-01-01T00:00:00Z", resolvedAt: null, operationId: "new-op", expectedRevision: 1, bodyHash: OWNED.bodyHash, publicationAttemptId: "attempt", lifecycle: { state: "completed", completion, updatedAt: "2026-01-01T00:05:00Z" } };
  for (const attempt of [
    { attemptId: "attempt", state: "succeeded", productId: "p1", shopifyProductId: 222, operationId: "new-op", revision: 1, bodyHash: OWNED.bodyHash },
    { attemptId: "attempt", state: "succeeded", productId: "p1", shopifyProductId: 111, revision: 1, bodyHash: OWNED.bodyHash },
  ]) {
    const db = versionedFirestore({ [PK]: PRODUCT, [RK]: { bodyWriteGuard: guard }, [`${RK}/bodyAttempts/attempt`]: attempt });
    const { store } = admin(db);
    assert.equal(await store.resolveBodyWriteGuard("p1", "publisher", "new-op"), false);
    assert.equal(db.records.get(RK).bodyWriteGuard.active, true);
  }
});

test("actual publish service retains guard for bare confirmed flag without independent readback", async () => {
  const db = versionedFirestore({ [PK]: PRODUCT, [OK]: OWNED });
  const { service } = admin(db);
  let requests = 0;
  const result = await service.publishApprovedBody("p1", PRODUCT, { idempotencyKey: "synthetic", expectedRevision: 1 }, { id: 1, name: "Fixture" }, async () => { requests += 1; return { confirmed: true, readback: null }; });
  assert.equal(requests, 1);
  assert.equal(result.state, "uncertain");
  const guard = db.records.get(RK).bodyWriteGuard;
  assert.equal(guard.active, true);
  const attempt = db.records.get(`${RK}/bodyAttempts/${result.publicationAttemptId}`);
  assert.equal(attempt.operationId, guard.operationId);
});

for (const [name, put] of [
  ["application errors", async () => ({ status: 200, data: { errors: ["not applied"] } })],
  ["missing product identity", async () => ({ status: 200, data: {} })],
  ["async pending", async () => ({ status: 202, data: { status: "pending" } })],
  ["wrong product identity", async () => ({ status: 200, data: { product: { id: 222, handle: "other" } } })],
  ["malformed product", async () => ({ status: 200, data: { product: "bad" } })],
  ["timeout after dispatch", async () => { throw Object.assign(new Error("SYNTHETIC_TIMEOUT"), { code: "ETIMEDOUT" }); }],
]) {
  test(`actual Admin writer retains protection for ${name}`, async () => {
    const db = versionedFirestore({ [PK]: PRODUCT });
    const calls = [];
    const { writer } = adminWriter(db, { put: async (...args) => { calls.push(args); return put(); } });
    await assert.rejects(writer.syncProductWithShopify({ product: PRODUCT, shopifyApiStatus: "active" }));
    assert.equal(calls.length, 1);
    assert.equal(db.records.get(RK).bodyWriteGuard.active, true);
  });
}

test("shaped remoteAccepted claim cannot resolve without lifecycle completion", async () => {
  const db = versionedFirestore({ [PK]: PRODUCT });
  const { store } = admin(db);
  await store.acquireBodyCoordination(input());
  const before = state(db);
  assert.equal(await store.resolveBodyWriteGuard("p1", "holder", "op-a", { evidence: { kind: "remoteAccepted", operationId: "op-a", mode: "sync", requestTarget: 111, responseTarget: 111, httpStatus: 200 } }), false);
  assert.equal(state(db), before);
});

test("post-dispatch auxiliary 404 cannot become noDispatch", async () => {
  const db = versionedFirestore({ [PK]: PRODUCT });
  const calls = [];
  const { writer } = adminWriter(
    db,
    { put: async (...args) => { calls.push(args); return { status: 202, data: { status: "pending" } }; } },
    async () => { throw Object.assign(new Error("AUXILIARY_404"), { response: { status: 404 } }); },
  );
  await assert.rejects(writer.syncProductWithShopify({ product: PRODUCT, shopifyApiStatus: "active" }));
  assert.equal(calls.length, 1);
  const guard = db.records.get(RK).bodyWriteGuard;
  assert.equal(guard.active, true);
  assert.equal(guard.resolutionEvidence, undefined);
});

test("genuine target-bound success resolves only its own guard and permits a later acquisition", async () => {
  const db = versionedFirestore({ [PK]: PRODUCT });
  const calls = [];
  const { writer, store } = adminWriter(db, { put: async (url, payload) => { calls.push({ url, payload }); return { status: 200, data: { product: { id: 111, handle: "p1" } } }; } });
  const result = await writer.syncProductWithShopify({ product: PRODUCT, shopifyApiStatus: "active" });
  assert.equal(result.shopifyProductId, 111);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "/products/111.json");
  assert.equal(calls[0].payload.product.id, 111);
  assert.equal(db.records.get(RK).bodyWriteGuard.active, false);
  assert.equal(db.records.get(RK).bodyWriteGuard.resolutionEvidence.protocol, "body-coordination-v3");
  const next = await store.acquireBodyCoordination(input("op-b"));
  assert.equal(next.operationId, "op-b");
});

test("pre-dispatch no-dispatch termination resolves its own operation", async () => {
  const db = versionedFirestore({ [PK]: PRODUCT });
  const { store } = admin(db);
  await store.acquireBodyCoordination(input());
  await store.completeBodyNoDispatch("p1", "holder", "op-a", "noExistingTarget");
  assert.equal(await store.resolveBodyWriteGuard("p1", "holder", "op-a"), true);
  assert.equal(db.records.get(RK).bodyWriteGuard.active, false);
});

test("earlier release reference cannot resolve a newer release operation", async () => {
  const oldReference = { policy: "retainApproved", releasedAt: "2020-01-01T00:00:00Z", previousBodyHash: OWNED.bodyHash, operationId: "old-release", leaseId: "old-lease" };
  const db = versionedFirestore({ [PK]: PRODUCT, [OK]: { ...OWNED, rollbackReference: oldReference } });
  const { store } = admin(db);
  await store.acquireBodyCoordination(input("new-release-op", "holder", { mode: "release", expectedRevision: 1, bodyHash: OWNED.bodyHash }));
  assert.equal(await store.resolveBodyWriteGuard("p1", "holder", "new-release-op"), false);
  assert.equal(db.records.get(RK).bodyWriteGuard.active, true);
});

test("fresh exact-operation local release completes and resolves", async () => {
  const db = versionedFirestore({ [PK]: PRODUCT, [OK]: OWNED });
  const { service, store } = admin(db);
  const released = await service.releaseBodyOwnership("p1", { id: 1, name: "Fixture" }, "restoreVendorSource");
  assert.equal(released.ownershipState, "unowned");
  const guard = db.records.get(RK).bodyWriteGuard;
  assert.equal(guard.active, false);
  assert.equal(guard.resolutionEvidence.kind, "localRelease");
  assert.equal(guard.resolutionEvidence.operationId, guard.operationId);
  assert.equal((await store.readBodyOwnershipDecision("p1")).omitBodyHtml, false);
});
