const test = require("node:test");
const assert = require("node:assert/strict");
const { load, versionedFirestore } = require("./helpers/editorialHarness");

const PRODUCT = {
  id: "p1",
  vendorId: "unknown",
  vendorName: "Fixture",
  shopify: { identifiers: { productId: 111, graphqlId: "gid://shopify/Product/111", handle: "p1" }, shopifyStatus: "active" },
  basic: { productName: "Fixture", description: "<p>Vendor source</p>", category: "Servers" },
  features: [],
  pricing: { plans: [] },
};
const PK = "products/p1";
const OK = "productEditorial/p1/bodyApproved/current";
const RK = "productEditorial/p1";
const LK = RK + "/bodyLease/current";
const APPROVED_HTML = "<h2>Owned</h2><p>Approved body.</p>";
const domain = load("services/productEditorial.body.domain.ts");
const core = load("services/productEditorial.domain.ts");
const APPROVED = {
  schemaVersion: 1, adminDocumentId: "p1", shopifyProductId: 111, shopifyGraphqlId: "gid://shopify/Product/111",
  handle: "p1", ownershipState: "approved", bodyRevision: 1, bodyHtml: APPROVED_HTML,
  bodyHash: domain.bodyHashContent(APPROVED_HTML), sourceFactsFingerprint: "fp", inputFingerprint: "ifp",
  approverId: 7, approverName: "Reviewer", approvedAt: "2026-01-01T00:00:00Z", updatedAt: "2026-01-01T00:00:00Z",
};
const state = db => JSON.stringify([...db.records]);

function admin(db, transport = {}) {
  const store = load("services/productEditorial.body.store.ts", {
    "./shopifyHttp": { shopifyRest: transport },
    "../config/firebaseAdmin": { firestore: db },
    "./productEditorial.body.domain": domain,
    "./productEditorial.domain": core,
  });
  const service = load("services/productEditorial.body.service.ts", {
    "../config/firebaseAdmin": { firestore: db },
    "./productEditorial.body.store": store,
    "./productEditorial.body.domain": domain,
    "./productEditorial.domain": core,
  });
  return { store, service };
}

function adminWriter(db, calls) {
  const transport = {
        put: async (url, payload) => {
          calls.push({ method: "PUT", url, payload: structuredClone(payload), guard: structuredClone(db.records.get(RK)?.bodyWriteGuard) });
          throw new Error("PROBE_STOP_AFTER_CAPTURE");
        },
        post: async () => { throw new Error("Unexpected external POST"); },
      };
  const { store, service } = admin(db, transport);
  const mapper = load("services/shopifyProductMapper.ts");
  const writer = load("services/shopifyProductSync.ts", {
    "./shopifyHttp": { shopifyRest: transport },
    "./shopifyProductMapper": mapper,
    "./shopifyMetafields": { setProductMetafields: async () => { throw new Error("Unexpected auxiliary external request"); } },
    "../config/firebase": { firestore: db },
    "./productEditorial.body.service": service,
  });
  return { writer, store, service };
}

const input = (operationId = "op-a", holder = "same-holder", extra = {}) => ({
  productId: "p1", mode: "sync", holder, ttlMs: 60000,
  operationId, expected: { adminDocumentId: "p1", shopifyProductId: 111 }, ...extra,
});

const malformedGuards = [
  ["string", "bad"],
  ["null", null],
  ["array", []],
  ["missing-active", { holder: "old", mode: "sync", resolvedAt: null }],
  ["false-without-resolution", { active: false, holder: "old", mode: "sync", resolvedAt: null }],
  ["false-without-operation", { active: false, holder: "old", mode: "sync", resolvedAt: "2026-01-01T00:00:00Z" }],
  ["unrecognized-active", { active: "yes", holder: "old", mode: "sync" }],
];

for (const [name, guard] of malformedGuards) {
  test(`ambiguous persistent guard blocks acquisition: ${name}`, async () => {
    const db = versionedFirestore({ [PK]: PRODUCT, [RK]: { bodyWriteGuard: guard } });
    const { store } = admin(db);
    const before = state(db);
    await assert.rejects(store.acquireBodyCoordination(input()), /guard|protection/i);
    assert.equal(state(db), before);
  });

  test(`actual Admin writer dispatches nothing over ambiguous guard: ${name}`, async () => {
    const db = versionedFirestore({ [PK]: PRODUCT, [RK]: { bodyWriteGuard: guard } });
    const calls = [];
    const { writer } = adminWriter(db, calls);
    const before = state(db);
    await assert.rejects(writer.syncProductWithShopify({ product: PRODUCT, shopifyApiStatus: "active" }), /guard|protection/i);
    assert.equal(calls.length, 0);
    assert.equal(state(db), before);
  });
}

test("malformed root record blocks acquisition", async () => {
  const db = versionedFirestore({ [PK]: PRODUCT, [RK]: [] });
  const { store } = admin(db);
  const before = state(db);
  await assert.rejects(store.acquireBodyCoordination(input()), /guard|protection|Malformed editorial root/i);
  assert.equal(state(db), before);
});

