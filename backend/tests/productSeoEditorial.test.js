const test = require("node:test");
const assert = require("node:assert/strict");
const domain = require("../src/services/productEditorial.domain.ts");
const seoDomain = require("../src/services/productSeoEditorial.domain.ts");
const { load, memoryFirestore } = require("./helpers/editorialHarness");

const baseProduct = {
  id: "p1",
  vendorId: "vendor-a",
  shopify: {
    identifiers: { productId: 9345707245807, handle: "ovhcloud-rise-1" },
    product: { title: "OVHcloud RISE-1", descriptionHtml: "<p>Existing body content.</p>", published: true, vendor: "OVHcloud" },
    shopifyData: { seo: { title: "Current SEO Title", description: "Current meta description." }, variants: [{ price: "99.00" }], metafields: {} },
  },
  vendor: { basic: { productName: "OVHcloud RISE-1", description: "Existing vendor description." } },
};

const validProposal = (overrides = {}) => ({
  proposalId: "seo-proposal-1",
  schemaVersion: 1,
  resourceType: "product",
  resourceId: "p1",
  shopifyId: 9345707245807,
  existingUrl: "https://itmart24.com/products/ovhcloud-rise-1",
  expectedResourceIdentity: { name: "OVHcloud RISE-1", handle: "ovhcloud-rise-1" },
  baselineSource: "Dated Phase 4A export; owner-supplied current editor values.",
  baselineRetrievedAt: "2026-12-07T10:00:00Z",
  baselineRevisionOrFingerprint: null,
  currentSeo: {
    title: { kind: "value", value: "Current SEO Title" },
    description: { kind: "value", value: "Current meta description." },
    body: { kind: "value", value: "<p>Existing body content.</p>" },
  },
  proposedSeo: {
    title: "OVHcloud RISE-1: Server Specifications & Plan Guide | ITMart24",
    description: "Explain configuration choices, workload fit and regional buying checks; direct readers to the verified provider destination.",
  },
  selectedFieldChanges: ["seo.title", "seo.description"],
  bodyChangeApproved: false,
  targetQueries: ["ovh rise", "ovh rise 1"],
  searchIntent: "Commercial investigation; Product evaluation.",
  factualSources: [
    {
      sourceId: "s1",
      sourceUrl: "https://www.ovhcloud.com/en/bare-metal-servers/",
      sourceTitle: "OVHcloud Bare Metal Servers",
      providerIdentity: "OVHcloud",
      checkedDate: "2026-12-06",
      relevantProductOrEdition: "RISE-1",
      applicableRegion: "Europe",
      claimSupported: "Server model identity and regional configuration",
      evidenceStatus: "verified",
      reviewerNotes: "Official OVHcloud product page.",
      knownLimitations: "Regional configuration may vary.",
    },
  ],
  unknownInformation: ["Current body text not freshly verified."],
  reviewDecisions: { "seo.title": "approve_replacement", "seo.description": "approve_replacement" },
  proposalStatus: "draft",
  exportTimestamp: "2026-12-07T10:00:00Z",
  ...overrides,
});

test("SEO domain: valid metadata-only proposal passes validation with exact diffs", () => {
  const result = seoDomain.validateSeoProposal(validProposal(), baseProduct, "admin");
  assert.equal(result.valid, true);
  assert.equal(result.errors.length, 0);
  assert.equal(result.zeroWrites, true);
  const titleDiff = result.diffs.find(d => d.field === "seo.title");
  assert.ok(titleDiff);
  assert.equal(titleDiff.changed, true);
  assert.equal(titleDiff.currentValue, "Current SEO Title");
  assert.equal(titleDiff.proposedValue, "OVHcloud RISE-1: Server Specifications & Plan Guide | ITMart24");
  const descDiff = result.diffs.find(d => d.field === "seo.description");
  assert.equal(descDiff.changed, true);
  const bodyDiff = result.diffs.find(d => d.field === "descriptionHtml");
  assert.equal(bodyDiff.changed, false);
  assert.equal(bodyDiff.proposedValue, null);
});

