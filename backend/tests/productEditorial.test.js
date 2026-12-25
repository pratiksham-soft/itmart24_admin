const test = require("node:test");
const assert = require("node:assert/strict");
const domain = require("../src/services/productEditorial.domain.ts");
const { load, memoryFirestore } = require("./helpers/editorialHarness");
const product = { vendorId: "vendor-a", vendor: { basic: { productName: "Example", description: "A product description with enough meaningful facts for editorial review." }, features: [{ name: "Backups", description: "Daily backups" }], productPlanPricing: { selectedPlan: "Free", plans: [{ name: "Free", price: 0 }] } } };
const rawDraft = () => ({ expectedRevision: 0, pros: [{ id: "p1", text: "Includes daily backups.", sourceIds: ["s1"], excerpt: "Daily backups are included.", evidenceStatus: "verified" }], cons: [], evidence: { s1: { title: "Product documentation", excerpt: "Daily backups are included." } }, unresolvedQuestions: [] });
function fixture() {
  const db = memoryFirestore({ "products/p": product });
  const store = load("services/productEditorial.store.ts", { "../config/firebaseAdmin": { firestore: db }, "./productEditorial.domain": domain });
  return { db, store };
}
test("maps actual vendor features/pricing and fingerprints relevant changes only", () => {
  assert.equal(domain.productFacts(product).pricing.selectedPlan, "Free");
  assert.equal(domain.productFacts(product).features[0].name, "Backups");
  assert.equal(domain.normalizeFingerprint(product), domain.normalizeFingerprint({ ...product, viewCount: 999 }));
  assert.notEqual(domain.normalizeFingerprint(product), domain.normalizeFingerprint({ ...product, vendor: { ...product.vendor, features: [{ name: "Backups", description: "Weekly" }] } }));
  assert.notEqual(domain.normalizeFingerprint(product), domain.normalizeFingerprint({ ...product, vendor: { ...product.vendor, productPlanPricing: { plans: [{ name: "Free", price: 5 }] } } }));
});
test("validates revisions, evidence membership, duplicate IDs, text and omitted optional fields", () => {
  assert.throws(() => domain.revision(undefined)); assert.throws(() => domain.revision(-1));
  const raw = rawDraft(); raw.pros[0].sourceIds = ["invented"]; assert.throws(() => domain.validateDraft(raw), /evidence/);
  const duplicate = rawDraft(); duplicate.cons = [duplicate.pros[0]]; assert.throws(() => domain.validateDraft(duplicate), /unique/);
  const markup = rawDraft(); markup.pros[0].text = "<img onerror=alert(1)>"; assert.throws(() => domain.validateDraft(markup), /plain text/);
  assert.equal(domain.validateDraft(rawDraft()).pros[0].evidenceStatus, "verified");
  assert.deepEqual(domain.clean({ a: undefined, nested: { b: undefined, c: 1 }, array: [undefined, 2] }), { nested: { c: 1 }, array: [2] });
});
test("publication requires reviewed evidence; missing status blocks; excluded points never serialize", () => {
  const draft = domain.validateDraft(rawDraft());
  assert.throws(() => domain.publishable(draft, true), /Review/);
  const reviewed = domain.stampReviews(draft, null, 7);
  assert.throws(() => domain.publishable(reviewed, false), /one list/);
  assert.equal(domain.publishable(reviewed, true).pros.length, 1);
  reviewed.pros.push({ ...reviewed.pros[0], id: "excluded", text: "Private excluded statement", evidenceStatus: "excluded" });
  const { pros, cons } = domain.publishable(reviewed, true);
  assert.doesNotMatch(domain.serializeProsConsForShopify(pros, cons), /Private/);
  const changed = structuredClone(reviewed); changed.pros[0].text = "Changed assertion";
  assert.equal(domain.stampReviews(changed, reviewed, 8).pros[0].evidenceStatus, "needs_verification");
});
test("two concurrent creates/saves with one expected revision: one succeeds and one conflicts", async () => {
  const { db, store } = fixture();
  const results = await Promise.allSettled([store.saveEditorialDraft("p", domain.validateDraft(rawDraft()), 0, 1), store.saveEditorialDraft("p", domain.validateDraft(rawDraft()), 0, 2)]);
  assert.equal(results.filter(r => r.status === "fulfilled").length, 1);
  assert.equal(results.find(r => r.status === "rejected").reason.status, 409);
  assert.equal(db.records.get("productEditorial/p/draft/current").revision, 1);
  assert.equal(db.records.get("productEditorial/p").schemaVersion, 2);
});
test("generation job completion remains terminal and does not overwrite a manual draft", async () => {
  const { db, store } = fixture();
  const job = await store.enqueueGeneration("p", product, "submission", true);
  assert.equal(await store.enqueueGeneration("p", product, "submission", true), null);
  const claimed = await store.claimJob(job.jobId, "worker-a");
  await store.saveEditorialDraft("p", domain.validateDraft(rawDraft()), 0, 7);
  const proposal = { proposalId: job.jobId, baseRevision: 0, inputFingerprint: domain.normalizeFingerprint(product), pros: [], cons: [], evidence: {}, unresolvedQuestions: [], outcome: "insufficient_evidence", model: "mock", createdAt: new Date().toISOString(), accepted: false };
  await store.completeJob(claimed, proposal);
  assert.equal(db.records.get(`_productEditorialJobs/${job.jobId}`).status, "outdated");
  assert.equal(await store.claimJob(job.jobId, "worker-b"), null);
  assert.equal(db.records.get("productEditorial/p/draft/current").pros[0].text, "Includes daily backups.");
  await assert.rejects(store.acceptEditorialGenerationProposal("p", job.jobId, 1, 7), { status: 409 });
});
test("changed product facts invalidate prior reviews and the initial Shopify baseline stays immutable", async () => {
  const { db, store } = fixture();
  const saved = await store.saveEditorialDraft("p", domain.validateDraft(rawDraft()), 0, 7);
  assert.equal(saved.pros[0].evidenceStatus, "verified");
  db.records.set("products/p", { ...product, vendor: { ...product.vendor, features: [{ name: "Backups", description: "Changed fact" }] } });
  const current = await store.saveEditorialDraft("p", domain.validateDraft({ ...rawDraft(), expectedRevision: 1 }), 1, 7);
  assert.equal(current.pros[0].evidenceStatus, "needs_verification");
  await store.captureInitialSnapshot("p", { value: "Original assessment" });
  await store.captureInitialSnapshot("p", { value: "Later assessment" });
  assert.equal(db.records.get("productEditorial/p").initialShopifySnapshot.value, "Original assessment");
});
test("expired worker cannot finish after a new worker claims its lease; retries stop", async () => {
  const { db, store } = fixture();
  const job = await store.enqueueGeneration("p", product, "request");
  const a = await store.claimJob(job.jobId, "a");
  db.records.get(`_productEditorialJobs/${job.jobId}`).leaseExpiresAt = new Date(0).toISOString();
  const b = await store.claimJob(job.jobId, "b"); assert.equal(b.leaseOwner, "b");
  await assert.rejects(store.completeJob(a, {}), { status: 409 });
  const current = db.records.get(`_productEditorialJobs/${job.jobId}`); current.attemptCount = 5;
  await store.failJob({ ...b, attemptCount: 5 }, "failed", true);
  assert.equal(db.records.get(`_productEditorialJobs/${job.jobId}`).status, "failed");
  assert.equal(await store.claimJob(job.jobId, "c"), null);
});
test("supported serialization preserves plain text and produces safe rich text structures", () => {
  const gateway = load("services/productEditorial.shopify.ts", { "./shopifyHttp": { shopifyGraphQL: {} }, "./productEditorial.domain": domain });
  const pros = [{ text: "Files & backups" }];
  assert.equal(gateway.serializeForType(pros, [], "multi_line_text_field"), "Pros\n• Files & backups");
  const rich = JSON.parse(gateway.serializeForType(pros, [], "rich_text_field"));
  assert.equal(rich.children[1].children[0].children[0].value, "Files & backups");
  assert.throws(() => gateway.serializeForType(pros, [], "number_integer"), { status: 409 });
});
test("Shopify read errors and incomplete writes cannot report success", async () => {
  const gateway = load("services/productEditorial.shopify.ts", { "./shopifyHttp": { shopifyGraphQL: { post: async () => ({ data: { errors: [{ message: "schema error" }] } }) } }, "./productEditorial.domain": domain });
  await assert.rejects(gateway.readShopifySnapshot(123), { status: 502 });
  const incomplete = load("services/productEditorial.shopify.ts", { "./shopifyHttp": { shopifyGraphQL: { post: async () => ({ data: { data: {} } }) } }, "./productEditorial.domain": domain });
  await assert.rejects(incomplete.writeShopifyAttempt({ shopifyProductId: 123, baseline: { compareDigest: null } }), { status: 502 });
});
test("source retrieval blocks local, private, encoded loopback and mapped addresses", () => {
  const research = load("services/productEditorial.research.ts", { "./productEditorial.domain": domain });
  for (const ip of ["127.0.0.1", "169.254.169.254", "10.2.3.4", "::1", "::ffff:127.0.0.1", "2002:7f00:1::", "2001:db8::1"]) assert.equal(research.isPublicAddress(ip), false, ip);
  for (const url of ["http://127.1", "http://2130706433", "file:///etc/passwd", "http://a:secret@example.com", "http://localhost", "http://[::ffff:127.0.0.1]"]) assert.throws(() => research.validateSourceUrl(url), undefined, url);
  assert.equal(research.isPublicAddress("8.8.8.8"), true);
});
test("AI rejects fabricated source IDs instead of accepting unsupported points", () => {
  const ai = load("services/productProsConsAi.service.ts", { "./aiProvider.service": {}, "./productEditorial.domain": domain, axios: {} });
  assert.throws(() => ai.validateGeneratedPoints([{ text: "A fact", sourceIds: ["fake"], excerpt: "fact" }], "pro", new Set(["real"])), /unknown evidence/);
});
test("generation can use its dedicated model with the existing Groq provider", async () => {
  const previous = process.env.PROS_CONS_GROQ_MODEL; process.env.PROS_CONS_GROQ_MODEL = "configured-test-model";
  let chosen;
  try {
    const ai = load("services/productProsConsAi.service.ts", {
      "./aiProvider.service": { getAIProviderRuntimeConfig: async () => ({ provider: "groq_replicate", groqApiKey: "test-only" }) }, "./productEditorial.domain": domain,
      axios: { post: async (_url, body) => { chosen = body.model; return { data: { choices: [{ message: { content: JSON.stringify({ outcome: "draft_ready", pros: [{ id: "p1", text: "A documented fact", sourceIds: ["s1"], excerpt: "fact" }], cons: [], unresolvedQuestions: [] }) } }] } }; } },
    });
    const result = await ai.generateProsConsDraft({ productId: "p", productName: "Product", evidenceSources: [{ id: "s1", type: "product_field", title: "Facts", excerpt: "A documented fact" }] });
    assert.equal(chosen, "configured-test-model"); assert.equal(result.model, "configured-test-model");
  } finally { if (previous === undefined) delete process.env.PROS_CONS_GROQ_MODEL; else process.env.PROS_CONS_GROQ_MODEL = previous; }
});
test("research refuses private DNS answers before opening a connection", async () => {
  let connections = 0;
  const research = load("services/productEditorial.research.ts", { "./productEditorial.domain": domain, "dns/promises": { lookup: async () => [{ address: "169.254.169.254", family: 4 }] }, https: { request: () => { connections++; throw new Error("Must not connect"); } } });
  await assert.rejects(research.fetchOfficialSource("https://example.com/docs"), /not public/);
  assert.equal(connections, 0);
});
test("research pins checked DNS addresses and rejects a private redirect", async () => {
  const { EventEmitter } = require("node:events");
  let pinned, connections = 0;
  const research = load("services/productEditorial.research.ts", {
    "./productEditorial.domain": domain,
    "dns/promises": { lookup: async () => [{ address: "8.8.8.8", family: 4 }] },
    https: { request: (_url, options, callback) => {
      connections++;
      options.lookup("example.com", { all: true }, (_error, records) => { pinned = records[0].address; });
      const req = new EventEmitter(); req.destroy = error => { if (error) req.emit("error", error); req.emit("close"); };
      req.end = () => { const res = new EventEmitter(); res.statusCode = 302; res.headers = { location: "http://127.0.0.1/private" }; res.destroy = () => {}; callback(res); req.emit("close"); };
      return req;
    } },
  });
  await assert.rejects(research.fetchOfficialSource("https://example.com/docs"), /Private and local/);
  assert.equal(pinned, "8.8.8.8"); assert.equal(connections, 1);
});
