# ITMart24 project and business overview

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local evidence inspection 2026-12-07; provider observations retain their own dates.

Evidence: Current local source/configuration metadata and retained evidence, inspected without provider calls. Related phases: Phase 1 through Phase 3D.2 as identified below. Limitations: source/configuration presence is not a fresh connection or hosted-rendering test. This documentation grants no execution permission.

## Level 1 - What we are trying to improve

ITMart24 is a hybrid technology discovery, comparison, vendor marketplace and referral platform at https://itmart24.com/. Think of a helpful shop window that explains choices and points to providers. Currently **zero products are sold directly by ITMart24**. Vendors supply their own prices. Shopify stores catalog and storefront information; a positive price or available Shopify variant does not make ITMart24 the seller or prove provider stock.

Goals: qualified unpaid search traffic, better discovery, useful comparisons, genuine provider referrals, user/vendor registrations, subscriptions and verified commercial outcomes. Clicks and sessions are useful steps, but they are not automatically sales. Sustainable organic growth is the objective; paid advertisements and purchased links are not the default strategy.

## Level 2 - Where things live

Workspace root: `D:\IT MART24\System_Programs`.

| Project | Responsibility | Important distinction |
|---|---|---|
| shopify_theme | Liquid storefront, client scripts, metadata, robots, schema, comparison, Clarity bootstrap | Local working tree is not necessarily the published theme |
| itmart24_admin | Administration, product/editorial workflows, Shopify integrations, SEO scripts | Backend source presence does not prove deployed execution |
| vendor_portal | Vendor product inputs, plans, policy and verification workflows | Vendor identity is not automatically legal seller identity |
| technical_seo_mcp | Bounded crawl planning, stored technical evidence, reporting | Accepted pilot is not blanket authorization for a new crawl |
| google_performance | PSI/Lighthouse, CrUX, cache and baselines | Lab and field data are different |
| playwright_mcp | Isolated browser MCP and retained security evidence | Runtime isolation acceptance remains incomplete |
| bing_webmaster_mcp | Read-only Bing provider integration | Bing observations are not Google Web Search |
| microsoft_clarity_mcp | Installed reporting connector assessed but held | Not registered or available as ITMart24 reporting access |
| itmart24_seo_audit | Phase 1 through 3D.2 evidence, backlog, regression and receipts | Preserve originals; do not overwrite history |

Read the newest retained deployment receipt for production identity. The last established live theme is `ITMart24 Production 2026-12-06`, ID `167385727215`, confirmed December 7, 2026 at 02:08:29 IST. This is a dated observation, not a live lookup made for this document. The commercial-schema candidate `167389397231` remains unpublished. Older preserved themes: `161093746927` and `167385268463`.

## Level 3 - Information and publication flows

```mermaid
flowchart TD
 Vendor[Vendor Portal product and plan input] --> DB[Existing backend and Firestore records]
 DB --> Sync[Existing Shopify synchronization services]
 Sync --> Catalog[Shopify product fields and metafields]
 Admin[Admin editorial research and approval] --> Publish[Guarded editorial publisher]
 Publish --> Catalog
 Catalog --> Liquid[Shopify Liquid and app rendering]
 Liquid --> Visitor[Storefront visitor]
 Visitor --> Provider[Existing external or affiliate destination]
 Search[Search Console and Bing] --> Reports[Retained search evidence]
 GA[GA4 and internal analytics] --> Reports
```

The diagram is architectural source evidence, not proof every individual product traversed every step. Firestore-backed editorial store, Firebase authentication integration and Shopify GraphQL publishing exist in source. A complete deployment/environment lineage for every backend is not established by theme receipts.

Product plans are flattened into storefront text; this loses a complete authoritative vendor-currency contract. The commercial schema conservatively omits numeric Offers while currency is not established. Return-policy data exists in Vendor Portal but uniform customer-visible applicability is not established. Organization/publisher identity remains valid; seller, shipping, stock, returns, refunds, warranties and guarantees require independent applicable evidence.

Future direct sales need BOTH an explicit owner-approved designation and a genuine ITMart24 purchasing mechanism. All three current direct-sale schema activation gates remain false. Do not invent tags, assign tags or enable checkout for existing external listings. Do not run synchronization or the SEO refresh job while inspecting this documentation.

Source ownership: OpenCode leads major development; Codex uses existing data tools, independently verifies, makes focused fixes and deploys only when authorized; ChatGPT supports strategy and requirements. Work sequentially. Two agents must not modify the same files simultaneously.
