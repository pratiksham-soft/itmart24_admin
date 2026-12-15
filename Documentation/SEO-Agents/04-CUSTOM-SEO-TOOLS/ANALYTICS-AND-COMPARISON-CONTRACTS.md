# Internal analytics, comparison and editorial integration contracts

Documentation version:1.0.0 | Updated:2026-12-07 | Last verified: read-only local source inspection2026-12-07.

Evidence: actual source and linked historical contracts/receipts. No production request or application execution. Historical line references may shift; source anchors below are a dated locator, not hosted-rendering proof.

## Level 1 - Three different counters

Google counts search appearances, GA4 counts website/app activity, and ITMart24's internal product analytics counts vendor-dashboard actions. A product card impression is not a Google impression. An internal engaged session is not automatically a GA4 engaged session. Do not add the counters together or use a click as revenue.

## Level 2 - Current reusable implementation

Theme assets/itmart-compare.js contains comparison selection UI and product analytics. The existing source uses product/vendor IDs, signed token acquisition/caching and a batch endpoint. It skips items lacking product/vendor IDs. Comparison behavior is already implemented; preserve mobile, modal/focus, remove/select/open, dark/light and existing event contracts before extending it.

Historical/current source anchors: batch window1200ms at1335; keepalive and401 refresh/replay around1472-1491; impression threshold0.4 around1530-1576; product VIEW and Get Now CLICK around1579-1630; visible-page TIME_SPENT ticks around1633-1674. The same source remains present; exact runtime delivery and consent require independent validation. No emitter was executed for documentation.

Vendor backend routes/analytics.routes.js -> controllers/analytics.controller.js -> services/analyticsPostgres.service.js implements token/batch and PostgreSQL aggregates. Visitor/session routes and services exist separately in Vendor and Admin. Admin analyticsPostgres.service.ts is another consumer/source, not a new GA4 connector. Read the exact handlers before invoking them: endpoints may write analytics even on a diagnostic interaction.

## Level 3 - Event semantics, retries and known baseline limitations

Cards are unobserved for their impression before token acquisition; a failed token can lose an impression without a later retry. Batch401 refresh/replay is bounded once, but partial successful processing can replay accepted entries. VIEW/CLICK with session ID are counted at most once per product/date/session in the reviewed internal aggregate; IMPRESSION counts deliveries. TIME_SPENT adds duration per arrival without a unique event identifier. Visible10-second ticks drop partial intervals on hide and do not establish active human attention.

The internal engaged-session count increments on first CLICK, unlike GA4's rules. LocalStorage session IDs are not GA4's session boundaries. Summed daily/product unique visitors are not deduplicated period-wide people. UTC buckets, consent, tokens, retry/partial-success, page refresh and multiple tabs need explicit semantics. Optional raw-event logging includes IP/geography; actual enablement was not read from private environment values. Never put these fields/tokens/identifiers into GA4. Existing consent gating was not found in this product path by Phase 2; do not assume the Clarity consent gate governs it.

Visitor/session tracking and user-portal-session.js involve Firebase/auth/session persistence and backend links. Configuration does not establish successful authenticated session handling. Do not run registrations, follow provider destinations or create synthetic production business events as a smoke test. Server-confirmed registration persistence/payment/activation is required before claiming business success.

### Existing editorial and ranking integration anchors

Admin app.ts imports productProsCons.routes and mounts `/api/products` at line36; that routes file re-exports productEditorial.routes. Therefore the existing editorial route family is `/api/products/:id/pros-cons...`, under admin authentication and role checks. GET base can persist an initial baseline snapshot; PATCH draft and POST generate/proposal/publish have the respective state changes. server.ts calls startEditorialWorker at line32, but workerAvailable still requires its actual environment gates. This is source integration, not deployed-worker execution proof.

productProsConsPublish.service.ts re-exports productEditorial.shopify; productEditorialWorker.service.ts re-exports productEditorial.worker. These aliases are not independent systems to replace. Product ranking sync/service exists and can write Shopify ranking metafields. Scheduler source defines startup plus3-hour intervals, overlap guard and DISABLE_PRODUCT_RANK_SYNC; **the current server import/start call is commented out**. Thus scheduler implementation exists but automatic activation is not established. Do not start it to inspect behavior.

### Original proposed17-event contract

The following is the Phase 2 **proposal**, not a claim all events are emitted or available in GA4. Full typed parameters, consent, privacy, destinations, dedup and verification remain in the workbook and machine reference. Reuse valid existing emitters; do not add duplicate view/search/outbound events.