test("active legacy guard remains blocking after lease expiry", async () => {
  const db = versionedFirestore({
    [PK]: PRODUCT,
    [RK]: { bodyWriteGuard: { active: true, holder: "legacy", mode: "sync", startedAt: "2000-01-01T00:00:00Z" } },
    [LK]: { leaseId: "old", productId: "p1", holder: "legacy", mode: "sync", expiresAt: "2000-01-01T00:00:00Z" },
  });
  const { store } = admin(db);
  const before = state(db);
  await assert.rejects(store.acquireBodyCoordination(input()), /guard|protection/i);
  assert.equal(state(db), before);
});

test("valid resolved guard permits legitimate acquisition", async () => {
  // Canonical reader fixture only; actual executor provenance is covered separately.
  const resolved = require("./helpers/bodyCoordinationFixtures").canonicalResolvedGuard();
  const db = versionedFirestore({ [PK]: PRODUCT, [RK]: { productId:"p1", schemaVersion:1, bodyWriteGuard: resolved } });
  const { store } = admin(db);
  const acquired = await store.acquireBodyCoordination(input());
  assert.equal(acquired.guard.operationId, "op-a");
  assert.equal(db.records.get(ROOT_KEY_FOR_TEST()).bodyWriteGuard.active, true);
});

function ROOT_KEY_FOR_TEST() { return RK; }

test("Admin writer target is bound to authoritative coordination identity", async () => {
  const changed = { ...PRODUCT, shopify: { identifiers: { productId: 222, graphqlId: "gid://shopify/Product/222" } } };
  const db = versionedFirestore({ [PK]: changed });
  const calls = [];
  const { writer } = adminWriter(db, calls);
  const before = state(db);
  await assert.rejects(writer.syncProductWithShopify({ product: PRODUCT, shopifyApiStatus: "active" }));
  assert.equal(calls.length, 0);
  assert.equal(state(db), before);
});

test("Admin writer dispatches to the coordinated target when identities match", async () => {
  const db = versionedFirestore({ [PK]: PRODUCT });
  const calls = [];
  const { writer } = adminWriter(db, calls);
  await assert.rejects(writer.syncProductWithShopify({ product: PRODUCT, shopifyApiStatus: "active" }), /PROBE_STOP/);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "/products/111.json");
  assert.equal(calls[0].guard.shopifyProductId, 111);
  assert.equal(calls[0].payload.product.id, 111);
});

test("conflicting numeric and GID linkage fails closed before dispatch", async () => {
  const changed = { ...PRODUCT, shopify: { identifiers: { productId: 111, graphqlId: "gid://shopify/Product/222" } } };
  const db = versionedFirestore({ [PK]: changed });
  const calls = [];
  const { writer } = adminWriter(db, calls);
  const before = state(db);
  await assert.rejects(writer.syncProductWithShopify({ product: PRODUCT, shopifyApiStatus: "active" }), /conflict|inconsistent|mismatch/i);
  assert.equal(calls.length, 0);
  assert.equal(state(db), before);
});

test("legacy identity-less lease cannot be released or renewed by a stale operation", async () => {
  const legacy = { leaseId: "legacy-newer", productId: "p1", mode: "sync", holder: "same-holder", expiresAt: "2099-01-01T00:00:00Z" };
  const db = versionedFirestore({ [PK]: PRODUCT, [LK]: legacy });
  const { store } = admin(db);
  const before = state(db);
  await store.releaseBodyLease("p1", "same-holder", "stale-op");
  assert.equal(state(db), before);
  assert.equal(await store.renewBodyLease("p1", "same-holder", 60000), false);
  assert.equal(state(db), before);
  assert.equal(await store.renewBodyLease("p1", "same-holder", 60000, "stale-op"), false);
  assert.equal(state(db), before);
});

test("modern lease is fenced while correct operation can renew and release", async () => {
  const db = versionedFirestore({ [PK]: PRODUCT });
  const { store } = admin(db);
  await store.acquireBodyCoordination(input("modern-op"));
  assert.equal(await store.renewBodyLease("p1", "same-holder", 60000, "other-op"), false);
  assert.equal(await store.renewBodyLease("p1", "same-holder", 60000, "modern-op"), true);
  await store.releaseBodyLease("p1", "same-holder", "other-op");
  assert.notEqual(Date.parse(db.records.get(LK).expiresAt), 0);
  await store.releaseBodyLease("p1", "same-holder", "modern-op");
  assert.equal(Date.parse(db.records.get(LK).expiresAt), 0);
  assert.equal(db.records.get(RK).bodyWriteGuard.active, true);
});

test("guard resolution rejects omitted and arbitrary evidence", async () => {
  const db = versionedFirestore({ [PK]: PRODUCT });
  const { store } = admin(db);
  await store.acquireBodyCoordination(input("op-a"));
  assert.equal(await store.resolveBodyWriteGuard("p1", "same-holder", "op-a"), false);
  assert.equal(await store.resolveBodyWriteGuard("p1", "same-holder", "op-a", { resolvedBy: "admin-1", evidence: { syntheticConfirmed: true } }), false);
  assert.equal(await store.resolveBodyWriteGuard("p1", "same-holder", "op-a", { evidence: { kind: "remoteConfirmed", operationId: "op-a", mode: "publish", publicationAttemptId: "missing" } }), false);
  assert.equal(db.records.get(RK).bodyWriteGuard.active, true);
});

