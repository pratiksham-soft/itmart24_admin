const test = require("node:test");
const assert = require("node:assert/strict");
const bodyDomain = require("../src/services/productEditorial.body.domain.ts");
const { load, memoryFirestore } = require("./helpers/editorialHarness");

const RISE1_PRODUCT = {
  id: "9345707245807",
  vendorId: "unknown",
  name: "OVHcloud RISE-1",
  handle: "ovhcloud-rise-1",
  shopify: {
    identifiers: {
      productId: 9345707245807,
      graphqlId: "gid://shopify/Product/9345707245807",
      handle: "ovhcloud-rise-1",
    },
  },
  vendor: { basic: { productName: "OVHcloud RISE-1", category: "Dedicated Servers", description: "Vendor source description." } },
  basic: { productName: "OVHcloud RISE-1", category: "Dedicated Servers", description: "Vendor source description." },
};

const APPROVED_BODY_HTML = "<h2>Identify the server before comparing prices</h2><p>OVHcloud RISE-1 is a dedicated server offered through Kimsufi by OVHcloud.</p>";
const APPROVED_BODY_HASH = bodyDomain.bodyHashContent(APPROVED_BODY_HTML);

function bodyStore(db) {
  return load("services/productEditorial.body.store.ts", {
    "./shopifyHttp": { shopifyRest: { get: async () => ({ status: 200, data: { product: { id: 9345707245807, handle: "ovhcloud-rise-1", body_html: "<p>Unchanged remote vendor body</p>" } } }) } },
    "../config/firebaseAdmin": { firestore: db },
    "./productEditorial.body.domain": bodyDomain,
    "./productEditorial.domain": require("../src/services/productEditorial.domain.ts"),
  });
}

function loadService(db) {
  const store = bodyStore(db);
  return load("services/productEditorial.body.service.ts", {
    "../config/firebaseAdmin": { firestore: db },
    "./productEditorial.body.domain": bodyDomain,
    "./productEditorial.body.store": store,
    "./productEditorial.domain": require("../src/services/productEditorial.domain.ts"),
  });
}

async function setupOwned(db) {
  const sourceFactsFingerprint = bodyDomain.bodySourceFactsFingerprint(RISE1_PRODUCT);
  const now = new Date().toISOString();
  const ownership = {
    schemaVersion: 1,
    adminDocumentId: "9345707245807",
    shopifyProductId: 9345707245807,
    shopifyGraphqlId: "gid://shopify/Product/9345707245807",
    handle: "ovhcloud-rise-1",
    ownershipState: "approved",
    bodyRevision: 1,
    bodyHash: APPROVED_BODY_HASH,
    bodyHtml: APPROVED_BODY_HTML,
    sourceFactsFingerprint,
    inputFingerprint: bodyDomain.bodyInputFingerprint({
      bodyHtml: APPROVED_BODY_HTML, shopifyProductId: 9345707245807, handle: "ovhcloud-rise-1", sourceFactsFingerprint,
    }),
    approverId: 7, approverName: "Admin Reviewer", approvedAt: now,
    publicationAttemptId: null, publicationStatus: null, lastShopifyReadback: null,
    rollbackReference: null, materialSourceChangeReviewStatus: "none", updatedAt: now,
  };
  await db.collection("productEditorial").doc("9345707245807").collection("bodyApproved").doc("current").set(ownership);
  await db.collection("productEditorial").doc("9345707245807").set({ productId: "9345707245807", schemaVersion: 1, updatedAt: now }, { merge: true });
  return { db };
}

// Issue 1: routine sync must acquire coordination BEFORE the ownership decision
// and hold it through the write, so an unowned sync cannot overwrite an approved body.
test("Issue 1: sync lease is acquired before ownership decision for unowned products", async () => {
  const db = memoryFirestore({ "products/9345707245807": RISE1_PRODUCT });
  const service = loadService(db);
  const store = bodyStore(db);
  const decision = await service.resolveBodySyncDecision("9345707245807", { id: 9, name: "sync", mode: "sync" });
  assert.equal(decision.reason, "unowned");
  assert.equal(decision.omitBodyHtml, false);
  assert.ok(decision.lease, "sync must hold a lease even when unowned");
  const lease = await store.getBodyLease("9345707245807");
  assert.ok(lease);
  assert.equal(lease.holder, "sync-9");
  // A concurrent publication must be blocked while the sync holds the lease.
  await assert.rejects(
    store.beginBodyLease("9345707245807", "publish", "publish-1", 300000),
    { status: 409 },
  );
  await decision.releaseLease();
});

