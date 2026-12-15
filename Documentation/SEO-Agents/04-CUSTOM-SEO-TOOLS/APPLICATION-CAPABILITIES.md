# Existing editorial, analytics, comparison and SEO scripts

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local evidence 2026-12-07; historical measurements retain their own dates.

Evidence: Read-only local source inspection and retained evidence; no live provider or application execution. Related phases: Phase 1 through 3D.2 as cited. Limitations: configured/local/deployed/hosted-verified are distinct. No command here is authorization to execute it.

## Level 1 - Do not build the same system twice

ITMart24 already has product editing, evidence/research, pros-and-cons review, guarded publishing, vendor policies, internal analytics and comparison functionality. Source presence is a reusable starting point, not proof a feature is enabled for every user or deployed backend. OpenCode should extend proven gaps, not replace these systems with another independent database or generator.

## Level 2 - Existing functional areas

| Capability | Current source family | Safe way to learn |
|---|---|---|
| Editorial draft/evidence/proposals | Admin backend/src/services/productEditorial.domain.ts, store.ts, service.ts | Read types, revision/proposal state and tests; no API invocation |
| Official source research | productEditorial.research.ts | Read SSRF/redirect/text bounds; running it makes external requests |
| Pros/cons AI proposals | productProsConsAi.service.ts and editorial worker | Source/config only; generation uses provider/API and stores jobs |
| Guarded editorial publish | productEditorial.publish.ts and shopify.ts | Review baseline/revision/idempotency/readback rules; publication changes Shopify |
| Vendor product/policy sync | Vendor backend/services/shopifyProductSync.service.js | Read mappings; do not run synchronization |
| Product metadata refresh | refreshShopifyProductSeoCopy.ts | Read the dedicated guide; do not execute even for help |
| Product comparison | Theme comparison assets/snippets/pages and payload | Inspect actual current files and retained fixtures; preserve accessibility/interaction |
| Product/visitor analytics | Theme emitters and Admin/Vendor services | Trace event origin/token/batch/dedup; not equivalent to GA4 |
| SEO report/preview/batch builders | Script catalog below | Names such as Preview/dry-run do not prove zero side effects |

## Level 3 - Editorial data contracts and safety

Domain types distinguish Evidence (vendor/official/admin origin), Draft, Point, Proposal, Job, Attempt and Publication. Points carry verification state; drafts use revisions/fingerprints. Store is Firestore-backed, with initial baseline snapshots, proposals/jobs/publications. Existing source should remain the contract for future content-management work.

Research fetches bounded official sources with public-IP/SSRF checks and redirect constraints, limits source links/text and produces evidence requiring review. It is not first-hand product testing and cannot fabricate reviews. AI proposal generation does not mean approval/publication. Worker availability requires PROS_CONS_WORKER_ENABLED and matching configured Firebase project IDs; concurrency is bounded (default3, max5). Deployment/enabled state was not queried here.

Guarded publish requires reviewed draft, expected revision, baseline token, idempotency and Shopify compare-digest/readback checks. Uncertain attempts are not blindly retried. Target pros/cons metafield is existing `custom.pros_cons`, preserving established field type; publishing does not automatically activate a draft product. Do not replace with blind bulk writes.

Routes in productEditorial.routes.ts distinguish admin/editor/moderator read/edit/publish permissions. Important: the apparent GET pros-cons route can capture an initial Shopify baseline into Firestore. Do not assume an HTTP GET is side-effect-free. Generation queues jobs, proposal acceptance affects drafts, publication changes Shopify; preview serialization is distinct. Exact API mount prefixes should be confirmed in the current router before calling any route; none were invoked for documentation.

Internal analytics source uses CLICK/VIEW/IMPRESSION/TIME_SPENT, token/batch handling and visitor/session records. These aggregates are not GA4 sessions or confirmed commercial sales. Phase 2 architecture/event contract specifies the proposed reporting separation. Existing comparison UI adds/removes/opens/selects products without authorizing provider navigation. Do not add duplicate emitters while implementing content tools.

### Source-discovered module catalog

