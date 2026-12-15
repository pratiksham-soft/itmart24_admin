const test = require("node:test");
const assert = require("node:assert/strict");
const domain = require("../src/services/productEditorial.domain.ts");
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
      shopifyProductURL: "https://www.itmart24.com/products/ovhcloud-rise-1",
    },
    product: {
      title: "OVHcloud RISE-1",
      handle: "ovhcloud-rise-1",
      descriptionHtml: "<p>Current native Shopify body.</p>",
      category: "Dedicated Servers",
      productType: "Dedicated Servers",
      vendor: "OVHcloud",
      tags: [],
      published: true,
    },
    shopifyData: {
      seo: { title: "OVHcloud RISE-1", description: "Dedicated server." },
      metafields: { custom: "https://eco.us.ovhcloud.com/" },
    },
    shopifyStatus: "active",
    updatedAt: "2026-08-29T00:21:04Z",
  },
  vendor: {
    basic: {
      productName: "OVHcloud RISE-1",
      category: "Dedicated Servers",
      description: "Vendor-provided source description for OVHcloud RISE-1 dedicated server with specifications and pricing considerations.",
      keywords: ["dedicated server", "OVHcloud"],
    },
  },
  basic: {
    productName: "OVHcloud RISE-1",
    category: "Dedicated Servers",
    description: "Vendor-provided source description for OVHcloud RISE-1 dedicated server with specifications and pricing considerations.",
  },
  lifecycleStatus: "active",
  ownership: { claimed: false, claimedByVendorId: null, claimedAt: null },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const APPROVED_BODY_HTML = "<h2>Identify the server before comparing prices</h2><p>OVHcloud RISE-1 is a dedicated server offered through Kimsufi by OVHcloud.</p>";
const APPROVED_BODY_HASH = bodyDomain.bodyHashContent(APPROVED_BODY_HTML);

function bodyStore(db) {
  return load("services/productEditorial.body.store.ts", {
    "../config/firebaseAdmin": { firestore: db },
    "./productEditorial.body.domain": bodyDomain,
    "./productEditorial.domain": domain,
  });
}

function loadService(db) {
  const store = bodyStore(db);
  return load("services/productEditorial.body.service.ts", {
    "../config/firebaseAdmin": { firestore: db },
    "./productEditorial.body.domain": bodyDomain,
    "./productEditorial.body.store": store,
    "./productEditorial.domain": domain,
  });
}

async function setupOwned(product = RISE1_PRODUCT) {
  const db = memoryFirestore({ "products/9345707245807": product });
  const store = bodyStore(db);
  const sourceFactsFingerprint = bodyDomain.bodySourceFactsFingerprint(product);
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
      bodyHtml: APPROVED_BODY_HTML,
      shopifyProductId: 9345707245807,
      handle: "ovhcloud-rise-1",
      sourceFactsFingerprint,
    }),
    approverId: 7,
    approverName: "Admin Reviewer",
    approvedAt: now,
    publicationAttemptId: null,
    publicationStatus: null,
    lastShopifyReadback: null,
    rollbackReference: null,
    materialSourceChangeReviewStatus: "none",
    updatedAt: now,
  };
  await db.collection("productEditorial").doc("9345707245807").collection("bodyApproved").doc("current").set(ownership);
  await db.collection("productEditorial").doc("9345707245807").set({ productId: "9345707245807", schemaVersion: 1, updatedAt: now }, { merge: true });

  const draft = {
    revision: 1,
    shopifyProductId: 9345707245807,
    handle: "ovhcloud-rise-1",
    bodyHtml: APPROVED_BODY_HTML,
    bodyHash: APPROVED_BODY_HASH,
    sourceFactsFingerprint,
    inputFingerprint: bodyDomain.bodyInputFingerprint({
      bodyHtml: APPROVED_BODY_HTML,
      shopifyProductId: 9345707245807,
      handle: "ovhcloud-rise-1",
      sourceFactsFingerprint,
    }),
    proposedBy: 7,
    proposedByName: "Reviewer",
    proposedAt: now,
    expectedRevision: 1,
    baseSourceFactsFingerprint: sourceFactsFingerprint,
  };
  await db.collection("productEditorial").doc("9345707245807").collection("bodyDraft").doc("current").set(draft);
  return { db, store };
}

test("domain: body hash is deterministic SHA-256", () => {
  const h1 = bodyDomain.bodyHashContent(APPROVED_BODY_HTML);
  const h2 = bodyDomain.bodyHashContent(APPROVED_BODY_HTML);
  assert.equal(h1, h2);
  assert.equal(h1.length, 64);
  assert.notEqual(bodyDomain.bodyHashContent("<p>different</p>"), h1);
});