test("legacy succeeded publication attempt cannot establish independent readback authority", async () => {
  const attemptId = "attempt-1";
  const completion = { kind: "remoteAccepted", operationId: "publish-op-1", leaseId: "publish-lease", mode: "publish", requestTarget: 111, responseTarget: 111, httpStatus: 200, completedAt: "2026-01-01T00:05:00Z" };
  const guard = {
    active: true, mode: "publish", holder: "publish-7", shopifyProductId: 111, leaseId: "publish-lease",
    startedAt: "2026-01-01T00:00:00Z", resolvedAt: null, operationId: "publish-op-1",
    expectedRevision: 1, bodyHash: APPROVED.bodyHash, publicationAttemptId: attemptId,
    lifecycle: { state: "completed", completion, updatedAt: "2026-01-01T00:05:00Z" },
  };
  const attempt = {
    attemptId, idempotencyKey: "key", productId: "p1", shopifyProductId: 111, revision: 1,
    bodyHash: APPROVED.bodyHash, serializedPayload: APPROVED_HTML, state: "succeeded", operationId: "publish-op-1",
    actorId: 7, actorName: "Reviewer", createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-01-01T00:05:00Z",
    leaseOwner: null, leaseExpiresAt: null,
  };
  const seed = { [PK]: PRODUCT, [RK]: { bodyWriteGuard: guard }, [`${RK}/bodyAttempts/${attemptId}`]: attempt };
  {
    const db = versionedFirestore(seed);
    const { store } = admin(db);
    assert.equal(await store.resolveBodyWriteGuard("p1", "publish-7", "publish-op-1"), false);
    assert.equal(db.records.get(RK).bodyWriteGuard.active, true);
  }
  {
    const db = versionedFirestore({ ...seed, [`${RK}/bodyAttempts/${attemptId}`]: { ...attempt, state: "uncertain" } });
    const { store } = admin(db);
    assert.equal(await store.resolveBodyWriteGuard("p1", "publish-7", "publish-op-1"), false);
    assert.equal(db.records.get(RK).bodyWriteGuard.active, true);
  }
  {
    const db = versionedFirestore({ ...seed, [`${RK}/bodyAttempts/${attemptId}`]: { ...attempt, operationId: "old-op" } });
    const { store } = admin(db);
    assert.equal(await store.resolveBodyWriteGuard("p1", "publish-7", "publish-op-1"), false);
    assert.equal(db.records.get(RK).bodyWriteGuard.active, true);
  }
  {
    const db = versionedFirestore({ ...seed, [RK]: { bodyWriteGuard: { ...guard, lifecycle: { state: "acquired", completion: null, updatedAt: "2026-01-01T00:00:00Z" } } } });
    const { store } = admin(db);
    assert.equal(await store.resolveBodyWriteGuard("p1", "publish-7", "publish-op-1", { evidence: { kind: "remoteAccepted", operationId: "publish-op-1", mode: "publish", requestTarget: 111, responseTarget: 111, httpStatus: 200 } }), false);
    assert.equal(db.records.get(RK).bodyWriteGuard.active, true);
  }
});

test("malformed protected revision cannot authorize publish coordination", async () => {
  const malformed = { ...APPROVED, bodyRevision: -1 };
  const db = versionedFirestore({ [PK]: PRODUCT, [OK]: malformed });
  const { store } = admin(db);
  const before = state(db);
  await assert.rejects(store.acquireBodyCoordination(input("publish-op", "publisher", { mode: "publish", expectedRevision: -1, bodyHash: APPROVED.bodyHash })), /ownership|metadata|safe/i);
  assert.equal(state(db), before);
});

test("real release service rejects wrong-hash approved ownership without changing records", async () => {
  const invalid = { ...APPROVED, bodyHash: "0".repeat(64) };
  const db = versionedFirestore({ [PK]: PRODUCT, [OK]: invalid });
  const { service } = admin(db);
  const before = state(db);
  await assert.rejects(service.releaseBodyOwnership("p1", { id: 1, name: "Fixture" }, "restoreVendorSource"), /ownership|metadata|hash|safe/i);
  assert.equal(state(db), before);
  assert.equal(db.records.get(OK).ownershipState, "approved");
  assert.equal(db.records.get(OK).bodyHash, "0".repeat(64));
});

test("read-only status reports invalid protected metadata as unavailable, not approvedOwned", async () => {
  const db = versionedFirestore({ [PK]: PRODUCT, [OK]: { ...APPROVED, bodyHtml: null } });
  const { service } = admin(db);
  const result = await service.resolveBodySyncDecision("p1", { id: 0, name: "readonly", mode: "sync" }, { acquireLease: false });
  assert.equal(result.omitBodyHtml, true);
  assert.equal(result.reason, "ownershipMalformed");
  assert.equal(result._failClosed, true);
  assert.equal(result._httpStatus, 503);
});
