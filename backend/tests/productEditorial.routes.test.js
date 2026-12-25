const test = require("node:test");
const assert = require("node:assert/strict");
const domain = require("../src/services/productEditorial.domain.ts");
const { load, memoryFirestore } = require("./helpers/editorialHarness");
function setup() {
  const handlers = new Map();
  const router = { use() {}, get(path, ...fns) { handlers.set(`GET ${path}`, fns); }, patch(path, ...fns) { handlers.set(`PATCH ${path}`, fns); }, post(path, ...fns) { handlers.set(`POST ${path}`, fns); } };
  const db = memoryFirestore({ "products/p": { vendor: { basic: { productName: "Product", description: "A meaningful and sufficiently long saved product description." } } } });
  const store = load("services/productEditorial.store.ts", { "../config/firebaseAdmin": { firestore: db }, "./productEditorial.domain": domain });
  const routes = load("routes/productEditorial.routes.ts", { express: { Router: () => router }, "../config/firebaseAdmin": { firestore: db }, "../middleware/adminAuth.middleware": { requireAdminAuth: (req, res, next) => next() }, "../services/productEditorial.domain": domain, "../services/productEditorial.store": store, "../services/productEditorial.shopify": {}, "../services/productEditorial.publish": {}, "../services/productEditorialWorker.service": { workerAvailable: () => false } });
  async function call(method, path, role, body = {}) {
    const req = { params: { id: "p" }, query: {}, body, ...(role ? { adminUser: { id: 7, name: "Admin", role } } : {}) };
    const res = { statusCode: 200, status(code) { this.statusCode = code; return this; }, json(value) { this.body = value; return this; } };
    // Exercise the real mounted chain (auth middleware then the route handler),
    // not just the first function registered on the path.
    const chain = handlers.get(`${method} ${path}`) || [];
    let index = 0;
    const next = async (error) => { if (error) throw error; const fn = chain[index++]; if (fn) await fn(req, res, next); };
    await next();
    return res;
  }
  return { routes, call };
}
test("read/edit/publish permissions are distinct; vendors and unauthenticated actors denied", async () => {
  const { routes, call } = setup();
  assert.deepEqual(routes.permissionsFor("editor"), { read: true, edit: true, publish: false });
  assert.equal(routes.permissionsFor("super_admin").publish, true);
  for (const role of [undefined, "vendor", "moderator"]) assert.equal((await call("PATCH", "/:id/pros-cons/draft", role)).statusCode, 403);
  assert.equal((await call("POST", "/:id/pros-cons/publish", "editor")).statusCode, 403);
});
test("draft endpoints reject malformed payloads and missing revisions; manual mode remains usable", async () => {
  const { call } = setup();
  assert.equal((await call("PATCH", "/:id/pros-cons/draft", "admin", { pros: [], cons: [] })).statusCode, 400);
  const saved = await call("PATCH", "/:id/pros-cons/draft", "admin", { expectedRevision: 0, pros: [], cons: [], evidence: {}, unresolvedQuestions: [] });
  assert.equal(saved.statusCode, 200); assert.equal(saved.body.data.revision, 1);
  assert.equal((await call("POST", "/:id/pros-cons/generate", "admin")).statusCode, 503);
});
test("browser API always attaches admin bearer authentication", async () => {
  let captured;
  const originalFetch = global.fetch;
  global.fetch = async (url, options) => { captured = { url, options }; return { ok: true, json: async () => ({ success: true, data: {} }) }; };
  try {
    const api = load("../../frontend/src/services/productProsConsApi.ts", { "../config/api": { API_BASE_URL: "https://example.invalid" }, "./adminApi": { getAdminAuthHeaders: () => ({ Authorization: "Bearer fake-session" }), readApiError: async () => "error" } });
    await api.prosConsApi.getRecord("p"); assert.equal(captured.options.headers.Authorization, "Bearer fake-session");
    await api.prosConsApi.generate("p", "request"); assert.equal(captured.options.headers.Authorization, "Bearer fake-session");
    assert.equal(captured.options.headers["Content-Type"], "application/json");
  } finally { global.fetch = originalFetch; }
});