test("Issue 1: lease conflict is not bypassed by resolveBodySyncDecision", async () => {
  const db = memoryFirestore({ "products/9345707245807": RISE1_PRODUCT });
  const service = loadService(db);
  const store = bodyStore(db);
  await store.beginBodyLease("9345707245807", "publish", "publish-1", 300000);
  await assert.rejects(
    service.resolveBodySyncDecision("9345707245807", { id: 9, name: "sync", mode: "sync" }),
    { status: 409 },
  );
});

// Issue 3: uncertain publication retains durable protection (publicationUncertain state)
test("Issue 3: uncertain publication retains durable protection and blocks re-publish", async () => {
  const { db } = await setupOwned(memoryFirestore({ "products/9345707245807": RISE1_PRODUCT }));
  const service = loadService(db);
  const store = bodyStore(db);
  const writeShopifyBody = async () => ({ confirmed: false, remoteHash: null, readback: null });
  const result = await service.publishApprovedBody("9345707245807", RISE1_PRODUCT, {
    idempotencyKey: "key-uncertain", expectedRevision: 1,
  }, { id: 7, name: "Reviewer" }, writeShopifyBody);
  assert.equal(result.state, "uncertain");
  const ownership = await store.getBodyOwnership("9345707245807");
  assert.equal(ownership.ownershipState, "publicationUncertain");
  assert.equal(ownership.publicationStatus, "uncertain");
  // Re-publishing without reconciliation must be blocked (not "approved" anymore).
  await assert.rejects(
    service.publishApprovedBody("9345707245807", RISE1_PRODUCT, { idempotencyKey: "key-uncertain-2", expectedRevision: 1 }, { id: 7, name: "Reviewer" }, writeShopifyBody),
  );
  // The execution lease is retained during uncertainty; release it to simulate
  // expiry, then confirm the durable protection (persistent guard) still omits
  // body_html from sync. Lease release does NOT resolve the guard (IV-03).
  const retainedLease = await store.getBodyLease("9345707245807");
  assert.ok(retainedLease && retainedLease.operationId, "retained lease keeps its operation identity");
  await store.releaseBodyLease("9345707245807", "publish-7", retainedLease.operationId);
  const guard = await store.getBodyWriteGuard("9345707245807");
  assert.ok(guard, "persistent guard should still exist after lease release");
  assert.equal(guard.active, true, "guard should still be active after lease release");
  // Resolve the guard with its exact operation identity.
  assert.equal(await store.resolveBodyWriteGuard("9345707245807", "publish-7", guard.operationId), false, "matching identity alone is not completion evidence");
  assert.equal((await store.getBodyWriteGuard("9345707245807")).active, true, "guard remains active without trusted evidence");
  // The publication attempt remains unresolved, so coordination must still be
  // refused: resolving the guard alone is not evidence that the remote write
  // completed (IV-14 reconciliation is a later assignment).
  await assert.rejects(
    service.resolveBodySyncDecision("9345707245807", { id: 9, name: "sync", mode: "sync" }),
    /persistent body write guard|unresolved body publication attempt/,
  );
});

// Issue 3: a different attempt key cannot bypass an unresolved earlier attempt
test("Issue 3: different attempt key cannot bypass unresolved publication", async () => {
  const { db } = await setupOwned(memoryFirestore({ "products/9345707245807": RISE1_PRODUCT }));
  const service = loadService(db);
  const writeShopifyBody = async () => ({ confirmed: false, remoteHash: null, readback: null });
  await service.publishApprovedBody("9345707245807", RISE1_PRODUCT, { idempotencyKey: "key-first", expectedRevision: 1 }, { id: 7, name: "Reviewer" }, writeShopifyBody);
  // A second attempt with a different key targeting the same unresolved publication is blocked.
  await assert.rejects(
    service.publishApprovedBody("9345707245807", RISE1_PRODUCT, { idempotencyKey: "key-second", expectedRevision: 1 }, { id: 7, name: "Reviewer" }, writeShopifyBody),
  );
});