The catalog is filename/body-signature discovery in Admin scripts/services, Vendor backend services and theme scripts, including relevant untracked files. It is an index, not an execution allowlist or exhaustive proof of all transitive behavior. Environment-variable **names** and exported symbols are in SCRIPT_CATALOG.json; secrets are not. Not every module is a separate standalone tool.

| Source module | Flags found (not an execution recipe) | Detail |
|---|---|---|
| [buildAiToolsArBehaviorPreview.ts](<../../../backend/src/scripts/buildAiToolsArBehaviorPreview.ts>) |  | source present; execution/deployment not implied |
| [buildCloudServicesPhase1Preview.ts](<../../../backend/src/scripts/buildCloudServicesPhase1Preview.ts>) |  | source present; execution/deployment not implied |
| [buildCloudServicesPhase1bPreview.ts](<../../../backend/src/scripts/buildCloudServicesPhase1bPreview.ts>) |  | source present; execution/deployment not implied |
| [buildCloudServicesPhase1cPreview.ts](<../../../backend/src/scripts/buildCloudServicesPhase1cPreview.ts>) |  | source present; execution/deployment not implied |
| [buildCloudServicesPhase1dPreview.ts](<../../../backend/src/scripts/buildCloudServicesPhase1dPreview.ts>) |  | source present; execution/deployment not implied |
| [buildCloudServicesPhase1ePreview.ts](<../../../backend/src/scripts/buildCloudServicesPhase1ePreview.ts>) |  | source present; execution/deployment not implied |
| [buildSoftwareBatch28To32Preview.ts](<../../../backend/src/scripts/buildSoftwareBatch28To32Preview.ts>) |  | source present; execution/deployment not implied |
| [buildSoftwareBatch33To37Preview.ts](<../../../backend/src/scripts/buildSoftwareBatch33To37Preview.ts>) |  | source present; execution/deployment not implied |
| [buildSoftwareBatch38To42Preview.ts](<../../../backend/src/scripts/buildSoftwareBatch38To42Preview.ts>) |  | source present; execution/deployment not implied |
| [buildSoftwareBatch43Preview.ts](<../../../backend/src/scripts/buildSoftwareBatch43Preview.ts>) |  | source present; execution/deployment not implied |
| [buildSoftwareBatch44Preview.ts](<../../../backend/src/scripts/buildSoftwareBatch44Preview.ts>) |  | source present; execution/deployment not implied |
| [classifyShopifyProductsToCollections.ts](<../../../backend/src/scripts/classifyShopifyProductsToCollections.ts>) | `--apply`, `--limit`, `--product-ids` | source present; execution/deployment not implied |
| [createShopifyCollectionsFromCsv.ts](<../../../backend/src/scripts/createShopifyCollectionsFromCsv.ts>) |  | source present; execution/deployment not implied |
| [fixZeroPricePlansAndMultilineMetafields.ts](<../../../backend/src/scripts/fixZeroPricePlansAndMultilineMetafields.ts>) | `--apply`, `--report-prefix` | source present; execution/deployment not implied |
| [generateCloudServicesCrmLeadsCsv.ts](<../../../backend/src/scripts/generateCloudServicesCrmLeadsCsv.ts>) | `--limit`, `--product-ids` | source present; execution/deployment not implied |
| [importB2BEcommercePlatformProducts.ts](<../../../backend/src/scripts/importB2BEcommercePlatformProducts.ts>) | `--apply`, `--input-root`, `--root` | source present; execution/deployment not implied |
| [refreshShopifyProductSeoCopy.ts](<../../../backend/src/scripts/refreshShopifyProductSeoCopy.ts>) | `--apply`, `--concurrency`, `--custom-url-only`, `--force`, `--include-non-active`, `--limit`, `--min-words`, `--product-ids`, `--skipped-report`, `--start-index`, `--summary-only` | source present; execution/deployment not implied |
| [renameWebsiteAnalysisPage.ts](<../../../backend/src/scripts/renameWebsiteAnalysisPage.ts>) |  | source present; execution/deployment not implied |
| [repairShopifyCustomUrlMetafields.ts](<../../../backend/src/scripts/repairShopifyCustomUrlMetafields.ts>) | `--apply`, `--concurrency`, `--limit`, `--report` | source present; execution/deployment not implied |
| [reportCategoryCollectionCounts.ts](<../../../backend/src/scripts/reportCategoryCollectionCounts.ts>) |  | source present; execution/deployment not implied |
| [reportShopifyCustomUrlMetafields.ts](<../../../backend/src/scripts/reportShopifyCustomUrlMetafields.ts>) | `--concurrency`, `--limit`, `--timeout-ms` | source present; execution/deployment not implied |
| [syncProductRanking.ts](<../../../backend/src/scripts/syncProductRanking.ts>) |  | source present; execution/deployment not implied |
| [syncShopifyThemeNewerFilesToLocal.ts](<../../../backend/src/scripts/syncShopifyThemeNewerFilesToLocal.ts>) |  | source present; execution/deployment not implied |
| [updateCanvaProduct.ts](<../../../backend/src/scripts/updateCanvaProduct.ts>) |  | source present; execution/deployment not implied |
| [updateCsCartB2BProduct.ts](<../../../backend/src/scripts/updateCsCartB2BProduct.ts>) |  | source present; execution/deployment not implied |
| [updateGreenGeeksHostingProducts.ts](<../../../backend/src/scripts/updateGreenGeeksHostingProducts.ts>) |  | source present; execution/deployment not implied |
| [updateHostGatorProducts.ts](<../../../backend/src/scripts/updateHostGatorProducts.ts>) |  | source present; execution/deployment not implied |
| [updateInMotionHostGatorComparisonPage.ts](<../../../backend/src/scripts/updateInMotionHostGatorComparisonPage.ts>) |  | source present; execution/deployment not implied |
| [updateInMotionHostingProducts.ts](<../../../backend/src/scripts/updateInMotionHostingProducts.ts>) |  | source present; execution/deployment not implied |
| [updateLiquidWebHostingProducts.ts](<../../../backend/src/scripts/updateLiquidWebHostingProducts.ts>) |  | source present; execution/deployment not implied |
| [updateWpxHostingProducts.ts](<../../../backend/src/scripts/updateWpxHostingProducts.ts>) |  | source present; execution/deployment not implied |
| [upsertAiToolsArBehaviorProducts.ts](<../../../backend/src/scripts/upsertAiToolsArBehaviorProducts.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertCloudServicesPhase1eProducts.ts](<../../../backend/src/scripts/upsertCloudServicesPhase1eProducts.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertDomainRegistrationProducts.ts](<../../../backend/src/scripts/upsertDomainRegistrationProducts.ts>) | `--apply` | source present; execution/deployment not implied |
| [upsertLinuxSharedHostingProducts.ts](<../../../backend/src/scripts/upsertLinuxSharedHostingProducts.ts>) | `--apply` | source present; execution/deployment not implied |
| [upsertShopifyContentPages.ts](<../../../backend/src/scripts/upsertShopifyContentPages.ts>) | `--active-slide`, `--advantage`, `--collapsible`, `--color-foreground`, `--compact`, `--expanded`, `--founder`, `--full`, `--fvp-accent`, `--fvp-accent-soft`, `--fvp-accent-strong`, `--fvp-border`, `--fvp-fg-rgb`, `--fvp-muted`, `--fvp-soft`, `--fvp-surface`, `--fvp-text`, `--narrow`, `--popular`, `--premium`, `--primary`, `--secondary`, `--visibility`, `--vp-accent`, `--vp-accent-soft`, `--vp-accent-strong`, `--vp-border`, `--vp-border-strong`, `--vp-fg-rgb`, `--vp-muted`, `--vp-soft-text`, `--vp-surface`, `--vp-surface-strong`, `--vp-text` | source present; execution/deployment not implied |
| [upsertSoftwareBatch10Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch10Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch11Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch11Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch12Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch12Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch13Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch13Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch14Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch14Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch15Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch15Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch16Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch16Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch17Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch17Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch18Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch18Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch19Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch19Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch1Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch1Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch20Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch20Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch21Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch21Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch22Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch22Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch23Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch23Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch24Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch24Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch25Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch25Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch26Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch26Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch27Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch27Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch28Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch28Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch29Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch29Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch2Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch2Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch30Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch30Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch31Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch31Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch32Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch32Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch33Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch33Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch34Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch34Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch35Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch35Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch36Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch36Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch37Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch37Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch38Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch38Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch39Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch39Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch3Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch3Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch40Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch40Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch41Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch41Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch42Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch42Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch43Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch43Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch44Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch44Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch4Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch4Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch5Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch5Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch6Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch6Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch7Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch7Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertSoftwareBatch8Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch8Products.ts>) | `--apply`, `--input`, `--scheduling-aps-software` | source present; execution/deployment not implied |
| [upsertSoftwareBatch9Products.ts](<../../../backend/src/scripts/upsertSoftwareBatch9Products.ts>) | `--apply`, `--input` | source present; execution/deployment not implied |
| [upsertUserPortalPlans.ts](<../../../backend/src/scripts/upsertUserPortalPlans.ts>) |  | source present; execution/deployment not implied |
| [analyticsPostgres.service.ts](<../../../backend/src/services/analyticsPostgres.service.ts>) |  | source present; execution/deployment not implied |
| [crm.service.ts](<../../../backend/src/services/crm.service.ts>) |  | source present; execution/deployment not implied |
| [guestReport.service.ts](<../../../backend/src/services/guestReport.service.ts>) |  | source present; execution/deployment not implied |
| [productEditorial.domain.ts](<../../../backend/src/services/productEditorial.domain.ts>) |  | source present; execution/deployment not implied |
| [productEditorial.publish.ts](<../../../backend/src/services/productEditorial.publish.ts>) |  | source present; execution/deployment not implied |
| [productEditorial.research.ts](<../../../backend/src/services/productEditorial.research.ts>) |  | source present; execution/deployment not implied |
| [productEditorial.service.ts](<../../../backend/src/services/productEditorial.service.ts>) |  | source present; execution/deployment not implied |
| [productEditorial.shopify.ts](<../../../backend/src/services/productEditorial.shopify.ts>) |  | source present; execution/deployment not implied |
| [productEditorial.store.ts](<../../../backend/src/services/productEditorial.store.ts>) |  | source present; execution/deployment not implied |
| [productEditorial.worker.ts](<../../../backend/src/services/productEditorial.worker.ts>) |  | source present; execution/deployment not implied |
| [productEditorialWorker.service.ts](<../../../backend/src/services/productEditorialWorker.service.ts>) |  | source present; execution/deployment not implied |
| [productProsConsAi.service.ts](<../../../backend/src/services/productProsConsAi.service.ts>) |  | source present; execution/deployment not implied |
| [productProsConsPublish.service.ts](<../../../backend/src/services/productProsConsPublish.service.ts>) |  | source present; execution/deployment not implied |
| [productRankingScheduler.service.ts](<../../../backend/src/services/productRankingScheduler.service.ts>) |  | source present; execution/deployment not implied |
| [productRankingSync.service.ts](<../../../backend/src/services/productRankingSync.service.ts>) |  | source present; execution/deployment not implied |
| [shopifyBlog.service.ts](<../../../backend/src/services/shopifyBlog.service.ts>) |  | source present; execution/deployment not implied |
| [shopifyClient.ts](<../../../backend/src/services/shopifyClient.ts>) |  | source present; execution/deployment not implied |
| [shopifyHttp.ts](<../../../backend/src/services/shopifyHttp.ts>) |  | source present; execution/deployment not implied |
| [shopifyMetafields.ts](<../../../backend/src/services/shopifyMetafields.ts>) |  | source present; execution/deployment not implied |
| [shopifyProductImport.ts](<../../../backend/src/services/shopifyProductImport.ts>) |  | source present; execution/deployment not implied |
| [shopifyProductMapper - Copy.ts](<../../../backend/src/services/shopifyProductMapper - Copy.ts>) |  | source present; execution/deployment not implied |
| [shopifyProductMapper.ts](<../../../backend/src/services/shopifyProductMapper.ts>) |  | source present; execution/deployment not implied |
| [shopifyProductSync.ts](<../../../backend/src/services/shopifyProductSync.ts>) |  | source present; execution/deployment not implied |
| [userOneTimeReportPlans.service.ts](<../../../backend/src/services/userOneTimeReportPlans.service.ts>) |  | source present; execution/deployment not implied |
| [userPortalUserAccess.service.ts](<../../../backend/src/services/userPortalUserAccess.service.ts>) |  | source present; execution/deployment not implied |
| [visitorAnalytics.service.ts](<../../../backend/src/services/visitorAnalytics.service.ts>) |  | source present; execution/deployment not implied |
| [clarity-change-audit.cjs](<../../../../shopify_theme/scripts/clarity-change-audit.cjs>) | `--no-index` | source present; execution/deployment not implied |
| [clarity-preview-audit.cjs](<../../../../shopify_theme/scripts/clarity-preview-audit.cjs>) |  | source present; execution/deployment not implied |
| [clarity-preview-final-integrity.cjs](<../../../../shopify_theme/scripts/clarity-preview-final-integrity.cjs>) |  | source present; execution/deployment not implied |
| [clarity-preview-probe.cjs](<../../../../shopify_theme/scripts/clarity-preview-probe.cjs>) |  | source present; execution/deployment not implied |
| [clarity-preview-production-verify.cjs](<../../../../shopify_theme/scripts/clarity-preview-production-verify.cjs>) |  | source present; execution/deployment not implied |
| [clarity-preview-theme-check.cjs](<../../../../shopify_theme/scripts/clarity-preview-theme-check.cjs>) |  | source present; execution/deployment not implied |
| [clarity-report-artifacts.cjs](<../../../../shopify_theme/scripts/clarity-report-artifacts.cjs>) |  | source present; execution/deployment not implied |
| [clarity-theme-check-report.cjs](<../../../../shopify_theme/scripts/clarity-theme-check-report.cjs>) |  | source present; execution/deployment not implied |
| [verify-clarity-preview.cjs](<../../../../shopify_theme/scripts/verify-clarity-preview.cjs>) |  | source present; execution/deployment not implied |
| [verify-clarity.cjs](<../../../../shopify_theme/scripts/verify-clarity.cjs>) | `--check` | source present; execution/deployment not implied |
| [verify-compare-popup.cjs](<../../../../shopify_theme/scripts/verify-compare-popup.cjs>) | `--font-body-family` | source present; execution/deployment not implied |
| [write-clarity-preview-report.cjs](<../../../../shopify_theme/scripts/write-clarity-preview-report.cjs>) |  | source present; execution/deployment not implied |
| [analyticsPostgres.service.js](<../../../../vendor_portal/backend/services/analyticsPostgres.service.js>) |  | source present; execution/deployment not implied |
| [shopifyProductSync.service.js](<../../../../vendor_portal/backend/services/shopifyProductSync.service.js>) |  | source present; execution/deployment not implied |
| [shopifyUpload.service.js](<../../../../vendor_portal/backend/services/shopifyUpload.service.js>) |  | source present; execution/deployment not implied |
| [shopifyVendorPage.service.js](<../../../../vendor_portal/backend/services/shopifyVendorPage.service.js>) |  | source present; execution/deployment not implied |
| [visitorAnalytics.service.js](<../../../../vendor_portal/backend/services/visitorAnalytics.service.js>) |  | source present; execution/deployment not implied |

