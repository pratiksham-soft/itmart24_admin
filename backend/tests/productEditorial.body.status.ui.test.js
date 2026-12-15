const test = require("node:test");
const assert = require("node:assert/strict");
const { JSDOM } = require("jsdom");
const dom = new JSDOM("<!doctype html><body><div id='root'></div>", { url: "https://admin.example.test" });
global.window = dom.window; global.document = dom.window.document;
Object.defineProperty(global, "navigator", { value: dom.window.navigator, configurable: true });
global.HTMLElement = dom.window.HTMLElement; global.IS_REACT_ACT_ENVIRONMENT = true;
const React = require("../../frontend/node_modules/react");
const { act } = React;
const { createRoot } = require("../../frontend/node_modules/react-dom/client");
const { load } = require("./helpers/editorialHarness");
const hook = load("../../frontend/src/pages/Products/useBodyOwnershipStatus.ts", {
  "../../config/api": { API_BASE_URL: "https://fixture.invalid" },
  "../../services/adminApi": { getAdminAuthHeaders: () => ({ Authorization: "Bearer fixture" }) },
});
const Notice = load("../../frontend/src/pages/Products/BodyOwnershipNotice.tsx").default;
const Badge = load("../../frontend/src/components/ui/badge/Badge.tsx").default;
const SeoContentTab = load("../../frontend/src/pages/Products/SeoContentTab.tsx", {
  "../../components/ui/badge/Badge": { default: Badge, __esModule: true },
  "./BodyOwnershipNotice": { default: Notice, __esModule: true },
  "./useSeoProposalPreview": { useSeoProposalPreview: () => ({ preview: null, exportJson: null, validating: false, validate: async () => {} }) },
}).default;
function View({ productId = "p", isOpen = true }) {
  return React.createElement(Notice, { status: hook.useBodyOwnershipStatus(productId, isOpen) });
}
const response = (status, data) => ({ status, json: async () => data });
const unowned = { success: true, data: { reason: "unowned", omitBodyHtml: false, ownership: null } };
const protectedBody = { success: true, data: { reason: "approvedOwned", omitBodyHtml: true,
  ownership: { ownershipState: "approved", bodyRevision: 7, bodyHash: "fixture", approverName: "Fixture reviewer" } } };
const flush = async () => { await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); }); };
const originalFetch = global.fetch;
let root;
test.beforeEach(() => { document.body.innerHTML = "<div id='root'></div>"; root = createRoot(document.getElementById("root")); });
test.afterEach(async () => { await act(async () => root.unmount()); global.fetch = originalFetch; });
async function render(props = {}) { await act(async () => root.render(React.createElement(View, props))); await flush(); }

test("loading remains distinct from confirmed absence", async () => {
  global.fetch = () => new Promise(() => {});
  await render();
  assert.match(document.body.textContent, /Loading ownership/);
  assert.doesNotMatch(document.body.textContent, /No body editorial ownership record/);
});
for (const [name, status, payload, expected] of [
  ["confirmed unowned", 200, unowned, /confirmed unowned/],
  ["protected", 200, protectedBody, /Approved editorial content is protected/],
  ["423 unresolved", 423, { success: false, data: { omitBodyHtml: true, reason: "protectionActive" } }, /unresolved body operation is protected/],
  ["503 unavailable", 503, { success: false }, /status is unavailable/],
  ["401 authentication", 401, { success: false }, /authorized editorial account/],
  ["403 authorization", 403, { success: false }, /authorized editorial account/],
  ["malformed successful response", 200, {}, /status is unavailable/],
  ["malformed protected metadata", 200, { success: true, data: { reason: "approvedOwned", omitBodyHtml: true,
    ownership: { ownershipState: "approved", bodyHash: "fixture", approverName: { invalid: true } } } }, /status is unavailable/],
  ["contradictory unowned response", 200, { success: true, data: { reason: "unowned", omitBodyHtml: true } }, /status is unavailable/],
]) {
  test("actual status hook and presentation: " + name, async () => {
    global.fetch = async (_url, options) => {
      assert.equal(options.headers.Authorization, "Bearer fixture");
      return response(status, payload);
    };
    await render();
    assert.match(document.body.textContent, expected);
    if (name !== "confirmed unowned") assert.doesNotMatch(document.body.textContent, /No body editorial ownership record/);
    if (name === "protected") assert.match(document.body.textContent, /Body Revision: 7/);
  });
}
test("network failure is unavailable, never confirmed unowned", async () => {
  global.fetch = async () => { throw new Error("fixture disconnect"); };
  await render();
  assert.match(document.body.textContent, /status is unavailable/);
  assert.doesNotMatch(document.body.textContent, /No body editorial ownership record/);
});
for (const [status, expected] of [[200, /status is unavailable/], [423, /unresolved body operation/], [401, /authorized editorial account/]]) {
  test("invalid JSON preserves safe HTTP interpretation: " + status, async () => {
    global.fetch = async () => ({ status, json: async () => { throw new Error("fixture invalid JSON"); } });
    await render();
    assert.match(document.body.textContent, expected);
    assert.doesNotMatch(document.body.textContent, /confirmed unowned/);
  });
}
test("late previous-product response cannot replace current product status", async () => {
  let resolvePrevious, previousSignal;
  global.fetch = (url, options) => {
    if (url.includes("/old/")) { previousSignal = options.signal; return new Promise(resolve => { resolvePrevious = resolve; }); }
    return Promise.resolve(response(503, { success: false }));
  };
  await render({ productId: "old" });
  await render({ productId: "new" });
  assert.equal(previousSignal.aborted, true);
  assert.match(document.body.textContent, /status is unavailable/);
  await act(async () => resolvePrevious(response(200, unowned))); await flush();
  assert.match(document.body.textContent, /status is unavailable/);
  assert.doesNotMatch(document.body.textContent, /confirmed unowned/);
});
test("closing and reopening cancels the previous request for the same product", async () => {
  let resolvePrevious, calls = 0;
  global.fetch = () => ++calls === 1 ? new Promise(resolve => { resolvePrevious = resolve; })
    : Promise.resolve(response(423, { success: false }));
  await render({ productId: "p" });
  await render({ productId: "p", isOpen: false });
  await render({ productId: "p", isOpen: true });
  await act(async () => resolvePrevious(response(200, unowned))); await flush();
  assert.match(document.body.textContent, /unresolved body operation/);
});
test("actual SEO tab keeps existing metadata summaries separate from blocked ownership", async () => {
  await act(async () => root.render(React.createElement(SeoContentTab, {
    productId: "p", productName: "Fixture product", existingUrl: "https://fixture.invalid/p",
    currentSeo: { title: { kind: "value", value: "Retained title" }, description: { kind: "value", value: "Retained description" },
      body: { kind: "value", value: "<p>Retained body</p>" } },
    baselineSource: "Fixture baseline", baselineRetrievedAt: null, editing: false, setEditing: () => {},
    bodyOwnership: { productId: "p", state: "blocked", ownership: null },
  })));
  const heading = text => [...document.querySelectorAll("p")].find(p => p.textContent === text);
  assert.equal(heading("Current SEO Title").nextElementSibling.textContent, "Retained title");
  assert.equal(heading("Current Meta Description").nextElementSibling.textContent, "Retained description");
  assert.match(heading("Current Body Status").nextElementSibling.textContent, /Body present/);
  assert.match(heading("Body Editorial Ownership").nextElementSibling.textContent, /unresolved body operation/);
});