// Issue 4: retainApproved genuinely retains the approved body against routine sync
test("Issue 4: retainApproved retains approved body and protection", async () => {
  const { db } = await setupOwned(memoryFirestore({ "products/9345707245807": RISE1_PRODUCT }));
  const service = loadService(db);
  const store = bodyStore(db);
  const released = await service.releaseBodyOwnership("9345707245807", { id: 7, name: "Reviewer" }, "retainApproved");
  assert.equal(released.ownershipState, "approved");
  assert.equal(released.bodyHash, APPROVED_BODY_HASH);
  assert.equal(released.bodyHtml, APPROVED_BODY_HTML);
  assert.equal(released.approverId, null); // approver accountability cleared
  // Routine sync must still omit body_html (protection retained).
  const decision = await service.resolveBodySyncDecision("9345707245807", { id: 9, name: "sync", mode: "sync" });
  assert.equal(decision.omitBodyHtml, true);
  await decision.releaseLease();
});

// Issue 4: restoreVendorSource validates against authoritative backend product document
test("Issue 4: restoreVendorSource validates against authoritative product document", async () => {
  const { db } = await setupOwned(memoryFirestore({ "products/9345707245807": RISE1_PRODUCT }));
  const service = loadService(db);
  // Authoritative document has a valid vendor source description → release succeeds.
  const released = await service.releaseBodyOwnership("9345707245807", { id: 7, name: "Reviewer" }, "restoreVendorSource");
  assert.equal(released.ownershipState, "unowned");
  assert.equal(released.bodyHash, null);
  assert.equal(released.bodyHtml, null);
});

// Issue 4: restoreVendorSource rejects when authoritative document has no vendor source description
test("Issue 4: restoreVendorSource rejects when authoritative source missing", async () => {
  const productWithoutSource = { ...RISE1_PRODUCT, vendor: { basic: { productName: "X", category: "Y" } } };
  const { db } = await setupOwned(memoryFirestore({ "products/9345707245807": productWithoutSource }));
  const service = loadService(db);
  await assert.rejects(
    service.releaseBodyOwnership("9345707245807", { id: 7, name: "Reviewer" }, "restoreVendorSource"),
    /Missing vendor source prevents unsafe release/,
  );
});

// Issue 4: restoreVendorSource rejects empty/whitespace authoritative descriptions
test("Issue 4: restoreVendorSource rejects empty authoritative description", async () => {
  const productWithEmptySource = { ...RISE1_PRODUCT, vendor: { basic: { productName: "X", category: "Y", description: "   " } } };
  const { db } = await setupOwned(memoryFirestore({ "products/9345707245807": productWithEmptySource }));
  const service = loadService(db);
  await assert.rejects(
    service.releaseBodyOwnership("9345707245807", { id: 7, name: "Reviewer" }, "restoreVendorSource"),
    /Missing vendor source prevents unsafe release/,
  );
});

// Issue 4: restoreVendorSource preserves protection when authoritative record is missing
test("Issue 4: restoreVendorSource preserves protection when authoritative record missing", async () => {
  const { db } = await setupOwned(memoryFirestore({})); // no product document at products/9345707245807
  const service = loadService(db);
  const store = bodyStore(db);
  await assert.rejects(
    service.releaseBodyOwnership("9345707245807", { id: 7, name: "Reviewer" }, "restoreVendorSource"),
    /prevents unsafe release/,
  );
  // Protection is still intact: body_hash and body_html preserved, state still approved.
  const ownership = await store.getBodyOwnership("9345707245807");
  assert.equal(ownership.ownershipState, "approved");
  assert.equal(ownership.bodyHash, APPROVED_BODY_HASH);
  assert.equal(ownership.bodyHtml, APPROVED_BODY_HTML);
});

