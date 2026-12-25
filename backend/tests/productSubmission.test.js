const assert = require("node:assert/strict");
const test = require("node:test");
const { summarizeProductSubmission, isProductSubmissionReadyForReview } = require("../src/services/productSubmission.service");
const product = () => ({ id: "p1", vendorId: "v1", vendor: { basic: { productName: "Example" }, media: { thumbnailUrl: "https://example.com/image.png" } }, shopify: {}, createdAt: "2026-12-17T00:00:00Z" });
const subscription = () => ({ id: "s1", productId: "p1", vendorId: "v1", status: "active", plan: { planName: "Free" }, startDate: "2026-12-17T00:00:00Z" });
test("notifications wait for registration completion and retain legacy submission support", () => {
 assert.equal(isProductSubmissionReadyForReview(product()),true);
 for(const status of ["in_progress","incomplete","failed","awaiting_payment"]) assert.equal(isProductSubmissionReadyForReview({...product(),submission:{schemaVersion:1,status}}),false);
 assert.equal(isProductSubmissionReadyForReview({...product(),submission:{schemaVersion:1,status:"completed"}}),true);
});
test("legacy thumbnail-only products clearly show missing Shopify and subscription records", () => {
 const s = summarizeProductSubmission(product(), [], null);
 assert.equal(s.status, "incomplete");assert.equal(s.lastStage, "Thumbnail saved");assert.match(s.message, /Shopify product, subscription/);
 assert.doesNotMatch(s.message, /vendor abandoned/i);
});
test("a selected plan does not count as a saved subscription", () => {
 const p=product();p.submission={selectedPlan:{planName:"Free"}};
 const s=summarizeProductSubmission(p,[],null);assert.equal(s.status,"incomplete");assert.equal(s.checks.find(c=>c.label==="Subscription").saved,false);
});
test("completion requires matching Shopify, subscription and current-product link", () => {
 const p=product();p.shopify.productId=123;
 assert.equal(summarizeProductSubmission(p,[subscription()],null).status,"incomplete");
 assert.equal(summarizeProductSubmission(p,[subscription()],{subscriptionId:"s1"}).status,"completed");
 assert.equal(summarizeProductSubmission(p,[{...subscription(),vendorId:"other"}],{subscriptionId:"s1"}).status,"incomplete");
});
test("payment-pending products are distinct from completed registrations", () => {
 const p=product();p.shopify.productId=123;
 assert.equal(summarizeProductSubmission(p,[{...subscription(),status:"pending",startDate:null}],null).status,"awaiting_payment");
});

test("manually repaired Shopify and subscription links do not hide missing vendor uploads", () => {
 const p=product();p.shopify.productId=123;p.vendor.media={};p.submission={requirements:{thumbnail:true,mediaCount:1},status:"incomplete"};
 const result=summarizeProductSubmission(p,[subscription()],{subscriptionId:"s1"});
 assert.equal(result.status,"incomplete");assert.match(result.message,/thumbnail upload, selected product media/);
});
test("in-progress submissions become incomplete after inactivity and preserve recorded error", () => {
 const p=product();p.submission={status:"in_progress",stage:"uploading_media",updatedAt:"2026-12-17T00:00:00Z"};
 assert.equal(summarizeProductSubmission(p,[],null,Date.parse("2026-12-17T00:01:00Z")).status,"in_progress");
 assert.equal(summarizeProductSubmission(p,[],null,Date.parse("2026-12-17T00:30:00Z")).status,"incomplete");
 p.submission.status="failed";p.submission.lastError="Media upload failed";
 assert.equal(summarizeProductSubmission(p,[],null).lastError,"Media upload failed");
});
test("expired registered plans and imported Shopify listings are not called unfinished submissions", () => {
 const p=product();p.shopify.productId=123;
 assert.equal(summarizeProductSubmission(p,[{...subscription(),status:"expired"}],{subscriptionId:"s1"}).status,"completed");
 assert.equal(summarizeProductSubmission({...p,source:"shopify"},[],null),null);
});
