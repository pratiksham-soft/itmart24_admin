const test = require("node:test");
const assert = require("node:assert/strict");
const { JSDOM } = require("jsdom");
const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", { url: "https://admin.example.test" });
global.window = dom.window; global.document = dom.window.document;
Object.defineProperty(global, "navigator", { value: dom.window.navigator, configurable: true });
global.HTMLElement = dom.window.HTMLElement; global.IS_REACT_ACT_ENVIRONMENT = true;
dom.window.confirm = () => true;
const React = require("../../frontend/node_modules/react");
const { act } = React;
const { createRoot } = require("../../frontend/node_modules/react-dom/client");
const { load } = require("./helpers/editorialHarness");
const wait = () => new Promise(resolve => setTimeout(resolve, 0));
async function flush() { await act(async () => { await wait(); await wait(); }); }
const button = label => [...document.querySelectorAll("button")].find(b => b.textContent.trim() === label);
async function click(label) { const b = button(label); assert.ok(b, `Missing button: ${label}`); assert.equal(b.disabled, false, `Disabled button: ${label}`); await act(async () => { b.click(); await wait(); }); await flush(); }

test("editor preserves dirty work across tab hiding, saves first manual draft, reviews and republishes", async () => {
  let saved = null, published = null, dirty = false, confirmations = [], saveCount = 0;
  const baseRecord = { productId: "p", draft: null, published: null, proposals: [], stale: false, remote: { type: "multi_line_text_field", value: "", status: "DRAFT", exists: false }, baselineToken: "baseline", shopifyError: null, hasShopifyLink: true, activeAttempt: null, generationAvailable: true, permissions: { read: true, edit: true, publish: true } };
  const api = {
    getRecord: async () => ({ success: true, data: { ...baseRecord, draft: saved, published } }),
    history: async () => ({ success: true, data: { entries: [] } }),
    saveDraft: async (_id, draft) => { saveCount++; saved = { ...structuredClone(draft), revision: saveCount }; return { success: true, data: saved, message: "Draft saved" }; },
    publish: async (_id, body) => { confirmations.push(body); published = { revision: saved.revision, serializedPayload: "Pros\n• A supported feature", shopifyMetafieldType: "multi_line_text_field" }; return { success: true, data: { revision: saved.revision, message: "Saved. Product remains a draft." } }; },
  };
  const Component = load("../../frontend/src/pages/Products/ProsConsTab.tsx", { "../../services/productProsConsApi": { prosConsApi: api } }).default;
  function Harness({ hidden = false }) {
    const [editing, setEditing] = React.useState(false);
    return React.createElement("div", { hidden }, React.createElement(Component, { productId: "p", productName: "Example", editing, setEditing, hasUnsavedGeneralEdits: () => false, onDirtyChange: value => { dirty = value; } }));
  }
  const root = createRoot(document.getElementById("root"));
  await act(async () => { root.render(React.createElement(Harness)); }); await flush();
  await click("Write Manually"); assert.equal(dirty, true);
  assert.ok(button("Save Draft")); assert.equal(button("Save Draft").disabled, false);
  await click("Add pro");
  async function setValue(element, value) {
    const proto = element.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    await act(async () => { Object.getOwnPropertyDescriptor(proto, "value").set.call(element, value); element.dispatchEvent(new window.Event("input", { bubbles: true })); });
  }
  await setValue(document.querySelector('[aria-label="Pros statement 1"]'), "A supported feature");
  await act(async () => root.render(React.createElement(Harness, { hidden: true })));
  await act(async () => root.render(React.createElement(Harness, { hidden: false })));
  assert.equal(document.querySelector('[aria-label="Pros statement 1"]').value, "A supported feature");
  const unload = new window.Event("beforeunload", { cancelable: true }); window.dispatchEvent(unload); assert.equal(unload.defaultPrevented, true);
  await click("Add research evidence");
  const sourceInputs = [...document.querySelectorAll("fieldset input")].filter(input => input.type !== "checkbox");
  await setValue(sourceInputs[0], "Official documentation");
  const sourceArea = document.querySelector("fieldset textarea"); await setValue(sourceArea, "A supported feature is included in this plan.");
  const explanation = [...document.querySelectorAll("input")].find(e => e.parentElement.textContent.startsWith("Supporting explanation"));
  await setValue(explanation, "The documentation confirms this feature.");
  const sourceCheckbox = document.querySelector('fieldset input[type="checkbox"]');
  await act(async () => sourceCheckbox.click());
  const review = document.querySelector('[aria-label="Pros review 1"]');
  await act(async () => { review.value = "verified"; review.dispatchEvent(new window.Event("change", { bubbles: true })); });
  await click("Save Draft"); assert.equal(dirty, false); assert.equal(saved.pros[0].evidenceStatus, "verified");
  const singleCheckbox = [...document.querySelectorAll('input[type="checkbox"]')].find(e => e.parentElement.textContent.includes("I approve publishing only"));
  await act(async () => singleCheckbox.click());
  await click("Publish"); assert.equal(confirmations.length, 1); assert.match(document.body.textContent, /Published/);
  await setValue(document.querySelector('[aria-label="Pros statement 1"]'), "Updated supported feature");
  assert.equal(button("Publish Changes").disabled, true);
  await act(async () => { review.value = "verified"; review.dispatchEvent(new window.Event("change", { bubbles: true })); });
  await click("Save Draft"); await click("Publish Changes");
  assert.equal(confirmations.length, 2); assert.notEqual(confirmations[0].idempotencyKey, confirmations[1].idempotencyKey);
  await act(async () => root.unmount());
});
