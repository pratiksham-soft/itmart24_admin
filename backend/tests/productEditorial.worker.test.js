const test = require("node:test");
const assert = require("node:assert/strict");
const admin = require("firebase-admin");
const domain = require("../src/services/productEditorial.domain.ts");
const { load, memoryFirestore } = require("./helpers/editorialHarness");
const product = { vendorId: "v", vendor: { basic: { productName: "Example", description: "An adequately detailed description of the product's supported features." } } };
function setup() {
  const db = memoryFirestore({ "products/old": { ...product, createdAt: admin.firestore.Timestamp.fromMillis(1000) } });
  const collection = db.collection;
  db.collection = name => {
    if (name !== "products") return collection(name);
    let lower, after, max = 100;
    const query = { doc: id => collection(name).doc(id), where: (_field, _op, value) => { lower = value.toMillis(); return query; }, orderBy: () => query, limit: n => { max = n; return query; }, startAfter: (time, id) => { after = [time.toMillis(), id]; return query; }, get: async () => {
      const docs = [...db.records.entries()].filter(([key, value]) => key.startsWith("products/") && value.createdAt.toMillis() >= lower && (!after || value.createdAt.toMillis() > after[0] || value.createdAt.toMillis() === after[0] && key.split("/")[1] > after[1])).sort(([a, av], [b, bv]) => av.createdAt.toMillis() - bv.createdAt.toMillis() || a.localeCompare(b)).slice(0, max).map(([key, value]) => ({ id: key.split("/")[1], data: () => value }));
      return { docs, size: docs.length };
    } }; return query;
  };
  const store = load("services/productEditorial.store.ts", { "../config/firebaseAdmin": { firestore: db }, "./productEditorial.domain": domain });
  const query = { where: () => query, limit: () => query, get: async () => ({ docs: [...db.records.entries()].filter(([key, value]) => key.startsWith("_productEditorialJobs/") && ["queued", "running"].includes(value.status)).map(([key, value]) => ({ id: key.split("/")[1], data: () => value })) }) };
  const worker = load("services/productEditorial.worker.ts", { "../config/firebaseAdmin": { firestore: db }, "./productEditorial.store": { ...store, jobsRef: () => query }, "./productEditorial.domain": domain, "./productEditorial.research": { collectEvidence: async () => ({ evidence: { s1: { title: "Submitted facts", excerpt: "Supported feature", origin: "vendor" } }, unavailable: [] }) }, "./productProsConsAi.service": { generateProsConsDraft: async () => ({ pros: [{ id: "p1", text: "A supported feature", sourceIds: ["s1"], excerpt: "Supported feature" }], cons: [], unresolvedQuestions: [], outcome: "draft_ready", model: "mock" }), ProsConsAiError: class extends Error {} } });
  return { db, store, worker };
}
test("submission reconciliation starts at activation boundary and deduplicates new vendor submissions", async () => {
  const original = process.env.PROS_CONS_AUTO_PREPARE_ENABLED; process.env.PROS_CONS_AUTO_PREPARE_ENABLED = "true";
  try {
    const { db, worker } = setup();
    await worker.reconcileNewSubmissions(); assert.equal([...db.records.keys()].some(k => k.startsWith("_productEditorialJobs/")), false);
    db.records.set("products/new", { ...product, createdAt: admin.firestore.Timestamp.fromMillis(Date.now() + 100) });
    await worker.reconcileNewSubmissions(); await worker.reconcileNewSubmissions();
    const jobs = [...db.records.entries()].filter(([k]) => k.startsWith("_productEditorialJobs/"));
    assert.equal(jobs.length, 1); assert.equal(jobs[0][1].productId, "new");
  } finally { if (original === undefined) delete process.env.PROS_CONS_AUTO_PREPARE_ENABLED; else process.env.PROS_CONS_AUTO_PREPARE_ENABLED = original; }
});
test("real worker cycle finishes once as a proposal, preserves draft and respects project guard", async () => {
  const keys = ["PROS_CONS_AUTO_PREPARE_ENABLED", "PROS_CONS_WORKER_ENABLED", "PROS_CONS_FIREBASE_PROJECT_ID", "FIREBASE_PROJECT_ID"];
  const previous = keys.map(k => process.env[k]);
  Object.assign(process.env, { PROS_CONS_AUTO_PREPARE_ENABLED: "false", PROS_CONS_WORKER_ENABLED: "true", PROS_CONS_FIREBASE_PROJECT_ID: "fixture", FIREBASE_PROJECT_ID: "fixture" });
  try {
    const { db, store, worker } = setup();
    assert.equal(worker.workerAvailable(), true);
    const job = await store.enqueueGeneration("old", product, "manual");
    await worker.runEditorialWorkerCycle(); await worker.stopEditorialWorker();
    assert.equal(db.records.get(`_productEditorialJobs/${job.jobId}`).status, "succeeded");
    assert.equal(db.records.has("productEditorial/old/draft/current"), false);
    assert.equal(db.records.has(`productEditorial/old/proposals/${job.jobId}`), true);
    assert.equal(await store.claimJob(job.jobId, "another-worker"), null);
    process.env.PROS_CONS_FIREBASE_PROJECT_ID = "another-project"; assert.equal(worker.workerAvailable(), false);
  } finally { keys.forEach((k, i) => { if (previous[i] === undefined) delete process.env[k]; else process.env[k] = previous[i]; }); }
});