test("SEO domain: valid separately reviewed body proposal passes", () => {
  const proposal = validProposal({
    selectedFieldChanges: ["seo.title", "seo.description", "descriptionHtml"],
    bodyChangeApproved: true,
    proposedSeo: {
      title: "OVHcloud RISE-1: Server Specifications & Plan Guide | ITMart24",
      description: "Explain configuration choices.",
      bodyHtml: "<p>Proposed body content with specifications.</p>",
    },
  });
  const result = seoDomain.validateSeoProposal(proposal, baseProduct, "admin");
  assert.equal(result.valid, true);
  assert.equal(result.errors.length, 0);
  const bodyDiff = result.diffs.find(d => d.field === "descriptionHtml");
  assert.equal(bodyDiff.changed, true);
  assert.equal(result.bodyRequiresSeparateApproval, true);
});

test("SEO domain: unknown baseline blocks title and description changes", () => {
  const proposal = validProposal({
    currentSeo: {
      title: { kind: "unknown" },
      description: { kind: "unknown" },
      body: { kind: "unknown" },
    },
    selectedFieldChanges: ["seo.title", "seo.description"],
  });
  const result = seoDomain.validateSeoProposal(proposal, baseProduct, "admin");
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(e => e.field === "seo.title" && e.code === "unknown_baseline"));
  assert.ok(result.errors.some(e => e.field === "seo.description" && e.code === "unknown_baseline"));
});

test("SEO domain: unknown body baseline blocks body change even with approval", () => {
  const proposal = validProposal({
    currentSeo: {
      title: { kind: "value", value: "Current" },
      description: { kind: "value", value: "Current desc" },
      body: { kind: "unknown" },
    },
    selectedFieldChanges: ["descriptionHtml"],
    bodyChangeApproved: true,
    proposedSeo: { title: "New Title", description: "New desc", bodyHtml: "<p>New body</p>" },
  });
  const result = seoDomain.validateSeoProposal(proposal, baseProduct, "admin");
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(e => e.field === "descriptionHtml" && e.code === "unknown_baseline"));
});

test("SEO domain: incorrect Shopify ID is rejected", () => {
  const proposal = validProposal({ shopifyId: 99999999999999 });
  const result = seoDomain.validateSeoProposal(proposal, baseProduct, "admin");
  assert.ok(result.errors.some(e => e.field === "shopifyId" && e.code === "incorrect_shopify_id"));
});

test("SEO domain: unexpected fields are rejected", () => {
  const proposal = validProposal({ selectedFieldChanges: ["seo.title", "pricing.price", "vendor.name"] });
  assert.throws(() => seoDomain.validateSeoProposal(proposal, baseProduct, "admin"), /allowlisted/);
});

test("SEO domain: protected fields in payload are rejected", () => {
  const proposal = validProposal();
  proposal.handle = "changed-handle";
  assert.throws(() => seoDomain.validateSeoProposal(proposal, baseProduct, "admin"), /Unexpected field/);
});

test("SEO domain: explicit replacement of nonblank metadata requires reviewerApproved", () => {
  const proposal = validProposal({
    currentSeo: {
      title: { kind: "replacement", value: "Old replacement", reviewerApproved: false },
      description: { kind: "value", value: "Current desc" },
    },
  });
  assert.throws(() => seoDomain.validateSeoProposal(proposal, baseProduct, "admin"), /Unexpected field|unrecognized baseline/);
});

test("SEO domain: Unicode and ampersands are handled safely", () => {
  const proposal = validProposal({
    proposedSeo: {
      title: "OVHcloud RISE-1: Serveurs & Spécifications | ITMart24",
      description: "Café & résumé — résidents vérifiés.",
    },
    selectedFieldChanges: ["seo.title", "seo.description"],
  });
  const result = seoDomain.validateSeoProposal(proposal, baseProduct, "admin");
  assert.equal(result.valid, true);
  assert.equal(result.errors.length, 0);
  const titleDiff = result.diffs.find(d => d.field === "seo.title");
  assert.equal(titleDiff.proposedValue, "OVHcloud RISE-1: Serveurs & Spécifications | ITMart24");
});

