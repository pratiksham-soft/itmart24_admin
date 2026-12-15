const test = require("node:test");
const assert = require("node:assert/strict");
const domain = require("../src/services/productEditorial.domain.ts");
const { load, memoryFirestore } = require("./helpers/editorialHarness");
const product = { vendor: { basic: { productName: "Example", description: "A sufficiently detailed product description for independent editorial review." } }, shopify: { productId: 123 } };
const raw = { expectedRevision: 0, pros: [{ id: "p1", text: "An example supported feature.", sourceIds: ["s1"], excerpt: "Official feature description.", evidenceStatus: "verified" }], cons: [], evidence: { s1: { title: "Documentation", excerpt: "Official feature description." } }, unresolvedQuestions: [] };
async function setup(options = {}) {
  const db = memoryFirestore({ "products/p": product });
  const store = load("services/productEditorial.store.ts", { "../config/firebaseAdmin": { firestore: db }, "./productEditorial.domain": domain });
  const draft = await store.saveEditorialDraft("p", domain.validateDraft(raw), 0, 7);
  let remote = { shopifyProductId: 123, type: "multi_line_text_field", value: "", exists: false, compareDigest: null, status: "DRAFT", onlineStoreUrl: null, retrievedAt: "now" };
  let writes = 0, finalizations = 0;
  const baselineToken = s => domain.hashObject({ type: s.type, value: s.value, exists: s.exists, compareDigest: s.compareDigest });
  const shopify = {
    baselineToken, serializeForType: domain.serializeProsConsForShopify,
    publicationMessage: s => s.status === "DRAFT" ? "Saved; product remains a draft." : "Saved.",
    readShopifySnapshot: async () => { if (options.readError) throw new Error("read failed"); return { ...remote }; },
    writeShopifyAttempt: async attempt => {
      if (options.beforeWrite) await options.beforeWrite();
      writes++;
      if (remote.compareDigest !== attempt.baseline.compareDigest) throw Object.assign(new Error("remote conflict"), { status: 409 });
      remote = { ...remote, value: attempt.serializedPayload, exists: true, compareDigest: domain.hashContent(attempt.serializedPayload) };
      if (options.lostResponse && writes === 1) throw new Error("response lost");
    },
  };
  const storeMock = { ...store, finishAttempt: async (...args) => { finalizations++; if (options.finalizeError && finalizations === 1) throw new Error("database unavailable"); return store.finishAttempt(...args); } };
  const service = load("services/productEditorial.publish.ts", { "./productEditorial.domain": domain, "./productEditorial.store": storeMock, "./productEditorial.shopify": shopify });
  const body = { expectedRevision: draft.revision, idempotencyKey: "same-request", baselineToken: baselineToken(remote), replaceExisting: true, allowSingleList: true };
  return { db, store, service, body, actor: { id: 7, name: "Admin" }, writes: () => writes, remote: () => remote, externalEdit: () => { remote = { ...remote, exists: true, value: "An external assessment.", compareDigest: "external" }; } };
}
test("publication changes only one metafield; identical retry returns original result", async () => {
  const f = await setup();
  const first = await f.service.publishAssessment("p", product, f.body, f.actor);
  assert.match(first.message, /remains a draft/);
  const retry = await f.service.publishAssessment("p", product, f.body, f.actor);
  assert.equal(retry.alreadyPublished, true); assert.equal(f.writes(), 1);
  assert.equal(f.db.records.get("products/p").shopify.productId, 123);
  const publications = [...f.db.records.keys()].filter(k => k.startsWith("productEditorial/p/published/"));
  assert.equal(publications.length, 2); // immutable revision plus current pointer
  assert.equal(f.db.records.get("productEditorial/p").activePublication, null);
});
for (const failure of ["lostResponse", "finalizeError"]) test(`${failure}: retry reconciles exact original payload without writing twice`, async () => {
  const f = await setup({ [failure]: true });
  await assert.rejects(f.service.publishAssessment("p", product, f.body, f.actor));
  assert.ok(f.db.records.get("productEditorial/p").activePublication);
  await assert.rejects(f.store.saveEditorialDraft("p", domain.validateDraft({ ...raw, expectedRevision: 1 }), 1, 8), { status: 409 });
  const result = await f.service.publishAssessment("p", product, f.body, f.actor);
  assert.equal(result.revision, 1); assert.equal(f.writes(), 1);
  assert.equal((await f.store.getAttempt("p", "same-request")).state, "succeeded");
});
test("read failure never writes; an external baseline edit conflicts", async () => {
  const failRead = await setup({ readError: true });
  await assert.rejects(failRead.service.publishAssessment("p", product, failRead.body, failRead.actor)); assert.equal(failRead.writes(), 0);
  const external = await setup(); external.externalEdit();
  await assert.rejects(external.service.publishAssessment("p", product, external.body, external.actor), { status: 409 }); assert.equal(external.writes(), 0);
});
test("two concurrent requests cannot both own publication; key cannot target another revision", async () => {
  const f = await setup();
  const outcomes = await Promise.allSettled([f.service.publishAssessment("p", product, f.body, f.actor), f.service.publishAssessment("p", product, { ...f.body, idempotencyKey: "different-request" }, f.actor)]);
  assert.equal(outcomes.filter(r => r.status === "fulfilled").length, 1); assert.equal(f.writes(), 1);
  await assert.rejects(f.service.publishAssessment("p", product, { ...f.body, expectedRevision: 2 }, f.actor), { status: 409 });
});