## Dedicated references

[Upstream generator](<UPSTREAM-SEO-GENERATOR.md>) | [Measurement distinctions](<../05-EXTERNAL-INTEGRATIONS/GOOGLE-ANALYTICS.md>) | [Vendor commercial mappings](<../09-IMPLEMENTATION-HISTORY/COMMERCIAL-DATA-CONTRACT.md>)

## Additional current integration locators

Existing comparison and SEO landing-page source is already present. Do not rebuild these components or assume every template is assigned to a live page. These are source paths; current route/template assignment and actual runtime remain separate evidence.

- [shopify_theme/assets/itmart-compare.js](<../../../../shopify_theme/assets/itmart-compare.js>)
- [shopify_theme/sections/product-comparison-page.liquid](<../../../../shopify_theme/sections/product-comparison-page.liquid>)
- [shopify_theme/sections/product-comparison-page-v2.liquid](<../../../../shopify_theme/sections/product-comparison-page-v2.liquid>)
- [shopify_theme/sections/comparison-landing.liquid](<../../../../shopify_theme/sections/comparison-landing.liquid>)
- [shopify_theme/sections/comparison-category-landing.liquid](<../../../../shopify_theme/sections/comparison-category-landing.liquid>)
- [shopify_theme/templates/page.compare.json](<../../../../shopify_theme/templates/page.compare.json>)
- [shopify_theme/templates/page.compare-v2.json](<../../../../shopify_theme/templates/page.compare-v2.json>)
- [shopify_theme/templates/page.comparison-landing.json](<../../../../shopify_theme/templates/page.comparison-landing.json>)
- [shopify_theme/sections/seo-integration.liquid](<../../../../shopify_theme/sections/seo-integration.liquid>)
- [shopify_theme/templates/page.seo-integration.json](<../../../../shopify_theme/templates/page.seo-integration.json>)
- [shopify_theme/scripts/verify-compare-popup.cjs](<../../../../shopify_theme/scripts/verify-compare-popup.cjs>)
- [itmart24_admin/backend/src/app.ts](<../../../backend/src/app.ts>)
- [itmart24_admin/backend/src/services/productProsConsAi.service.ts](<../../../backend/src/services/productProsConsAi.service.ts>)