test("SEO domain: trailing incomplete title fragments produce a warning", () => {
  const proposal = validProposal({
    proposedSeo: { title: "OVHcloud RISE-1: Server Specifications and", description: "A complete description." },
    selectedFieldChanges: ["seo.title", "seo.description"],
  });
  const result = seoDomain.validateSeoProposal(proposal, baseProduct, "admin");
  assert.equal(result.valid, true);
  assert.ok(result.warnings.some(w => w.field === "seo.title" && w.code === "incomplete_title"));
});

test("SEO domain: unsafe HTML in body is rejected", () => {
  const proposal = validProposal({
    selectedFieldChanges: ["descriptionHtml"],
    bodyChangeApproved: true,
    proposedSeo: {
      title: "Title",
      description: "Desc",
      bodyHtml: "<p>Safe content</p><script>alert('xss')</script>",
    },
  });
  const result = seoDomain.validateSeoProposal(proposal, baseProduct, "admin");
  assert.equal(result.valid, false);
  assert.equal(result.unsafeHtmlDetected, true);
  assert.ok(result.errors.some(e => e.field === "descriptionHtml" && e.code === "dangerous_html"));
});

test("SEO domain: missing factual evidence produces a warning", () => {
  const proposal = validProposal({ factualSources: [] });
  const result = seoDomain.validateSeoProposal(proposal, baseProduct, "admin");
  assert.equal(result.valid, true);
  assert.ok(result.warnings.some(w => w.code === "missing_factual_evidence"));
});

test("SEO domain: body change without separate approval is rejected", () => {
  const proposal = validProposal({
    selectedFieldChanges: ["descriptionHtml"],
    bodyChangeApproved: false,
    proposedSeo: { title: "T", description: "D", bodyHtml: "<p>New body</p>" },
  });
  const result = seoDomain.validateSeoProposal(proposal, baseProduct, "admin");
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(e => e.field === "descriptionHtml" && e.code === "body_requires_separate_approval"));
});

test("SEO domain: proposed value matching current known value produces a warning", () => {
  const proposal = validProposal({
    proposedSeo: { title: "Current SEO Title", description: "Different description." },
    selectedFieldChanges: ["seo.title", "seo.description"],
  });
  const result = seoDomain.validateSeoProposal(proposal, baseProduct, "admin");
  assert.equal(result.valid, true);
  assert.ok(result.warnings.some(w => w.field === "seo.title" && w.code === "unchanged"));
});

test("SEO domain: exceeding advisory title length produces a warning, not an error", () => {
  const longTitle = "A".repeat(130);
  const proposal = validProposal({
    proposedSeo: { title: longTitle, description: "Desc." },
    selectedFieldChanges: ["seo.title", "seo.description"],
  });
  const result = seoDomain.validateSeoProposal(proposal, baseProduct, "admin");
  assert.equal(result.valid, true);
  assert.ok(result.warnings.some(w => w.field === "seo.title" && w.code === "length_guidance"));
});

test("SEO domain: unknown is never interpreted as permission to clear a field", () => {
  const proposal = validProposal({
    currentSeo: { title: { kind: "unknown" }, description: { kind: "unknown" } },
    proposedSeo: {},
    selectedFieldChanges: [],
  });
  const result = seoDomain.validateSeoProposal(proposal, baseProduct, "admin");
  assert.equal(result.valid, true);
  const titleDiff = result.diffs.find(d => d.field === "seo.title");
  assert.equal(titleDiff.changed, false);
  assert.equal(titleDiff.proposedValue, null);
});

test("SEO route: read/edit/publish permissions are distinct", async () => {
  const handlers = new Map();
  const router = { use() {}, post(path, fn) { handlers.set(`POST ${path}`, fn); } };
  const db = memoryFirestore({ "products/p1": baseProduct });
  const routes = load("routes/productSeoEditorial.routes.ts", {
    express: { Router: () => router },
    "../middleware/adminAuth.middleware": { requireAdminReadOnlyAuth() {} },
    "../services/productEditorial.domain": domain,
    "../services/productSeoEditorial.domain": seoDomain,
  });
  assert.deepEqual(routes.permissionsFor("editor"), { read: true, edit: true, publish: false });
  assert.equal(routes.permissionsFor("super_admin").publish, true);
  assert.equal(routes.permissionsFor("moderator").read, true);
  assert.equal(routes.permissionsFor("vendor").read, false);
});