// Issue 4: release blocks while publication is uncertain
test("Issue 4: release blocks while publication is uncertain", async () => {
  const { db } = await setupOwned(memoryFirestore({ "products/9345707245807": RISE1_PRODUCT }));
  const service = loadService(db);
  const writeShopifyBody = async () => ({ confirmed: false, remoteHash: null, readback: null });
  await service.publishApprovedBody("9345707245807", RISE1_PRODUCT, { idempotencyKey: "key-release-block", expectedRevision: 1 }, { id: 7, name: "Reviewer" }, writeShopifyBody);
  await assert.rejects(
    service.releaseBodyOwnership("9345707245807", { id: 7, name: "Reviewer" }, "retainApproved"),
    /unresolved body publication/,
  );
});

// Issue 10: conflicting Shopify identifier representations are rejected
test("Issue 10: conflicting identifier representations are rejected", () => {
  const service = loadService({});
  assert.throws(
    () => service.validateNoCreateExistingTarget({
      shopify: { identifiers: { productId: 111 }, productId: 222 },
    }, false),
    /Conflicting Shopify product identifiers/,
  );
});

// Issue 10: wrong Shopify GID resource type is rejected
test("Issue 10: wrong Shopify GID resource type is rejected", () => {
  const service = loadService({});
  assert.throws(
    () => service.validateNoCreateExistingTarget({
      shopify: { identifiers: { productId: "gid://shopify/Collection/9345707245807" } },
    }, false),
    /Invalid Shopify product identifier/,
  );
});

// Issue 10: missing existing-target ID cannot create (allowCreate=false)
test("Issue 10: missing existing-target ID cannot create a new product", () => {
  const service = loadService({});
  assert.throws(
    () => service.validateNoCreateExistingTarget({ shopify: {} }, false),
    /No existing Shopify target identified/,
  );
});

// Issue 13: HTML safety - unsafe HTML is rejected at body approval
test("Issue 13: unsafeBodyHtml rejects scripts, event handlers, unsafe URLs, SVG", () => {
  assert.equal(bodyDomain.unsafeBodyHtml("<script>alert(1)</script>"), true);
  assert.equal(bodyDomain.unsafeBodyHtml("<img onerror='alert(1)' src='x'>"), true);
  assert.equal(bodyDomain.unsafeBodyHtml("<a href='javascript:alert(1)'>link</a>"), true);
  assert.equal(bodyDomain.unsafeBodyHtml("<svg onload='alert(1)'>"), true);
  assert.equal(bodyDomain.unsafeBodyHtml("<a href='data:text/html,<script>'>x</a>"), true);
});

// Issue 13: valid semantic HTML is accepted
test("Issue 13: valid semantic table and official-source links are accepted", () => {
  assert.equal(bodyDomain.unsafeBodyHtml("<table><tr><td>Spec</td><td>Value</td></tr></table>"), false);
  assert.equal(bodyDomain.unsafeBodyHtml('<p>See <a href="https://example.com/docs">official docs</a>.</p>'), false);
  assert.equal(bodyDomain.unsafeBodyHtml("<h2>Overview</h2><p>Buyer guidance.</p>"), false);
});

// Issue 13: exact approved UTF-8 content preserved (no silent normalization)
test("Issue 13: exact UTF-8 body preserved through hash", () => {
  const utf8Body = "<p>OVHcloud RISE-1 — d\u00e9di\u00e9</p>\n";
  const h1 = bodyDomain.bodyHashContent(utf8Body);
  const h2 = bodyDomain.bodyHashContent(utf8Body);
  assert.equal(h1, h2);
  assert.equal(h1.length, 64);
});

// Issue 5: rollback requires existing rollback snapshot
test("Issue 5: rollback rejects when no rollback snapshot exists", async () => {
  const { db } = await setupOwned(memoryFirestore({ "products/9345707245807": RISE1_PRODUCT }));
  const service = loadService(db);
  // setupOwned creates ownership with rollbackReference: null
  await assert.rejects(
    service.rollbackBody("9345707245807", { id: 7, name: "Reviewer" }),
    /No rollback snapshot available/,
  );
});