The comparison harness is an existing browser runner, not authorization to bypass independent execution/security gates. Retained screenshots/fixture results are historical and do not establish current hosted/mobile behavior.

Current AI editorial source reads OPENAI_API_KEY and PROS_CONS_TEXT_MODEL (default model in source is gpt-4o-mini), and has a configured runtime/provider branch using PROS_CONS_GROQ_MODEL or GROQ_BLOG_TEXT_MODEL. These are implementation/configuration names, not a recommendation to choose a model or proof of funded/authorized provider access. Never print key values. Generation can consume provider credits; the documentation task made no generation calls. PROS_CONS_AUTO_PREPARE_ENABLED controls automatic preparation branch; source presence does not establish the deployed flag value.


## Phase 4B independent verification — 2026-12-07

Documentation update 1.1.1. Evidence: independent source/component/security verification and retained command logs, 7 December 2026. Latest decision supersedes earlier unverified implementation claims while preserving their history.

**CONDITIONAL PASS after focused local corrections; production publication BLOCKED.** Original backend 59/59 reproduced; original frontend build failed seven unused declarations. Strict nested proposal validation, correct identity/fingerprint/diff semantics, read-only authentication without session cleanup or lazy DDL, 422/redacted parser errors, safe escaped HTML, stale-preview/export invalidation and modal dirty/product isolation were corrected. Actual modal testing also corrected a URL-validation render loop and defers the existing ProsConsTab initialization until first visit, preserving it across later tab switches.