test("domain: body source facts fingerprint detects material changes", () => {
  const fp1 = bodyDomain.bodySourceFactsFingerprint(RISE1_PRODUCT);
  const fp2 = bodyDomain.bodySourceFactsFingerprint({ ...RISE1_PRODUCT, viewCount: 999 });
  assert.equal(fp1, fp2);
  const changed = {
    ...RISE1_PRODUCT,
    vendor: { ...RISE1_PRODUCT.vendor, basic: { ...RISE1_PRODUCT.vendor.basic, categoryName: "Enterprise Servers" } },
  };
  assert.notEqual(fp1, bodyDomain.bodySourceFactsFingerprint(changed));
});

test("domain: validateBodyOwnership rejects unknown schema version", () => {
  assert.throws(() => bodyDomain.validateBodyOwnership({
    schemaVersion: 99,
    adminDocumentId: "p",
    shopifyProductId: 1,
    shopifyGraphqlId: "gid://shopify/Product/1",
    handle: "h",
    ownershipState: "unowned",
    updatedAt: new Date().toISOString(),
  }), /Unsupported body ownership schema version/);
});

test("domain: bodyIsApprovedAndOwned returns true only for approved state", () => {
  assert.equal(bodyDomain.bodyIsApprovedAndOwned(null), false);
  assert.equal(bodyDomain.bodyIsApprovedAndOwned({ ownershipState: "draft", bodyHash: "abc", bodyHtml: "<p>x</p>" }), false);
  assert.equal(bodyDomain.bodyIsApprovedAndOwned({ ownershipState: "approved", bodyHash: "abc", bodyHtml: "<p>x</p>" }), true);
  assert.equal(bodyDomain.bodyIsApprovedAndOwned({ ownershipState: "approved", bodyHash: null, bodyHtml: "<p>x</p>" }), false);
});

test("domain: safeGid accepts valid GID and rejects invalid", () => {
  assert.equal(bodyDomain.safeGid("gid://shopify/Product/9345707245807"), "gid://shopify/Product/9345707245807");
  assert.throws(() => bodyDomain.safeGid("gid://shopify/Product/abc"), /Invalid Shopify GID/);
  assert.throws(() => bodyDomain.safeGid("not-a-gid"), /Invalid Shopify GID/);
  assert.throws(() => bodyDomain.safeGid(123), /GID must be a string/);
});

test("domain: validateBodyDraft requires shopifyProductId and handle", () => {
  assert.throws(() => bodyDomain.validateBodyDraft({
    bodyHtml: APPROVED_BODY_HTML,
    expectedRevision: 0,
    shopifyProductId: 9345707245807,
  }, 7, "Reviewer"), /Invalid identifier/);
  assert.throws(() => bodyDomain.validateBodyDraft({
    bodyHtml: "",
    expectedRevision: 0,
    shopifyProductId: 9345707245807,
    handle: "ovhcloud-rise-1",
  }, 7, "Reviewer"), /nonempty/);
});

test("service: validateNoCreateExistingTarget reads identifiers first", () => {
  const service = loadService({});
  const r1 = service.validateNoCreateExistingTarget(
    { shopify: { identifiers: { productId: 9345707245807 } } }, false);
  assert.equal(r1.shopifyProductId, 9345707245807);
  assert.equal(r1.resolvedFrom, "shopify.identifiers.productId");

  const r2 = service.validateNoCreateExistingTarget(
    { shopify: { productId: 9345707245807 } }, false);
  assert.equal(r2.shopifyProductId, 9345707245807);
  assert.equal(r2.resolvedFrom, "shopify.productId");

  assert.throws(() => service.validateNoCreateExistingTarget({ shopify: {} }, false), /No existing Shopify target/);
});

test("store: save and retrieve body ownership", async () => {
  const { db, store } = await setupOwned();
  const ownership = await store.getBodyOwnership("9345707245807");
  assert.ok(ownership);
  assert.equal(ownership.ownershipState, "approved");
  assert.equal(ownership.bodyHash, APPROVED_BODY_HASH);
  assert.equal(ownership.bodyRevision, 1);
  assert.equal(ownership.shopifyProductId, 9345707245807);
  assert.equal(ownership.adminDocumentId, "9345707245807");
});

test("store: getBodyOwnership returns null when no record exists", async () => {
  const db = memoryFirestore({});
  const store = bodyStore(db);
  const ownership = await store.getBodyOwnership("nonexistent");
  assert.equal(ownership, null);
});