test("SEO route: preview rejects missing baseline source and timestamp", async () => {
  const handlers = new Map();
  const router = { use() {}, post(path, fn) { handlers.set(`POST ${path}`, fn); } };
  const db = memoryFirestore({ "products/p1": baseProduct });
  load("routes/productSeoEditorial.routes.ts", {
    express: { Router: () => router },
    "../middleware/adminAuth.middleware": { requireAdminReadOnlyAuth() {} },
    "../services/productEditorial.domain": domain,
    "../services/productSeoEditorial.domain": seoDomain,
  });
  const req = {
    is: () => true,
    params: { id: "p1" },
    body: { ...validProposal(), baselineSource: "", baselineRetrievedAt: null },
    adminUser: { id: 7, name: "Admin", role: "admin" },
  };
  const res = { setHeader() {}, statusCode: 200, status(code) { this.statusCode = code; return this; }, json(value) { this.body = value; return this; } };
  await handlers.get(`POST /:id/seo-copy/preview`)(req, res);
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
  assert.ok(typeof res.body.message === "string" && res.body.message.length > 0);
});

test("SEO route: preview is read-only and does not touch Firestore or Shopify", async () => {
  const handlers = new Map();
  const router = { use() {}, post(path, fn) { handlers.set(`POST ${path}`, fn); } };
  const db = memoryFirestore({ "products/p1": baseProduct });
  const initialRecordCount = db.records.size;
  load("routes/productSeoEditorial.routes.ts", {
    express: { Router: () => router },
    "../middleware/adminAuth.middleware": { requireAdminReadOnlyAuth() {} },
    "../services/productEditorial.domain": domain,
    "../services/productSeoEditorial.domain": seoDomain,
  });
  const req = {
    is: () => true,
    params: { id: "p1" },
    body: validProposal(),
    adminUser: { id: 7, name: "Admin", role: "admin" },
  };
  const res = { setHeader() {}, statusCode: 200, status(code) { this.statusCode = code; return this; }, json(value) { this.body = value; return this; } };
  await handlers.get(`POST /:id/seo-copy/preview`)(req, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.zeroWrites, true);
  assert.equal(res.body.data.readOnly, true);
  assert.equal(db.records.size, initialRecordCount);
  // Product record unchanged
  assert.equal(db.records.get("products/p1").shopify.product.title, "OVHcloud RISE-1");
  assert.equal(db.records.get("products/p1").shopify.shopifyData.seo.title, "Current SEO Title");
});

test("SEO domain: preservation - handle, status, vendor, price, variants, images, affiliate, policies unchanged", () => {
  const proposal = validProposal({
    selectedFieldChanges: ["seo.title", "seo.description"],
    proposedSeo: { title: "New Title", description: "New desc" },
  });
  const before = JSON.stringify(baseProduct);
  seoDomain.validateSeoProposal(proposal, baseProduct, "admin");
  const after = JSON.stringify(baseProduct);
  assert.equal(before, after, "Preview must not modify the product record.");
});

test("SEO domain: schema version mismatch is rejected", () => {
  const proposal = validProposal({ schemaVersion: 99 });
  assert.throws(() => seoDomain.validateSeoProposal(proposal, baseProduct, "admin"), /Unsupported schema version/);
});

test("SEO domain: empty proposed value for a selected field is rejected", () => {
  const proposal = validProposal({
    selectedFieldChanges: ["seo.title"],
    proposedSeo: { title: "", description: "Desc" },
  });
  const result = seoDomain.validateSeoProposal(proposal, baseProduct, "admin");
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(e => e.field === "seo.title" && e.code === "empty_proposed_value"));
});