| Event | Origin | Trigger | Deduplication | Reporting state |
|---|---|---|---|---|
| view_item_list | browser | After a result/list batch is rendered and a product card first meets the existing40% visibility threshold; do not count merely fetched hidden cards. | One event_id per visible batch; each item once per document/list; map existing IMPRESSION, no second observer | GA4 event observed751; internal IMPRESSION exists; reconcile owners first |
| select_item | browser | User activates a product result/card link before local product navigation, by pointer or keyboard. | One action UUID shared with navigation; ignore synthetic/replayed selection | Proposed; not deployed |
| view_item | browser | Product page content and product/vendor analytics config successfully initialized once per page view. | Existing VIEW can remain daily-deduped aggregate; event ledger keyed page_view_id+item_id, no duplicate page emitter | GA4 observed6948 and internal VIEW; reuse verified implementation |
| view_search_results | browser | Search completes and results, including zero results, are displayed; not on every keypress. | One canonical search owner per search_id+completed request; retire duplicate search event only after validation | GA4 view_search_results168 and search144 observed; semantics unresolved |
| search_zero_results | browser | Same completed search has result_count==0 and empty state is visible; companion diagnostic, not second search count. | search_id+zero, once; report zero searches / canonical completed searches | Proposed; not deployed |
| compare_add | browser | A new public product ID is committed to comparison selection; duplicates/no-op excluded. | One UUID per committed state/action; observer/re-render never emits another; no sale semantics | Proposed; not deployed |
| compare_remove | browser | Existing item is removed and selection state changes. | One UUID per committed state/action; observer/re-render never emits another; no sale semantics | Proposed; not deployed |
| compare_open | browser | Comparison modal becomes visible with its current selection. | One UUID per committed state/action; observer/re-render never emits another; no sale semantics | Proposed; not deployed |
| compare_select | browser | Buyer selects a product/pair or activates its local View product action; report action subtype. | One UUID per committed state/action; observer/re-render never emits another; no sale semantics | Proposed; not deployed |
| affiliate_outbound | browser | User activates a verified affiliate/official vendor Get Now link; capture intention before external navigation. No redirect navigation needed in tests. | Single action UUID feeds GA4 and existing internal CLICK adapter; no separate get_now duplicate; repeated genuine clicks new action; internal daily aggregate remains separately defined | Internal CLICK exists; GA4 generic click25 is not validated contract |
| vendor_registration_started | browser | Public registration form first meaningfully interacted with, once per consented attempt; opening vendor landing page alone is not start. | One attempt UUID per form attempt, no keystroke events | Proposed; not deployed |
| vendor_registration_completed | backend | Backend confirms required vendor account AND required profile persisted; emit at final durable business boundary, not success-page render. | Unique workflow completion ledger/outbox key; retry returns same completion; client flag never emits another success | Proposed; not deployed |
| subscription_checkout_started | backend | Backend successfully creates/reuses a pending subscription checkout intent after selecting a valid plan; not just pricing toggle or popup open. | IntentID+created version in internal ledger; client retry reusesintent | Proposed; not deployed |
| subscription_payment_verified | backend | Gateway status/signature and amount/currency/order binding verified, then paid payment record committed successfully. | Unique verified payment/capture key in durable outbox; webhook+browser callbacks share key; no duplicate initial/renewal export | Proposed; not deployed |
| subscription_activated | backend | Subscription state transition is durably committed to active and entitlement is usable; paid/free/covered explicitly distinguished. | subscriptionId+activation_version unique; replay success/read never adds newactivation | Proposed; not deployed |
| revenue_recognized | backend | Finance-approved ledger posts recognized revenue after applicable refund/tax/recognition rules; not gateway callback. | Immutable ledger recognition key/version; adjustments separate signedentries | Conditional; requires owner/finance evidence |
| affiliate_sale_confirmed | backend | Trusted affiliate partner report/callback confirms attributed sale/commission and status; not browser click or merchant redirect. | Partner+sale+status version; approved/pending/reversal keptdistinct | Conditional; no confirmed sales data supplied |

[Detailed historical architecture and baseline defects](<../../../../itmart24_seo_audit/phase-2/06_COMMERCIAL_ANALYTICS_ARCHITECTURE.md>) | [Original proposed event contract](<../../../../itmart24_seo_audit/phase-2/07_PROPOSED_ANALYTICS_EVENT_CONTRACT.xlsx>) | [Exact extracted fields](<../_maintenance/BACKLOG_AND_EVENT_REFERENCES.json>)