Expanded isolated backend regression 79/79; final targeted component integration 6/6 including existing ProsCons regression. Backend no-emit and isolated compiler output pass; standard dist build hit filesystem EPERM. Final frontend tsc -b/Vite production build passes with existing third-party warnings. No browser rendering/focus-containment/mobile/dark-light runtime claim: existing isolation gate remains held.

Eight original-identifier proposals now have reviewed concise metadata and substantive body candidates. All are owner **draft-review** ready with conditions; none is final-approval/publication ready. Product/edition/region and storage-generation questions remain. AI-code current membership, full current-member matrix and four validated member links remain blocked. Bodies are not selected/approved replacements. Metrics/history, all 39 backlog records and controls remain preserved.

One bounded read-only query through the existing Shopify client returned GraphQL undefinedField (HTTP 200), no resource values; not repeated. All current pilot fields remain null. Native owner capture instructions, exact candidate strings, field ownership/sync/rollback/readback gates and measurement refresh are in the [Phase 4C handoff](../../../../itmart24_seo_audit/phase-4b-verification/PHASE_4C_HANDOFF.md). [Independent report](../../../../itmart24_seo_audit/phase-4b-verification/INDEPENDENT_VERIFICATION_REPORT.md). No production/database/product/theme/deployment, generator execution, crawl, indexing/sitemap, paid/SerpApi or external-AI generation action occurred. Do not repeat startup/infrastructure review or treat provider flags as production authorization.