test("store: body lease acquisition and conflict", async () => {
  const db = memoryFirestore({ "products/p": { ...RISE1_PRODUCT, id: "p" } });
  const store = bodyStore(db);
  const lease1 = await store.beginBodyLease("p", "sync", "holder-a", 300000);
  assert.ok(lease1.leaseId);
  assert.equal(lease1.holder, "holder-a");
  assert.ok(lease1.operationId, "lease must carry an operation identity");
  const lease2 = await store.getBodyLease("p");
  assert.ok(lease2);
  assert.equal(lease2.holder, "holder-a");
  assert.equal(lease2.operationId, lease1.operationId, "operation identity survives lease validation");
  await assert.rejects(store.beginBodyLease("p", "publish", "holder-b", 300000), { status: 409 });
  const renewed = await store.renewBodyLease("p", "holder-a", 300000, lease1.operationId);
  assert.equal(renewed, true);
  const renewedByOther = await store.renewBodyLease("p", "holder-b", 300000, lease1.operationId);
  assert.equal(renewedByOther, false);
  const renewedWithWrongOp = await store.renewBodyLease("p", "holder-a", 300000, "different-operation");
  assert.equal(renewedWithWrongOp, false);
  await store.releaseBodyLease("p", "holder-a", lease1.operationId);
  const expired = await store.getBodyLease("p");
  assert.equal(expired, null);
});

test("store: beginBodyAttempt idempotency", async () => {
  const { db, store } = await setupOwned();
  const attempt = {
    attemptId: "attempt-1",
    idempotencyKey: "key-1",
    productId: "9345707245807",
    shopifyProductId: 9345707245807,
    revision: 1,
    bodyHash: APPROVED_BODY_HASH,
    serializedPayload: APPROVED_BODY_HTML,
    state: "pending",
    actorId: 7,
    actorName: "Admin Reviewer",
  };
  const first = await store.beginBodyAttempt("9345707245807",
    { ...attempt, shopifyProductId: 9345707245807, handle: "ovhcloud-rise-1", expectedRevision: 1 },
    attempt);
  assert.equal(first.attemptId, "attempt-1");
  await assert.rejects(store.beginBodyAttempt("9345707245807",
    { ...attempt, revision: 2, bodyHash: "different", shopifyProductId: 9345707245807, handle: "ovhcloud-rise-1", expectedRevision: 2 },
    { ...attempt, revision: 2, bodyHash: "different" }), { status: 409 });
});

test("mapper: buildShopifyProductPayload omits body_html when omitBodyHtml=true", () => {
  const mapper = load("../src/services/shopifyProductMapper.ts", {});
  const product = {
    basic: { productName: "Test Product", description: "<p>vendor description</p>", category: "Servers", shopifyProductType: "Servers" },
    features: [], pricing: { plans: [] }, vendorName: "Test Vendor",
  };
  const withBody = mapper.buildShopifyProductPayload(product, {});
  assert.ok(withBody.product.body_html);
  assert.equal(withBody.product.body_html, "<p>vendor description</p>");
  const withoutBody = mapper.buildShopifyProductPayload(product, { omitBodyHtml: true });
  assert.equal(withoutBody.product.body_html, undefined);
  assert.ok(withoutBody.product.title);
  assert.ok(withoutBody.product.handle);
});

test("mapper: buildShopifyProductPayload default includes body_html", () => {
  const mapper = load("../src/services/shopifyProductMapper.ts", {});
  const product = {
    basic: { productName: "Test Product", description: "<p>vendor description</p>", category: "Servers", shopifyProductType: "Servers" },
    features: [], pricing: { plans: [] }, vendorName: "Test Vendor",
  };
  const result = mapper.buildShopifyProductPayload(product);
  assert.equal(result.product.body_html, "<p>vendor description</p>");
});

test("domain: bodyInputFingerprint is deterministic", () => {
  const fp1 = bodyDomain.bodyInputFingerprint({ bodyHtml: APPROVED_BODY_HTML, shopifyProductId: 9345707245807, handle: "ovhcloud-rise-1", sourceFactsFingerprint: "fp" });
  const fp2 = bodyDomain.bodyInputFingerprint({ bodyHtml: APPROVED_BODY_HTML, shopifyProductId: 9345707245807, handle: "ovhcloud-rise-1", sourceFactsFingerprint: "fp" });
  assert.equal(fp1, fp2);
  assert.notEqual(fp1, bodyDomain.bodyInputFingerprint({ bodyHtml: "<p>different</p>", shopifyProductId: 9345707245807, handle: "ovhcloud-rise-1", sourceFactsFingerprint: "fp" }));
});
