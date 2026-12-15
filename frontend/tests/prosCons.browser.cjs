// Run with a local Playwright installation. All API traffic is mocked; no live products are accessed.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
(async () => {
  const { chromium } = require(process.argv[2] || "playwright");
  const { createServer } = await import(pathToFileURL(path.resolve(__dirname, "../node_modules/vite/dist/node/index.js")).href);
  const server = await createServer({ root: path.resolve(__dirname, ".."), configFile: path.resolve(__dirname, "../vite.config.ts"), server: { host: "127.0.0.1", port: 4198, strictPort: true } });
  let browser;
  try {
    await server.listen(); browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = []; page.on("pageerror", e => errors.push(e.message));
    let draft = null, publication = null, proposals = [], requests = 0;
    const remote = { type: "multi_line_text_field", value: "", status: "DRAFT", exists: false, onlineStoreUrl: null };
    const product = { id: "fixture", lifecycleStatus: "pending", vendor: { basic: { productName: "Fixture product", description: "A detailed fixture product description for browser verification." }, features: [], productPlanPricing: { plans: [] }, verification: {} }, shopify: { identifiers: { productId: 123 } } };
    await page.addInitScript(() => localStorage.setItem("itmart24_admin_session_token", "editorial-test-session"));
    await page.route("**/*", async route => {
      const request = route.request(), url = new URL(request.url());
      if (!url.pathname.includes("/api/")) { if (url.hostname === "127.0.0.1") return route.continue(); return route.abort(); }
      const reply = data => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true, data }) });
      if (url.pathname.endsWith("/api/product-categories")) return route.fulfill({ status: 200, contentType: "application/json", body: "[]" });
      if (url.pathname.endsWith("/api/products/fixture")) return reply(product);
      assert.equal(request.headers().authorization, "Bearer editorial-test-session"); requests++;
      if (url.pathname.endsWith("/pros-cons")) return reply({ productId: "fixture", draft, published: publication, proposals, stale: false, remote, baselineToken: "fixture-baseline", shopifyError: null, hasShopifyLink: true, activeAttempt: null, generationAvailable: true, permissions: { read: true, edit: true, publish: true } });
      if (url.pathname.endsWith("/history")) return reply({ entries: [] });
      if (url.pathname.endsWith("/draft")) { const body = request.postDataJSON(); draft = { ...body, revision: (draft?.revision || 0) + 1, updatedAt: new Date().toISOString() }; return reply(draft); }
      if (url.pathname.endsWith("/publish")) { const body = request.postDataJSON(); assert.equal(body.expectedRevision, draft.revision); publication = { revision: draft.revision, serializedPayload: `Pros\n• ${draft.pros[0].text}`, shopifyMetafieldType: "multi_line_text_field" }; remote.value = publication.serializedPayload; return reply({ revision: draft.revision, message: "Pros & Cons saved to Shopify. This product is still a draft." }); }
      if (url.pathname.endsWith("/generate")) {
        proposals = [{ proposalId: "fixture-proposal", baseRevision: draft?.revision || 0, pros: [{ id: "proposal-point", kind: "pro", text: "An alternative supported point", sourceIds: [], excerpt: "", evidenceStatus: "needs_verification" }], cons: [], evidence: {}, unresolvedQuestions: [], accepted: false, outcome: "draft_ready" }];
        return route.fulfill({ status: 202, contentType: "application/json", body: JSON.stringify({ success: true, data: { jobId: "fixture-job", status: "queued" } }) });
      }
      if (url.pathname.includes("/jobs/")) return reply({ jobId: "fixture-job", status: "succeeded", proposalId: "fixture-proposal" });
      if (url.pathname.endsWith("/accept")) { draft = { ...proposals[0], revision: (draft?.revision || 0) + 1, updatedAt: new Date().toISOString() }; proposals = []; return reply(draft); }
      return route.fulfill({ status: 404, body: "Unmocked fixture request" });
    });
    await page.goto("http://127.0.0.1:4198/tests/prosCons.browser.html");
    await page.getByRole("button", { name: "Pros & Con", exact: true }).click();
    await page.getByRole("button", { name: "Write Manually", exact: true }).click();
    await page.getByRole("button", { name: "Add pro", exact: true }).click();
    await page.getByLabel("Pros statement 1", { exact: true }).fill("Includes documented backups.");
    await page.getByRole("button", { name: "Overview", exact: true }).click();
    await page.getByRole("button", { name: "Pros & Con", exact: true }).click();
    assert.equal(await page.getByLabel("Pros statement 1", { exact: true }).inputValue(), "Includes documented backups.");
    page.once("dialog", dialog => dialog.dismiss()); await page.keyboard.press("Escape");
    assert.equal(await page.getByLabel("Pros statement 1", { exact: true }).isVisible(), true);
    await page.getByRole("button", { name: "Add research evidence", exact: true }).click();
    await page.getByLabel("Source title", { exact: true }).fill("Official feature documentation");
    await page.getByLabel("Supporting facts", { exact: true }).fill("Automated backups are included in this plan.");
    await page.getByLabel("Supporting explanation", { exact: true }).fill("The plan documentation explicitly includes backups.");
    await page.getByLabel("Official feature documentation", { exact: true }).check();
    await page.getByLabel("Pros review 1", { exact: true }).selectOption("verified");
    await page.getByRole("button", { name: "Save Draft", exact: true }).click();
    await page.getByLabel(/I approve publishing only/).check();
    await page.getByRole("button", { name: "Publish", exact: true }).click();
    await page.getByText("Pros & Cons saved to Shopify. This product is still a draft.", { exact: true }).waitFor();
    await page.getByLabel("Pros statement 1", { exact: true }).fill("Includes documented daily backups.");
    assert.equal(await page.getByRole("button", { name: "Publish Changes", exact: true }).isDisabled(), true);
    await page.getByLabel("Pros review 1", { exact: true }).selectOption("verified");
    await page.getByRole("button", { name: "Save Draft", exact: true }).click();
    await page.getByLabel(/I reviewed the existing Shopify assessment/).check();
    await page.getByRole("button", { name: "Publish Changes", exact: true }).click();
    await page.getByText("Pros & Cons saved to Shopify. This product is still a draft.", { exact: true }).waitFor();
    const current = await page.getByLabel("Pros statement 1", { exact: true }).inputValue();
    await page.getByRole("button", { name: "Regenerate Draft", exact: true }).click();
    await page.getByRole("button", { name: "Accept proposal", exact: true }).waitFor();
    assert.equal(await page.getByLabel("Pros statement 1", { exact: true }).inputValue(), current);
    page.once("dialog", dialog => dialog.accept());
    await page.getByRole("button", { name: "Accept proposal", exact: true }).click();
    await page.getByLabel("Pros statement 1", { exact: true }).filter({ hasText: "" }).waitFor();
    await page.waitForFunction(() => document.querySelector('[aria-label="Pros statement 1"]').value === "An alternative supported point");
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.getByLabel("Pros statement 1", { exact: true }).isVisible(), true);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2), false);
    assert.deepEqual(errors, []); assert.ok(requests > 5);
    console.log("PASS: actual product modal, authenticated requests, manual drafting, tab preservation, Escape warning, evidence review, publish/republish, proposal acceptance, mobile layout; no browser errors.");
  } finally { if (browser) await browser.close(); await server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