// Issue 5: rollback preserves bodyHash/bodyHtml consistency
test("Issue 5: rollback rejects mismatched historical hash vs preserved HTML", async () => {
  const { db } = await setupOwned(memoryFirestore({ "products/9345707245807": RISE1_PRODUCT }));
  const service = loadService(db);
  const store = bodyStore(db);

  // Set up an ownership record with a rollbackReference whose previousBodyHash
  // does NOT match the current bodyHtml bytes.
  const mismatchedHash = bodyDomain.bodyHashContent("<p>different historical body.</p>");
  await db.collection("productEditorial").doc("9345707245807").collection("bodyApproved").doc("current").set({
    schemaVersion: 1,
    adminDocumentId: "9345707245807",
    shopifyProductId: 9345707245807,
    shopifyGraphqlId: "gid://shopify/Product/9345707245807",
    handle: "ovhcloud-rise-1",
    ownershipState: "approved",
    bodyRevision: 2,
    bodyHash: APPROVED_BODY_HASH,
    bodyHtml: APPROVED_BODY_HTML,
    sourceFactsFingerprint: bodyDomain.bodySourceFactsFingerprint(RISE1_PRODUCT),
    inputFingerprint: bodyDomain.bodyInputFingerprint({
      bodyHtml: APPROVED_BODY_HTML, shopifyProductId: 9345707245807, handle: "ovhcloud-rise-1",
      sourceFactsFingerprint: bodyDomain.bodySourceFactsFingerprint(RISE1_PRODUCT),
    }),
    approverId: 7, approverName: "Admin Reviewer", approvedAt: new Date().toISOString(),
    publicationAttemptId: null, publicationStatus: null, lastShopifyReadback: null,
    rollbackReference: { previousState: "unowned", previousBodyHash: mismatchedHash, previousBodyRevision: 1 },
    materialSourceChangeReviewStatus: "none", updatedAt: new Date().toISOString(),
  });

  await assert.rejects(
    service.rollbackBody("9345707245807", { id: 7, name: "Reviewer" }),
    /Rollback rejected: historical body hash does not match/,
  );

  // Rejected rollback must not modify the ownership record.
  const ownership = await store.getBodyOwnership("9345707245807");
  assert.equal(ownership.ownershipState, "approved");
  assert.equal(ownership.bodyHash, APPROVED_BODY_HASH);
  assert.equal(ownership.bodyHtml, APPROVED_BODY_HTML);
  assert.equal(ownership.bodyRevision, 2);
});

// Issue 5: valid consistent rollback succeeds and preserves protection
test("Issue 5: valid consistent rollback succeeds and preserves protection", async () => {
  const { db } = await setupOwned(memoryFirestore({ "products/9345707245807": RISE1_PRODUCT }));
  const service = loadService(db);
  const store = bodyStore(db);

  // Set up ownership with a rollbackReference whose previousBodyHash matches
  // the hash of the preserved bodyHtml.
  await db.collection("productEditorial").doc("9345707245807").collection("bodyApproved").doc("current").set({
    schemaVersion: 1,
    adminDocumentId: "9345707245807",
    shopifyProductId: 9345707245807,
    shopifyGraphqlId: "gid://shopify/Product/9345707245807",
    handle: "ovhcloud-rise-1",
    ownershipState: "approved",
    bodyRevision: 2,
    bodyHash: APPROVED_BODY_HASH,
    bodyHtml: APPROVED_BODY_HTML,
    sourceFactsFingerprint: bodyDomain.bodySourceFactsFingerprint(RISE1_PRODUCT),
    inputFingerprint: bodyDomain.bodyInputFingerprint({
      bodyHtml: APPROVED_BODY_HTML, shopifyProductId: 9345707245807, handle: "ovhcloud-rise-1",
      sourceFactsFingerprint: bodyDomain.bodySourceFactsFingerprint(RISE1_PRODUCT),
    }),
    approverId: 7, approverName: "Admin Reviewer", approvedAt: new Date().toISOString(),
    publicationAttemptId: null, publicationStatus: null, lastShopifyReadback: null,
    rollbackReference: { previousState: "unowned", previousBodyHash: APPROVED_BODY_HASH, previousBodyRevision: 1 },
    materialSourceChangeReviewStatus: "none", updatedAt: new Date().toISOString(),
  });

  const rolledBack = await service.rollbackBody("9345707245807", { id: 7, name: "Reviewer" });
  assert.equal(rolledBack.ownershipState, "unowned");
  assert.equal(rolledBack.bodyRevision, 1);
  assert.equal(rolledBack.bodyHash, APPROVED_BODY_HASH);
  assert.equal(rolledBack.bodyHtml, APPROVED_BODY_HTML);
});
