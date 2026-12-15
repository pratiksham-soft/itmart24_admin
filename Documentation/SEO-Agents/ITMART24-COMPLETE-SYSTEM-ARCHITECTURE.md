# ITMart24 complete system architecture

## Section 1 — Document metadata and authority

| Item | Value |
|---|---|
| Version | **2.0.0** |
| Revision and source inspection date | **2026-12-09, Asia/Calcutta** |
| Initial creation date | **Unknown**; no reliable creation receipt established. January 1, 2026 is not retained as a fact. |
| Scope | Four application repositories; focused architectural contracts and existing accepted evidence. |
| Authority | Owner business rules govern intended behavior; current source establishes implementation; dated acceptance establishes what was previously accepted. |
| Production verification | No fresh production runtime verification performed. No endpoints, databases, migrations, servers, workers or provider APIs executed. |
| Change boundary | Only this Markdown document may be modified by this assignment. |
| Version rationale | Major revision because storage models, authentication, APIs and release claims in 1.1.0 required replacement, not merely copyediting. |

This reference supersedes the provisional architecture claims in versions 1.0.0 and 1.1.0. It does not supersede immutable editorial packets, historical backlog records or acceptance decisions. Source discrepancies are recorded without changing application code or silently revoking historical acceptance.

Evidence classifications used throughout:

| Label | Meaning |
|---|---|
| **Source-verified** | Established by the named local implementation; does not prove deployed behavior. |
| **Existing accepted verification evidence** | A retained, dated local acceptance or test result; not re-executed here. |
| **Owner-confirmed** | Explicit business or infrastructure fact supplied by the owner. |
| **Historical production evidence** | A dated production observation or deployment receipt; not current runtime proof. |
| **Production runtime verified** | Requires an actual dated runtime observation. None newly established here. |
| **Inferred, not confirmed** | Plausible architectural interpretation explicitly distinguished from fact. |
| **Unknown** | Insufficient evidence; absence of evidence is not evidence of absence. |

All source paths are relative to `D:\IT MART24\System_Programs`. Symbols and route registrations are the primary anchors; line references are inspection-time navigation aids. Runtime database names, credentials, service-account contents and private connection strings are intentionally omitted.

### Table of contents

- [Section 1 — Document metadata and authority](#section-1--document-metadata-and-authority)
- [Section 2 — Executive overview](#section-2--executive-overview)
- [Section 3 — Complete system context architecture](#section-3--complete-system-context-architecture)
- [Section 4 — Technology stack inventory](#section-4--technology-stack-inventory)
- [Section 5 — Shopify Theme architecture](#section-5--shopify-theme-architecture)
- [Section 6 — Vendor Portal architecture](#section-6--vendor-portal-architecture)
- [Section 7 — ITMart24 Admin architecture](#section-7--itmart24-admin-architecture)
- [Section 8 — User Portal architecture](#section-8--user-portal-architecture)
- [Section 9 — Cross-project integrations](#section-9--cross-project-integrations)
- [Section 10 — Data ownership and model](#section-10--data-ownership-and-model)
- [Section 11 — Authentication and authorization](#section-11--authentication-and-authorization)
- [Section 12 — API catalog](#section-12--api-catalog)
- [Section 13 — Product lifecycle](#section-13--product-lifecycle)
- [Section 14 — Business workflows](#section-14--business-workflows)
- [Section 15 — External services](#section-15--external-services)
- [Section 16 — Email and notification architecture](#section-16--email-and-notification-architecture)
- [Section 17 — Analytics and tracking](#section-17--analytics-and-tracking)
- [Section 18 — Background workers and scheduled jobs](#section-18--background-workers-and-scheduled-jobs)
- [Section 19 — Deployment pipeline](#section-19--deployment-pipeline)
- [Section 20 — Configuration management](#section-20--configuration-management)
- [Section 21 — Dependency-impact matrix](#section-21--dependency-impact-matrix)
- [Section 22 — Reuse inventory](#section-22--reuse-inventory)
- [Section 23 — Security model](#section-23--security-model)
- [Section 24 — Limitations and risk assessment](#section-24--limitations-and-risk-assessment)
- [Section 25 — Strategic alignment](#section-25--strategic-alignment)
- [Section 26 — Invariants](#section-26--invariants)
- [Section 27 — Navigation guide](#section-27--navigation-guide)
- [Section 28 — Project state](#section-28--project-state)
- [Section 29 — AI agent guidance](#section-29--ai-agent-guidance)
- [Section 30 — Evidence](#section-30--evidence)
- [Section 31 — Maintenance protocol](#section-31--maintenance-protocol)
- [Section 32 — Glossary of terms](#section-32--glossary-of-terms)
- [Section 33 — Change log](#section-33--change-log)
- [Section 34 — Feedback and contributions](#section-34--feedback-and-contributions)
- [Section 35 — Document changelog and version history](#section-35--document-changelog-and-version-history)

## Section 2 — Executive overview

**Owner-confirmed:** ITMart24 directly sells **zero products**. It is a technology discovery, comparison, research, referral and vendor participation platform. Shopify supplies storefront and catalog functionality. Catalog price is not proof of seller, currency, stock, warranty, shipping or a commercial relationship. Referral and affiliate clicks are not verified sales.

| Area | Established architecture and business meaning | Evidence |
|---|---|---|
| Discovery and comparison | Shopify Liquid catalog, comparison assets and external provider links | Source-verified: `shopify_theme/layout/theme.liquid`, `assets/itmart-compare.js`, `snippets/main-product-tabs.liquid` |
| Vendor participation | Firebase-authenticated vendor UI, Firestore product submissions/claiming, listing subscriptions and payment capabilities | Source-verified: Vendor files in sections 6, 10–14 |
| Independent research | Admin evidence/proposal/review system; separate Pros & Cons metafield publisher and durable body module | Source-verified: Admin `backend/src/services/productEditorial.*` |
| Consumer participation | SQL-backed accounts, product reviews, reports, rewards, tools and plan checkout | Source-verified with vendor-review/moderation limitations in section 8 |
| Actual revenue | No verified revenue total, paid subscriber count or transaction reconciliation established by this repair | Unknown; a configured gateway or a historical analytics “purchase” is insufficient |
| Planned growth | Organic acquisition, genuine reviews, approved editorial improvements, vendor claiming and verified recurring revenue | Owner-confirmed strategic direction; targets are not achieved results |

Vendor subscriptions and consumer service checkout are distinct from product sales. Standard Shopify cart/payment templates are platform capabilities, not evidence that ITMart24 sells catalog products or processes their purchases. No “active sales period” is established.

## Section 3 — Complete system context architecture

**Source-verified** application boundaries; **Owner-confirmed** Admin/Vendor infrastructure and business purpose.

~~~mermaid
flowchart LR
  Visitor["Visitors and consumers"] --> Theme["Shopify storefront and catalog"]
  Visitor --> User["User Portal"]
  Vendor["Vendors"] --> VP["Vendor Portal"]
  Staff["Owner and staff"] --> Admin["Admin"]
  Theme --> Provider["External provider and referral destinations"]
  Theme -->|"Session and product review HTTP calls"| User
  VP --> Firestore["Firestore product and vendor records"]
  Admin --> Firestore
  Admin -->|"Catalog sync and scoped editorial writes"| Shopify["Shopify Admin API"]
  VP -->|"Catalog sync"| Shopify
  Shopify --> Theme
  User --> SQLU["Configured User PostgreSQL target"]
  Admin -->|"User management and plans through SQL"| SQLU
  User -->|"Authenticated catalog request"| VP
  User -->|"Frontend public plan request"| Admin
~~~

The diagram shows source-supported edges, not a promise that all configured destinations are live. Direct Admin-to-Vendor REST delegation is not established for ordinary product approval: the established coupling is shared Firestore plus each application's Shopify writer. Consumer authentication is not automatically Shopify customer authentication.

### Physical infrastructure

~~~mermaid
flowchart TB
  GitHub["GitHub workflows"] -->|"Tailscale and SSH"| VPS["One production VPS: owner-confirmed"]
  VPS --> Admin["Admin application"]
  VPS --> Vendor["Vendor Portal application"]
  VPS --> PG["PostgreSQL server"]
  Admin --> PG
  Vendor --> PG
  Admin --> Firebase["Firebase project vendor-portal-91ecc"]
  Vendor --> Firebase
  Shopify["Shopify hosted storefront"] --> Public["Public visitors"]
  User["User Portal hosting: not established here"] --> UserDB["Configured PostgreSQL target"]
~~~

**Owner-confirmed:** Admin and Vendor use the same production VPS, its PostgreSQL server, and Firebase project `vendor-portal-91ecc`. This does not confirm the same logical PostgreSQL database, schema, tables or database account. User hosting, reverse proxy configuration, process manager and live port mapping remain **Unknown**.

## Section 4 — Technology stack inventory

**Source-verified:** application-level manifests and inspected imports; versions below are declared ranges, not verified production installations. Lockfiles are the install-resolution authority; no dependencies were installed or audited.

| Application | Frontend | Backend and persistence | Evidence |
|---|---|---|---|
| Shopify Theme | Liquid, CSS and browser JavaScript; Shopify theme section/snippet architecture | Shopify platform; no local application backend established | `shopify_theme/layout/theme.liquid`, `sections/`, `snippets/`, `assets/` |
| Admin | React `^18.2.0`, TypeScript, Vite `^5.4.0`, React Router, Axios, Firebase client; Tailwind build packages | Express `^5.2.1`, TypeScript `^5.9.3`, `pg`, Firebase Admin, bcrypt, DOMPurify, Nodemailer/IMAP, web-push | `itmart24_admin/frontend/package.json`; `backend/package.json` |
| Vendor | React `^19.1.1`, Firebase client, Axios, React Router, Recharts; Vite alias `npm:rolldown-vite@7.1.14` | JavaScript ES modules, Express `^4.18.2`, Firebase Admin, `pg`, node-cron, JWT, PayPal SDK, Nodemailer, PDFKit; Redis dependency declared, operational use not inferred | `vendor_portal/frontend/package.json`; `backend/package.json` |
| User | React `^18.2.0`, TypeScript, Vite `^5.4.0`, React Router DOM, Axios; Context providers | Express `^5.2.1`, TypeScript `^5.9.3`, `pg`, bcrypt, Zod `^4.1.12`, cookie-parser, Helmet, Nodemailer, PDFKit | `user_portal/frontend/package.json`; `backend/package.json`; `frontend/src/main.tsx` |

User's inspected application path uses PostgreSQL-backed opaque sessions, not Firebase Authentication. Its JWT dependency does not establish that login tokens are JWTs. No Redux/Zustand/Prisma/Sequelize requirement or universal validation library is asserted. Exact production Node/PostgreSQL versions are **Unknown**. Existing Admin backend tests use Node's test runner through ts-node; retained frontend checks include TypeScript/Vite and focused component evidence. Nothing was rerun for this repair.

## Section 5 — Shopify Theme architecture

**Source-verified:** `layout/theme.liquid` composes Shopify sections/snippets and loads browser assets. `snippets/main-product-tabs.liquid:1–90` uses Shopify description for overview; `custom.product_features`/legacy `custom.key_features` for features; `custom.plans_pricing` for plans; `custom.pros_cons` for independent assessment, with legacy collapsible-tab fallback. External links include `custom.official_url`, `demo_url`, `documentation_url` and `vendor_profile_url`.

| Contract | Implementation / limit |
|---|---|
| Catalog identity | Shopify product numeric ID/GID/handle are separate from Firestore document ID; do not reconstruct one from the other without actual linkage. |
| Comparisons | `assets/itmart-compare.js`, `assets/itmart24-compare-popup.js` and comparison sections already exist. Reuse them before inventing a comparison platform. |
| Consumer session | `assets/user-portal-session.js` calls User `/auth/me` using configured API base and credentials; public display cookie is a UI hint, not authorization. |
| Product reviews | `snippets/itmart24-product-reviews.liquid` and `assets/itmart24-product-card-reviews*.js` consume User public review data. |
| Vendor reviews | `snippets/vendor-reviews.liquid` and `assets/vendor-reviews.js` expect a configured service or `/apps/vendor-reviews`; that destination handler is not established in these four repositories. |
| Vendor reports | `assets/vendor-profile-report.js` has submission/failure/fallback handling; a deployed moderation destination is not proven by the UI. |
| Commercial structured data | Existing Phase 3D.1/3D.2 safeguards omit unsupported seller/offer/stock/policy assertions. Preserve the direct-sale, verified-currency and customer-policy-access gates. |
| Analytics secret setting | See section 20; store the configuration name and purpose only. |

**Existing accepted verification evidence:** slideshow safety, narrowed feed-robots rule, pagination corrections, metadata correction with retained semantic exceptions, commercial JSON-LD safeguards and local upstream generator preservation are retained through permanent handoff and phase receipts. **Historical production evidence:** December 6–7 theme upload/readback established intended bytes, not fresh product rendering; Cloudflare product 403 and prior 429 limited hosted validation. Empty collections remain intentionally excluded/noindexed where required. This repair does not repeat those audits.

## Section 6 — Vendor Portal architecture

**Source-verified:** entry `vendor_portal/backend/server.js`; environment boot `backend/scripts/startServer.js` and `config/appEnvironment.mjs`; frontend app uses Firebase Authentication and Firestore client data access.

| Domain | Implementation |
|---|---|
| Registration/login | `backend/routes/auth.routes.js`, `controllers/auth.controller.js`; frontend `pages/Login.jsx`, `AuthAction.jsx`; email/password plus custom-token exchange for registration/magic/OTP paths. |
| Product submissions | `frontend/firebase/productService.js:48–145`, `pages/AddProductModal.jsx`, `EditProductModal.jsx`: Firestore `products`, vendor source fields, pending lifecycle, verification and media fields. |
| Claiming | `backend/controllers/claimProductController.js`: modifies the existing product document, sets claimant and pending lifecycle; Admin decision is a separate step. Contract discrepancy is recorded in section 13. |
| Shopify synchronization | `backend/services/shopifyProductSync.service.js::syncProductDraftToShopify`; reads Firestore, normalizes vendor inputs, updates existing Shopify target or creates a legitimate new listing when linkage is absent. This is a service function, not a route. |
| Billing | `controllers/subscription.controller.js`, `payment.controller.js`, `services/razorpayRecurring.service.js`: Firestore subscriptions/invoices, payment verification and recurring capabilities. Actual receipts/revenue are unverified. |
| Analytics | `controllers/analytics.controller.js`, `services/postgres.service.js`: analytics JWT intake and SQL summaries/events; not verified transactions. |
| Independent editorial content | Vendor forms and mapped sync fields do not expose independent Pros & Cons. Body protection is a separate Firestore module contract. |

Frontend product submission is direct Firestore integration; it is not evidence of a hidden `POST /api/products` REST endpoint. The current rules do not enforce comprehensive vendor field restrictions; section 23 distinguishes implemented UI/writer restrictions from security guarantees.

## Section 7 — ITMart24 Admin architecture

**Source-verified:** `backend/src/server.ts` loads `config/env.ts`, creates the Express listener from `app.ts`, starts the editorial worker entry point and initializes PostgreSQL services. `frontend/src/pages/Products/ProductDetailsModal.tsx` is the canonical existing product editor; `ProsConsTab.tsx` and `SeoContentTab.tsx` are in the same directory.

| Responsibility | Existing source |
|---|---|
| Catalog review, status, imports and generic updates | `backend/src/routes/products.routes.ts`; `services/shopifyProductImport.ts`, `shopifyProductSync.ts`, `shopifyProductMapper.ts` |
| Vendor records | `routes/vendors.routes.ts` → Firestore `vendor_profile` |
| Independent Pros & Cons | `routes/productEditorial.routes.ts` (re-exported by `productProsCons.routes.ts`); domain/store/research/worker/publish/shopify modules |
| SEO content preview/export | `routes/productSeoEditorial.routes.ts`, `services/productSeoEditorial.domain.ts`, `SeoContentTab.tsx`; does not itself establish production metadata publication |
| Durable editorial body | `routes/productEditorial.body.routes.ts`; `services/productEditorial.body.domain.ts`, `.store.ts`, `.service.ts` |
| Consumer administrative access | `routes/users.routes.ts`, `userPortalPlans.routes.ts`, `userOneTimeReportPlans.routes.ts`, `services/userPortalUsers.service.ts`, `userPortalUserAccess.service.ts`: direct configured User PostgreSQL pool |
| Operations | `services/analyticsPostgres.service.ts`, admin authentication, notifications, blog scheduler, CRM/email services |

An “Admin” route name does not prove authentication. Pros & Cons has role permissions; body routes require Admin session authentication but do not implement the same explicit read/edit/publish role matrix. Ordinary product and several User-plan administrative routers have no equivalent middleware in their inspected mount/handler chain. Source-supported boundaries appear in sections 11–12; reverse-proxy enforcement is **Unknown**.

## Section 8 — User Portal architecture

**Source-verified:** `frontend/src/main.tsx` mounts BrowserRouter/Auth/Notifications/Toast providers; `routes/AppRoutes.tsx` has protected dashboard, saved items, products-in-use, reviews, rewards, projects, plans, billing and settings, plus public guest tools. `backend/src/server.ts` calls `ensureDatabase`, `ensureSchema`, `ensureAnalyticsSchema` and the projects scheduler before listening. `app.ts` mounts `routes/index.ts` under `/api`; raw payment webhooks precede JSON parsing.

Every feature below is **production runtime unverified** in this inspection.

| Capability | Classification | Actual implementation / limitation |
|---|---|---|
| Consumer registration/password login | Source-implemented | `modules/auth/auth.routes.ts`, `.controller.ts`, `.service.ts::registerUser/loginUser`; SQL users, bcrypt and opaque sessions |
| Email OTP and password reset | Source-implemented | Request/verify login OTP, forgot/reset/change password handlers; SQL OTP/reset-token records |
| Sessions | Source-implemented | `middleware/auth.ts`, `auth.service.ts::getUserFromSessionToken`; hashed random tokens, expiry, session cookies/Bearer/query fallback |
| Shopify integration | Source-implemented | Theme session calls; review catalog/taxonomy and product identity lookup in `modules/reviews/reviews.service.ts`; no automatic Shopify-customer SSO established |
| Product review submission/edit/delete | Source-implemented | `reviews.controller.ts` parses Zod schema; `reviews.service.ts:1153+` writes SQL reviews and threads; identifiers include productId, shopifyProductId and handle |
| Product review display/votes/reports | Source-implemented | Public approved-review query; per-user feedback votes; `reportReview` inserts `review_reports` and increments review counters |
| Vendor review submission | Partially established | Owner confirms functionality; theme has a vendor-review UI/API client and attempted workspace mirror. Dedicated vendor-review destination/storage contract not found in inspected User routes. User schema is product-oriented, with vendorName, not a separate vendor-review type. |
| Review moderation | Partially implemented | Status values pending/approved/rejected/hidden, report records and approved-only public queries exist. A complete staff moderation API/UI is not established. Submission accepts optional status and defaults to approved in service; do not claim every review awaits Admin approval. |
| Fake-review reporting | Source-implemented submission; resolution unknown | `POST /api/reviews/:id/report`, reason/details, SQL `review_reports`; adjudication/reward approval not established end-to-end |
| Misleading claim/vendor reporting | Partially established | Owner confirms reporting; User support tickets accept category/subcategory/relatedProductId/message. Theme vendor-report client exists. A dedicated validated misleading-claim moderation destination is unknown. |
| Reward balance/ledger/earning | Source-implemented | `modules/rewards/rewards.service.ts`: rule-driven awards, ledger deduplication, approved/pending/rejected/expired balances, contribution milestone; review hooks award points |
| Redemption | Source-implemented | Reward catalog, transaction and user row lock, debit ledger/redemption records; limited Reward Starter access and capped AI credit packs |
| Tools/projects | Source-implemented; provider outcomes unverified | `modules/project-analyzer`, `project-analysis`, `my-projects`, public guest reports and B2B CRM modules; route handlers/services and SQL persistence, not inferred from health |
| Plans and access | Source-implemented | `modules/subscriptions/subscriptionAccess.service.ts`, SQL plan/subscription/override/AI-credit records; AccountPlans/Billing UI |
| Checkout/payments | Source-implemented | `modules/checkout/checkout.service.ts`: plan order, Razorpay verification, PayPal capture, raw signed webhooks, subscriptions and payment transaction persistence |
| Activity logging | Source-implemented | `middleware/activityLogger.ts` attaches on protected routes and writes `user_logs` after response completion |
| Administrative integration | Source-implemented shared SQL | Admin User pool/services read users and modify plans/access; no general direct Admin→User REST integration established |

The vendor-review mirror in `shopify_theme/assets/vendor-reviews.js:764–810` submits only an overall rating and strings to User `/reviews`. Current User `reviews.schemas.ts` requires category-specific dimension ratings (default category “common”). Therefore this source pair alone does not establish a successful vendor-review mirror. Do not erase owner-confirmed business functionality; retain this precise source discrepancy and the unknown deployed service.

Reward policy is honest contribution regardless of rating sentiment, with incentive disclosure and private usage-verification evidence. Implemented earning/redeeming is not proof of complete abuse prevention or staff moderation. `reviews.service.ts::createReview` uses `payload.status ?? "approved"`; approval defaults must not be described as a mandatory moderation gate.

~~~mermaid
sequenceDiagram
  participant Browser as Consumer browser
  participant Auth as User auth handlers
  participant SQL as User PostgreSQL
  Browser->>Auth: Register, password login or verified OTP
  Auth->>SQL: Persist user or validate credentials
  Auth->>SQL: Store hash of random session token
  Auth-->>Browser: Session token and configured cookie
  Browser->>Auth: Protected request with accepted session token
  Auth->>SQL: Session hash and expiry lookup
  Auth-->>Browser: Authorized user or 401
~~~

~~~mermaid
flowchart LR
  User["Authenticated consumer"] --> Handler["Review schema and handler"]
  Handler --> Reviews["SQL reviews and threads"]
  Reviews --> Public["Approved-only public product query"]
  User --> Report["Review report: reason and details"]
  Report --> Reports["SQL review_reports and counters"]
  Reports -.-> Unknown["Staff resolution workflow unknown"]
  Reviews --> Awards["Rule-driven reward hooks"]
  Policy["Mandatory prior moderation"] -.-> Gap["Not established: service defaults to approved"]
~~~

~~~mermaid
flowchart LR
  Contribution["Eligible contribution hook"] --> Rule["Active reward_point_rules"]
  Rule --> Ledger["user_points_ledger with source deduplication"]
  Ledger --> Balance["Approved balance"]
  Balance --> Redeem["Redemption transaction and user row lock"]
  Redeem --> Debit["Negative points and reward_redemptions"]
  Redeem --> Access["Limited reward access or AI credit pack"]
  Paid["Business and Enterprise access"] --> Checkout["Paid checkout required by reward policy"]
~~~

## Section 9 — Cross-project integrations

**Source-verified** caller/destination pairs below; configured live reachability is **Unknown**.

| Caller → destination | Contract and evidence | Boundary |
|---|---|---|
| Theme → User | `assets/user-portal-session.js:420–427` → `/api/auth/me`; `user_portal/backend/src/modules/auth/auth.routes.ts`, `routes/index.ts` | Cookie/session verification; configured API base |
| Theme → Admin header settings | `assets/user-portal-session.js:382–398` → `GET /api/users/settings/public/header-account-icon`; Admin `routes/userSettings.routes.ts`, `app.ts` | Public header click setting; independent of consumer session |
| User frontend → Admin public plans | `user_portal/frontend/src/pages/AccountPlans/AccountPlansPage.tsx:1455`, `Guest/GuestPlansPricingSection.tsx:378` → `GET /api/user-plans/public`; Admin `routes/userPortalPlans.routes.ts:47` | Configured VITE_ADMIN_API_BASE_URL, public pricing projection |
| Theme → User product reviews | `assets/itmart24-product-card-reviews*.js` → `/api/public-reviews/product`; `reviews.public.routes.ts` | Approved-only public projection, optional consumer auth |
| Theme → Vendor analytics | `assets/itmart-compare.js::resolveAnalyticsBaseUrl`, token/track/batch client → Vendor `routes/analytics.routes.js`, `controllers/analytics.controller.js` | Short-lived product/vendor-bound analytics JWT, not an account session |
| Theme → vendor-review service | `assets/vendor-reviews.js` expects configured API base or Shopify app proxy | Destination handler unknown; workspace mirror has section 8 mismatch |
| User → Vendor internal catalog | `modules/project-analyzer/marketplaceCatalogClient.service.ts:151–180` → `GET /api/internal/marketplace-recommendations/catalog`; Vendor `routes/internalMarketplace.routes.js`, `controllers/internalMarketplace.controller.js` | Server-side `x-itmart24-internal-key`, timing-safe secret comparison, rate limiter; catalog cache/fallback |
| Admin ↔ Vendor domains | Both access Firestore products/vendor records and independently call Shopify | Shared storage coupling, not assumed direct API calls |
| Admin → consumer data | `services/userPortalUsers.service.ts::getUserPortalPool`, plan/access/report services → configured User PostgreSQL | Direct SQL; database credentials and actual production target not established here |
| Admin/Vendor → Shopify | HTTP clients and sync/editorial services → Shopify Admin REST/GraphQL | Service credentials; mutations exist but are not executed by this repair |

~~~mermaid
flowchart TB
  Admin["Admin"] -->|"Product and vendor reads or writes"| F["Firestore"]
  Vendor["Vendor Portal"] -->|"Product and vendor reads or writes"| F
  Admin -->|"Direct SQL user and plan services"| UDB["Configured User database"]
  User["User Portal"] --> UDB
  User -->|"Internal header-auth catalog HTTP"| Vendor
  Theme["Theme browser"] -->|"User sessions and public reviews"| User
  Theme -->|"Analytics token and events"| Vendor
  Theme -->|"Public header setting"| Admin
  User -->|"Frontend public plan request"| Admin
  Theme -.-> Proxy["Vendor reviews app proxy: destination unknown"]
~~~


## Section 10 — Data ownership and model

### Authoritative domain matrix

**Source-verified** storage operations, subject to configuration and runtime limits:

| Domain | Authoritative source / projection | Readers and writers |
|---|---|---|
| Vendor product submission/source facts | Firestore `products/{docId}`; `vendor.basic`, features, pricing/productPlanPricing, media and verification; legacy root fields remain | Vendor Firestore client and backend; Admin product routes/sync |
| Catalog storefront record | Shopify product and metafields; Firestore holds imported/cache/linkage data | Shopify importer; Admin and Vendor sync services |
| Vendor identity/profile | Firebase Authentication UID and Firestore `vendor_profile/{vendorId}`; separate `vendors/{vendorId}` billing records exist | Vendor auth/profile/payment services; Admin vendors |
| Consumer accounts/sessions | User PostgreSQL `users`, `user_sessions`, OTP/reset tables | User auth and Admin configured User pool |
| Consumer reviews/reports/rewards | User PostgreSQL `reviews`, `review_reports`, points ledger/redemptions, support tables | User review/reward/support handlers; full staff adjudication unknown |
| Independent Pros & Cons | Firestore `productEditorial/{docId}` draft/published/proposal/attempt records; Shopify `custom.pros_cons` is publication destination | Admin editorial services; Vendor sync does not map this field |
| Durable editorial body ownership | Firestore `productEditorial/{docId}/bodyApproved/current`, with separate draft/attempt/lease/history and root guard | Admin body services; both synchronization writers read body ownership |
| Vendor listing subscriptions/payments | Firestore `subscriptions`, legacy `subscription`, `invoices`, vendor payment-method subcollections | Vendor subscription/payment/renewal services; Admin dashboard reads |
| Consumer plans/payments | User PostgreSQL plan/order/subscription/payment/credit tables | User checkout/access/rewards; Admin plan/access services |
| Analytics/CRM/operations | PostgreSQL tables declared by each application's initialization modules; legacy Firestore index entries do not establish current writes | Named SQL readers/writers below; actual production sharing unknown |

There is no source basis for assigning editorial body ownership to PostgreSQL. No generic PostgreSQL `products`, `vendors`, `subscriptions`, `analytics` or `activity_logs` schema is established by the inspected initialization contracts. `users` **is** established in User PostgreSQL, with UUID primary key, not as a generic shared vendor/admin table. Invented `idx_products_vendor_id`, `idx_products_publication_state`, `idx_products_owner_id` and unique `(vendor_id,title)` claims are removed. Their production existence is **Unknown**, not asserted impossible.

~~~mermaid
flowchart LR
  Vendor["Vendor source and claim"] --> F["Firestore products and vendor_profile"]
  F --> Sync["Admin or Vendor catalog writer"]
  Sync --> Shopify["Shopify product projection"]
  Body["Firestore editorial body records"] --> Scoped["Scoped body publisher"]
  Scoped --> Shopify
  Pros["Firestore assessment records"] --> MF["Scoped pros_cons metafield publisher"]
  MF --> Shopify
  Consumer["User account, reviews, rewards, plans"] --> SQL["User PostgreSQL"]
  Ops["Analytics, CRM, Admin operations"] --> OPSQL["Configured PostgreSQL pools"]
~~~

### Firestore paths and protections

| Exact path / identifier | Important fields, ownership and operations | Source-verified reference |
|---|---|---|
| `products/{docId}` | Firestore auto ID for vendor submissions; importer may use Shopify-derived IDs. `vendorId`, `source`, `lifecycleStatus`, `ownership.claimed/claimedByVendorId/claimedAt`; `vendor.basic`, pricing, media, verification; `shopify.identifiers` and legacy linkage representations | Vendor `frontend/src/firebase/productService.js::saveProductToFirestore`; Admin `routes/products.routes.ts`, `services/shopifyProductImport.ts` |
| `vendor_profile/{uid}` | Registration/profile identity, business/contact metadata; Firebase UID relation; not a SQL vendors table | Vendor `controllers/auth.controller.js`, `routes/vendorProfile.routes.js`; Admin `routes/vendors.routes.ts` |
| `vendors/{vendorId}` | Billing/payment-associated vendor state; do not equate it silently with vendor_profile | Vendor `services/paymentMethod.service.js`, `controllers/payment.controller.js` |
| `vendors/{vendorId}/payment_methods/{methodId}` | Gateway token/vault metadata, default/status fields; confidential contents stay out of documentation | Vendor `services/paymentMethod.service.js:8–164` |
| `subscriptions/{subscriptionId}` | vendorId/productId, selected plan, status, payment/gateway and recurring metadata; transaction updates for activation/renewal | Vendor `controllers/subscription.controller.js`, `services/razorpayRecurring.service.js`, `firestorePaymentService.js` |
| `subscription/{id}` | Separate legacy singular collection accessed by subscription/expiry/renewal code; not an alias guaranteed identical to plural | Vendor `controllers/subscription.controller.js:716,1017`, `services/subscriptionExpiry.service.js` |
| `invoices/{id}`, `invoice_counters/{id}` | Invoice/order records and numbering counters; counter transactions; Admin dashboard reads invoices | Vendor `controllers/subscription.controller.js`, `services/subscriptionRenewal.service.js`; Admin `services/dashboard.service.ts` |
| `billing_webhook_events/{id}` | Recurring billing event records | Vendor `services/razorpayRecurring.service.js:21` |
| `support_tickets/{id}/messages/{id}` | Vendor/support Firestore tickets and messages; distinct from consumer SQL support tickets | Admin `services/adminSupport.service.ts:275–342`; Vendor upload/watcher services |
| `vendor_notifications/{id}` | Vendor notification records; SQL Admin notifications are separate | Vendor `controllers/aiInsights.controller.js`, `services/notificationWatcher.service.js` |
| `product_categories/{id}/subcategories/{id}/subsubcategories/{id}` | Catalog taxonomy and activation/deletion metadata | Admin `routes/productCategories.routes.ts` |
| `productEditorial/{docId}` | Shared editorial root for that exact Firestore product document; snapshot, active-publication references, schema metadata, persistent bodyWriteGuard | Admin `services/productEditorial.store.ts:6–26`, `productEditorial.body.store.ts:22–29` |
| `productEditorial/{docId}/draft/current`, `published/current` | Pros & Cons revision, pros/cons points, evidence sources, input fingerprint, publication state | `productEditorial.store.ts::saveEditorialDraft/getEditorialPublished` |
| `productEditorial/{docId}/proposals/{id}`, `publicationAttempts/{id}`, `history/{id}` | Generated proposal acceptance/rejection; immutable serialized assessment attempt/baseline; audit history | `productEditorial.store.ts`, `productEditorial.publish.ts` |
| `_productEditorialJobs/{jobId}`, `_productEditorialWorker/{id}` | Environment-scoped jobs, leases/budget/checkpoint metadata; not an automatic publish queue | `productEditorial.store.ts:8,98`, `productEditorial.worker.ts` |
| `productEditorial/{docId}/bodyDraft/current` | Exact HTML, bodyHash, draft revision, expectedRevision, identity and source/input fingerprints, proposer metadata | `productEditorial.body.store.ts::saveBodyDraft` |
| `productEditorial/{docId}/bodyApproved/current` | schemaVersion=1, adminDocumentId, Shopify numeric/GID/handle, ownershipState, bodyRevision/bodyHash/bodyHtml, approver, publicationStatus/attempt/readback, rollbackReference, review status | `productEditorial.body.domain.ts::BodyOwnership`, store approve/get/finish/release/rollback |
| `productEditorial/{docId}/bodyAttempts/{attemptId}` | idempotencyKey, product/Shopify identity, revision/hash, serializedPayload, state, actor, baseline, attempt claim owner/expiry | `productEditorial.body.store.ts::beginBodyAttempt/claimBodyAttempt/finishBodyAttempt` |
| `productEditorial/{docId}/bodyLease/current` | leaseId, productId, mode, holder, acquiredAt/expiresAt/renewedAt, expectedRevision/bodyHash | `productEditorial.body.store.ts::beginBodyLease/renewBodyLease/releaseBodyLease`; Vendor sync lease helper |
| `productEditorial/{docId}/bodyHistory/{autoId}` | action, actorId, details and ISO timestamp, written within transactions where implemented | `productEditorial.body.store.ts::historyTx` |
| `productEditorial/{docId}.bodyWriteGuard` | Root **field**, not a collection: active, mode, holder, shopifyProductId, startedAt, resolvedAt; persistent beyond lease expiry | `productEditorial.body.store.ts::setBodyWriteGuard/resolveBodyWriteGuard`; current-source enforcement limits in section 14 |
| `_productEditorialBodyLeases/{leaseId}` | Additional global lease record written on lease acquisition; no expiry cleanup guarantee established | Admin body store and Vendor sync; current rules exclusion gap below |

**Source-verified:** both `itmart24_admin/firestore.rules` and `vendor_portal/firestore.rules` deny client access to the three root collections `productEditorial`, `_productEditorialJobs`, `_productEditorialWorker` through their catch-all condition. Other roots are broadly allowed by those local rules, without a vendor ownership check; `_productEditorialBodyLeases` is not in the deny list. Therefore “all editorial coordination server-only” and “all vendor ownership enforced by rules” are unsupported. Admin SDK/service-account writes are not restricted by client rules. Actual production rules and IAM are **Unknown**.

**Source-verified:** Vendor `firebase.json` points to `firestore.rules`, `firestore.indexes.json` and database `(default)`. The indexes include `_productEditorialJobs` environment/status and historical analytics groups. A document path is not itself an index definition. No special body-path index requirement is inferred from the old preflight list. No inspected GitHub workflow deploys these rules/indexes; live index/rules ownership is **Unknown**.

### PostgreSQL logical boundaries and migration ownership

**Owner-confirmed:** shared server on VPS for Admin and Vendor only. **Source-verified:** Admin's analytics pool, Vendor's analytics pool and Admin's separately configurable User pools can address independently configured databases. SQL names below are unqualified; effective schema/search_path is **Unknown** unless a statement explicitly qualifies it. Server sharing does not establish logical database, schema, table or account sharing.

| Initialization owner | Source-defined behavior | Sharing/compatibility limit |
|---|---|---|
| Admin analytics/operations | `backend/src/services/analyticsPostgres.service.ts::initializeAnalyticsPostgres/ensureTables` runs ensureDatabase, CREATE/ALTER/index statements; `server.ts:60` starts initialization; getAnalyticsPool can initialize lazily | Same-name insight/snapshot/visitor tables also appear in Vendor; actual shared target unknown |
| Vendor analytics/ads/promos | `backend/services/postgres.service.js::initializeAnalyticsPostgres/ensureTables`; called at server startup and lazily by queryAnalytics | Includes numeric type conversions, promo constraint/index evolution; not universally “CREATE only” |
| User database | `backend/src/db/ensureDatabase.ts`, `schema.ts::ensureSchema`, `analytics.ts::ensureAnalyticsSchema` | Startup DDL and seeds; User hosting and runtime target unverified |
| Admin consumer access/plans | `userPortalUsers.service.ts` pools; lazy DDL in `userPortalUserAccess.service.ts`, `userPortalPlans.service.ts`, `userOneTimeReportPlans.service.ts`, `guestReport.service.ts` | Admin can initialize/alter some User tables. Admin also seeds B2B plans at startup unless explicitly disabled |
| Promo definitions | Admin `planPromoCodes.schema.ts::PROMO_CODE_TABLE_STATEMENTS`, included by analytics schema initialization; Vendor has its own declarations | Potential shared-schema coordination, not proven isolation |

There are source-level overlaps for `ai_insight_snapshots`, `ai_weekly_reports`, `analytics_preaggregated`, `analytics_snapshots`, visitor tables and promo tables. User analytics also declares vendor-ad and visitor tables. Whether these are the **same physical relations** depends on deployed database/search_path configuration, not their names.

Compatibility is **Unknown** for production sequential deployment: Vendor alters credit amounts to `NUMERIC(12,2)`, changes promo uniqueness to variant keys and enforces non-null values; User drops the old plan-slug constraint and runs data/plan seeding updates; Admin starts DDL and plan seeding. Additive statements do not prove all data transformations, locks or old writers are compatible. No pending release's production schema diff or live catalog was inspected. No migrations/SQL were executed.

~~~mermaid
flowchart TB
  Server["Shared PostgreSQL server: owner-confirmed"] --> A["Admin configured analytics database"]
  Server --> V["Vendor configured analytics database"]
  A -.-> Sharing["Same database, schema, relation and role: unknown"]
  V -.-> Sharing
  Admin["Admin User pools"] --> U["Configured User database"]
  User["User startup and services"] --> U
  A --> Ops["Admin auth, CRM, blog and analytics DDL"]
  V --> VD["Analytics, ads, promo DDL"]
  U --> UD["Users, reviews, rewards, plans and tools DDL"]
~~~

### Source-declared SQL relation catalog

**Source-verified declarations, not a production schema dump.** The catalog below is extracted from the named SQL initialization modules only. It reports selected important column definitions, the first CREATE declaration's PK/FK/unique clauses, index declarations and ALTER locations; later ALTER/data updates may change the initial definition. Repeated CREATE declarations are recorded rather than assumed equivalent. “None found” means within these inspected declaration files only.

Access references are representative, not exhaustive; they identify actual SQL operations in source (R=SELECT FROM/JOIN; W=INSERT/UPDATE/DELETE), not merely matching type names. When no direct SQL accessor was located, behavior beyond initialization remains **Unknown**. The business family column is a navigation grouping, not additional feature acceptance. Defaults containing credentials are not reproduced.


The following **Source-verified** consumer ALTER contracts are particularly important; these are application declarations, not a live-schema assertion:

| Relation | Important added fields / types | Definition and reader/writer |
|---|---|---|
| reviews | product_id TEXT; shopify_product_id TEXT; product_handle TEXT; category_key TEXT default common; rating_breakdown JSONB; pros/cons TEXT; screenshots JSONB; visibility TEXT; report_count/not_helpful_count INTEGER; published_at TIMESTAMP; metadata JSONB | User schema.ts:214–245; reviews.service.ts create/update/listPublicProductReviews/reportReview; Admin userPortalUsers counts reviews |
| user_points_ledger | metadata JSONB; approval_status TEXT default approved; approved_at/rejected_at/expires_at TIMESTAMP | User schema.ts:251–255; rewards.service.ts awardPoints/getRewardsSummary/redeemReward; reviews.service.ts reward/reversal hooks |
| reward_redemptions | created_at TIMESTAMP; metadata_json JSONB, in addition to reward/user UUID foreign keys and points_spent INTEGER | User schema.ts:259–260; rewards.service.ts redemption transaction |
| users / user_sessions | users.id UUID, email TEXT UNIQUE, password_hash TEXT; session id/user_id UUID, token_hash TEXT UNIQUE, expires_at TIMESTAMP | User schema.ts:13–15; auth.service.ts register/login/session lookup; Admin userPortalUsers.service.ts direct SQL reads/deletes |

SQL source aliases (each alias includes the full repository-relative path; line numbers refer to that file):

| Alias | Exact source / initialization owner |
|---|---|
| A | `itmart24_admin/backend/src/services/analyticsPostgres.service.ts` |
| P | `itmart24_admin/backend/src/services/planPromoCodes.schema.ts` |
| V | `vendor_portal/backend/services/postgres.service.js` |
| U | `user_portal/backend/src/db/schema.ts` |
| UA | `user_portal/backend/src/db/analytics.ts` |
| AC | `itmart24_admin/backend/src/services/userPortalUserAccess.service.ts` |
| AP | `itmart24_admin/backend/src/services/userPortalPlans.service.ts` |
| AO | `itmart24_admin/backend/src/services/userOneTimeReportPlans.service.ts` |
| AG | `itmart24_admin/backend/src/services/guestReport.service.ts` |
| H | `user_portal/backend/src/services/health.service.ts` |

| Relation (unqualified) / business family | CREATE declarations and important columns | PK/FK/unique constraints and indexes | SQL access / ALTER ownership |
|---|---|---|---|
| `ai_insight_snapshots` — Analytics/insights | `A:249`; `V:293` (repeated declarations; compare ALTER sequence)<br>`product_id TEXT NOT NULL`; `vendor_id TEXT`; `date DATE NOT NULL`; `insights JSONB NOT NULL DEFAULT '[]'::jsonb`; `created_at TIMESTAMP NOT NULL DEFAULT NOW()` | `PRIMARY KEY (product_id, date)`<br>Indexes: `idx_ai_insight_snapshots_product_date (product_id, date DESC)` @ `V:303` | R `vendor_portal/backend/services/analyticsPostgres.service.js:901`; W `vendor_portal/backend/services/analyticsPostgres.service.js:944` |
| `ai_weekly_reports` — Analytics/insights | `A:259`; `V:307` (repeated declarations; compare ALTER sequence)<br>`product_id TEXT NOT NULL`; `vendor_id TEXT`; `week_start DATE NOT NULL`; `week_end DATE NOT NULL`; `summary JSONB NOT NULL DEFAULT '{}'::jsonb` | `PRIMARY KEY (product_id, week_start)`<br>No separate CREATE INDEX found in inspected definition modules | R `vendor_portal/backend/services/analyticsPostgres.service.js:992`; W `vendor_portal/backend/services/analyticsPostgres.service.js:1039` |
| `analytics_preaggregated` — Analytics/insights | `A:271`; `V:319` (repeated declarations; compare ALTER sequence)<br>`product_id TEXT NOT NULL`; `vendor_id TEXT`; `range TEXT NOT NULL`; `success BOOLEAN NOT NULL DEFAULT FALSE`; `totals JSONB NOT NULL DEFAULT '{}'::jsonb` | `PRIMARY KEY (product_id, range)`<br>Indexes: `idx_analytics_preaggregated_range (range, success)` @ `A:282`, `V:330` | R `A:1851`; W `vendor_portal/backend/services/analyticsPostgres.service.js:875`; R `vendor_portal/backend/services/analyticsPostgres.service.js:812` |
| `analytics_snapshots` — Analytics/insights | `A:286`; `V:334` (repeated declarations; compare ALTER sequence)<br>`product_id TEXT NOT NULL`; `date DATE NOT NULL`; `totals JSONB NOT NULL DEFAULT '{}'::jsonb`; `traffic_sources JSONB NOT NULL DEFAULT '{}'::jsonb`; `device_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb` | `PRIMARY KEY (product_id, date)`<br>No separate CREATE INDEX found in inspected definition modules | R `vendor_portal/backend/services/analyticsPostgres.service.js:732`; W `vendor_portal/backend/services/analyticsPostgres.service.js:780` |
| `blog_templates` — Blog scheduling/content | `A:297`<br>`id BIGSERIAL PRIMARY KEY`; `name TEXT NOT NULL`; `content TEXT NOT NULL DEFAULT ''`; `is_default BOOLEAN NOT NULL DEFAULT FALSE`; `created_at TIMESTAMP NOT NULL DEFAULT NOW()` | `id BIGSERIAL PRIMARY KEY`<br>No separate CREATE INDEX found in inspected definition modules | R `itmart24_admin/backend/src/services/blogAutomation.service.ts:1253`; W `itmart24_admin/backend/src/services/blogManager.service.ts:333`; R `itmart24_admin/backend/src/services/blogManager.service.ts:313` |
| `blog_jobs` — Blog scheduling/content | `A:307`<br>`id BIGSERIAL PRIMARY KEY`; `name TEXT NOT NULL`; `cron_expression TEXT NOT NULL`; `template_id BIGINT REFERENCES blog_templates(id) ON DELETE SET NULL`; `image_prompt_enabled BOOLEAN NOT NULL DEFAULT FALSE`; `status TEXT NOT NULL DEFAULT 'inactive'` | `id BIGSERIAL PRIMARY KEY`; `template_id BIGINT REFERENCES blog_templates(id) ON DELETE SET NULL`<br>Indexes: `idx_blog_jobs_status (status, updated_at DESC)` @ `A:611` | R `itmart24_admin/backend/src/services/blogManager.service.ts:479`; W `itmart24_admin/backend/src/services/blogManager.service.ts:615`<br>ALTER anchors: `A:480–484` (2 statements) |
| `blog_job_categories` — Blog scheduling/content | `A:320`<br>`id BIGSERIAL PRIMARY KEY`; `job_id BIGINT NOT NULL REFERENCES blog_jobs(id) ON DELETE CASCADE`; `category_name TEXT NOT NULL`; `blog_count INTEGER NOT NULL DEFAULT 1`; `sort_order INTEGER NOT NULL DEFAULT 0` | `id BIGSERIAL PRIMARY KEY`; `job_id BIGINT NOT NULL REFERENCES blog_jobs(id) ON DELETE CASCADE`<br>Indexes: `idx_blog_job_categories_job_id (job_id, sort_order)` @ `A:615` | R `itmart24_admin/backend/src/services/blogManager.service.ts:487`; W `itmart24_admin/backend/src/services/blogManager.service.ts:553` |
| `blog_job_topics` — Blog scheduling/content | `A:329`<br>`id BIGSERIAL PRIMARY KEY`; `job_category_id BIGINT NOT NULL REFERENCES blog_job_categories(id) ON DELETE CASCADE`; `topic TEXT NOT NULL`; `image_urls TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[]`; `topic_status TEXT NOT NULL DEFAULT 'pending'` | `id BIGSERIAL PRIMARY KEY`; `job_category_id BIGINT NOT NULL REFERENCES blog_job_categories(id) ON DELETE CASCADE`<br>Indexes: `idx_blog_job_topics_category_id (job_category_id, topic_status, sort_order)` @ `A:619` | R `itmart24_admin/backend/src/services/blogManager.service.ts:494`; W `itmart24_admin/backend/src/services/blogAutomation.service.ts:1165`; W `itmart24_admin/backend/src/services/blogManager.service.ts:572`<br>ALTER anchors: `A:488–492` (2 statements) |
| `blog_job_source_links` — Blog scheduling/content | `A:341`<br>`id BIGSERIAL PRIMARY KEY`; `job_id BIGINT NOT NULL REFERENCES blog_jobs(id) ON DELETE CASCADE`; `url TEXT NOT NULL`; `sort_order INTEGER NOT NULL DEFAULT 0`; `created_at TIMESTAMP NOT NULL DEFAULT NOW()` | `id BIGSERIAL PRIMARY KEY`; `job_id BIGINT NOT NULL REFERENCES blog_jobs(id) ON DELETE CASCADE`<br>Indexes: `idx_blog_job_source_links_job_id (job_id, sort_order)` @ `A:623` | R `itmart24_admin/backend/src/services/blogManager.service.ts:501`; W `itmart24_admin/backend/src/services/blogManager.service.ts:552` |
| `blog_posts` — Blog scheduling/content | `A:350`<br>`id BIGSERIAL PRIMARY KEY`; `job_id BIGINT REFERENCES blog_jobs(id) ON DELETE SET NULL`; `template_id BIGINT REFERENCES blog_templates(id) ON DELETE SET NULL`; `title TEXT NOT NULL`; `category TEXT NOT NULL`; `status TEXT NOT NULL DEFAULT 'draft'` | `id BIGSERIAL PRIMARY KEY`; `job_id BIGINT REFERENCES blog_jobs(id) ON DELETE SET NULL`; `template_id BIGINT REFERENCES blog_templates(id) ON DELETE SET NULL`<br>Indexes: `idx_blog_posts_category_status (category, status, created_at DESC)` @ `A:627`; `UNIQUE idx_blog_posts_job_category_topic_unique (job_id, category, topic)` @ `A:631` | R `itmart24_admin/backend/src/services/blogAutomation.service.ts:624`; W `itmart24_admin/backend/src/services/blogAutomation.service.ts:1199`; R `itmart24_admin/backend/src/services/blogManager.service.ts:822`; W `itmart24_admin/backend/src/services/blogManager.service.ts:882`<br>ALTER anchors: `A:496–552` (15 statements) |
| `admin_settings` — Admin accounts/operations | `A:364`<br>`setting_key TEXT PRIMARY KEY`; `setting_value JSONB NOT NULL DEFAULT '{}'::jsonb`; `created_at TIMESTAMP NOT NULL DEFAULT NOW()`; `updated_at TIMESTAMP NOT NULL DEFAULT NOW()` | `setting_key TEXT PRIMARY KEY`<br>No separate CREATE INDEX found in inspected definition modules | R `itmart24_admin/backend/src/services/aiProvider.service.ts:69`; W `itmart24_admin/backend/src/services/aiProvider.service.ts:149`; R `itmart24_admin/backend/src/services/userPortalHeaderSettings.service.ts:46`; W `itmart24_admin/backend/src/services/userPortalHeaderSettings.service.ts:97` |
| `admins` — Admin accounts/operations | `A:372`<br>`id BIGSERIAL PRIMARY KEY`; `name VARCHAR(255) NOT NULL`; `email VARCHAR(255) UNIQUE NOT NULL`; `password_hash VARCHAR(255) NOT NULL`; `role VARCHAR(50) NOT NULL DEFAULT 'admin'`; `status VARCHAR(50) NOT NULL DEFAULT 'active'` | `id BIGSERIAL PRIMARY KEY`; `email VARCHAR(255) UNIQUE NOT NULL`<br>No separate CREATE INDEX found in inspected definition modules | R `itmart24_admin/backend/src/services/adminAuth.service.ts:122`; W `itmart24_admin/backend/src/services/adminAuth.service.ts:133`; R `itmart24_admin/backend/src/services/auth.service.ts:64`; W `itmart24_admin/backend/src/services/auth.service.ts:347`; R `itmart24_admin/backend/src/services/crm.service.ts:1525` |
| `admin_sessions` — Admin accounts/operations | `A:384`<br>`id BIGSERIAL PRIMARY KEY`; `admin_id BIGINT NOT NULL REFERENCES admins(id) ON DELETE CASCADE`; `token_hash VARCHAR(255) NOT NULL UNIQUE`; `expires_at TIMESTAMP NOT NULL`; `created_at TIMESTAMP NOT NULL DEFAULT NOW()` | `id BIGSERIAL PRIMARY KEY`; `admin_id BIGINT NOT NULL REFERENCES admins(id) ON DELETE CASCADE`; `token_hash VARCHAR(255) NOT NULL UNIQUE`<br>Indexes: `idx_admin_sessions_admin_id (admin_id, expires_at DESC)` @ `A:394` | R `itmart24_admin/backend/src/services/adminAuth.service.ts:217`; W `itmart24_admin/backend/src/services/adminAuth.service.ts:78` |
| `admin_notification_events` — Admin accounts/operations | `A:398`<br>`id UUID PRIMARY KEY DEFAULT gen_random_uuid()`; `type TEXT NOT NULL`; `category TEXT NOT NULL`; `title TEXT NOT NULL`; `message TEXT NOT NULL`; `event_key TEXT NOT NULL UNIQUE` | `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`; `event_key TEXT NOT NULL UNIQUE`<br>Indexes: `idx_admin_notification_events_category_created (category, occurred_at DESC)` @ `A:416`; `idx_admin_notification_events_type_created (type, occurred_at DESC)` @ `A:420` | R `itmart24_admin/backend/src/services/notifications.service.ts:731`; W `itmart24_admin/backend/src/services/notifications.service.ts:313` |
| `admin_notification_recipients` — Admin accounts/operations | `A:424`<br>`id UUID PRIMARY KEY DEFAULT gen_random_uuid()`; `notification_id UUID NOT NULL REFERENCES admin_notification_events(id) ON DELETE CASCADE`; `admin_id BIGINT NOT NULL REFERENCES admins(id) ON DELETE CASCADE`; `read_at TIMESTAMP`; `archived_at TIMESTAMP` | `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`; `notification_id UUID NOT NULL REFERENCES admin_notification_events(id) ON DELETE CASCADE`; `admin_id BIGINT NOT NULL REFERENCES admins(id) ON DELETE CASCADE`; `UNIQUE (notification_id, admin_id)`<br>Indexes: `idx_admin_notification_recipients_admin_unread (admin_id, read_at, created_at DESC)` @ `A:436`; `idx_admin_notification_recipients_admin_archived (admin_id, archived_at, created_at DESC)` @ `A:440` | R `itmart24_admin/backend/src/services/notifications.service.ts:730`; W `itmart24_admin/backend/src/services/notifications.service.ts:369` |
| `admin_notification_sync_state` — Admin accounts/operations | `A:444`<br>`source_key TEXT PRIMARY KEY`; `cursor_value TEXT NOT NULL`; `created_at TIMESTAMP NOT NULL DEFAULT NOW()`; `updated_at TIMESTAMP NOT NULL DEFAULT NOW()` | `source_key TEXT PRIMARY KEY`<br>No separate CREATE INDEX found in inspected definition modules | R `itmart24_admin/backend/src/services/notifications.service.ts:268`; W `itmart24_admin/backend/src/services/notifications.service.ts:285` |
| `admin_push_subscriptions` — Admin accounts/operations | `A:452`<br>`id UUID PRIMARY KEY DEFAULT gen_random_uuid()`; `admin_id BIGINT NOT NULL REFERENCES admins(id) ON DELETE CASCADE`; `endpoint TEXT NOT NULL`; `p256dh_key TEXT NOT NULL`; `auth_key TEXT NOT NULL` | `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`; `admin_id BIGINT NOT NULL REFERENCES admins(id) ON DELETE CASCADE`; `UNIQUE (admin_id, endpoint)`<br>Indexes: `idx_admin_push_subscriptions_admin_active (admin_id, is_active, updated_at DESC)` @ `A:468` | R `itmart24_admin/backend/src/services/notifications.service.ts:483`; W `itmart24_admin/backend/src/services/notifications.service.ts:511` |
| `admin_notification_preferences` — Admin accounts/operations | `A:472`<br>`admin_id BIGINT PRIMARY KEY REFERENCES admins(id) ON DELETE CASCADE`; `preferences JSONB NOT NULL DEFAULT '{"vendors": true, "products": true, "users": true, "guest_reports": true, "payments": true}'::jsonb`; `created_at TIMESTAMP NOT NULL DEFAULT NOW()`; `updated_at TIMESTAMP NOT NULL DEFAULT NOW()` | `admin_id BIGINT PRIMARY KEY REFERENCES admins(id) ON DELETE CASCADE`; `preferences JSONB NOT NULL DEFAULT '{"vendors": true, "products": true, "users": true, "guest_reports": true, "payments": true}'::jsonb`<br>No separate CREATE INDEX found in inspected definition modules | R `itmart24_admin/backend/src/services/notifications.service.ts:403`; W `itmart24_admin/backend/src/services/notifications.service.ts:442` |
| `blog_job_runs` — Blog scheduling/content | `A:556`<br>`id BIGSERIAL PRIMARY KEY`; `job_id BIGINT NOT NULL REFERENCES blog_jobs(id) ON DELETE CASCADE`; `run_status TEXT NOT NULL DEFAULT 'pending'`; `metadata JSONB NOT NULL DEFAULT '{}'::jsonb`; `started_at TIMESTAMP NOT NULL DEFAULT NOW()` | `id BIGSERIAL PRIMARY KEY`; `job_id BIGINT NOT NULL REFERENCES blog_jobs(id) ON DELETE CASCADE`<br>Indexes: `idx_blog_job_runs_job_id (job_id, started_at DESC)` @ `A:636` | R `itmart24_admin/backend/src/services/blogAutomation.service.ts:1102`; W `itmart24_admin/backend/src/services/blogAutomation.service.ts:982`; R `itmart24_admin/backend/src/services/blogManager.service.ts:1019`<br>ALTER anchors: `A:575–591` (5 statements) |
| `blog_job_run_logs` — Blog scheduling/content | `A:566`<br>`id BIGSERIAL PRIMARY KEY`; `run_id BIGINT NOT NULL REFERENCES blog_job_runs(id) ON DELETE CASCADE`; `log_level TEXT NOT NULL DEFAULT 'info'`; `message TEXT NOT NULL`; `created_at TIMESTAMP NOT NULL DEFAULT NOW()` | `id BIGSERIAL PRIMARY KEY`; `run_id BIGINT NOT NULL REFERENCES blog_job_runs(id) ON DELETE CASCADE`<br>No separate CREATE INDEX found in inspected definition modules | R `itmart24_admin/backend/src/services/blogManager.service.ts:1018`; W `itmart24_admin/backend/src/services/blogAutomation.service.ts:1011`<br>ALTER anchors: `A:595–607` (4 statements) |
| `email_accounts` — Email operations | `A:640`<br>`id BIGSERIAL PRIMARY KEY`; `display_name TEXT NOT NULL`; `email_address TEXT NOT NULL`; `username TEXT NOT NULL`; `encrypted_password TEXT NOT NULL`; `last_test_status TEXT` | `id BIGSERIAL PRIMARY KEY`<br>Indexes: `UNIQUE idx_email_accounts_email_address_active (email_address)` @ `A:667`; `idx_email_accounts_default_active (is_default DESC, is_active DESC, updated_at DESC)` @ `A:672` | R `itmart24_admin/backend/src/services/adminEmail.service.ts:462`; W `itmart24_admin/backend/src/services/adminEmail.service.ts:630`; W `A:693`; R `itmart24_admin/backend/src/services/crm.service.ts:3954`; R `itmart24_admin/backend/src/services/crmBounceInbox.service.ts:360`<br>ALTER anchors: `A:677–689` (4 statements) |
| `email_activity_logs` — Email operations | `A:713`<br>`id BIGSERIAL PRIMARY KEY`; `admin_user_id BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `account_id BIGINT REFERENCES email_accounts(id) ON DELETE SET NULL`; `direction TEXT NOT NULL`; `recipients TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[]`; `status TEXT NOT NULL DEFAULT 'success'` | `id BIGSERIAL PRIMARY KEY`; `admin_user_id BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `account_id BIGINT REFERENCES email_accounts(id) ON DELETE SET NULL`<br>Indexes: `idx_email_activity_logs_account_created (account_id, created_at DESC)` @ `A:726` | W `itmart24_admin/backend/src/services/adminEmail.service.ts:562` |
| `crm_leads` — CRM | `A:730`<br>`id BIGSERIAL PRIMARY KEY`; `first_name TEXT`; `last_name TEXT`; `email TEXT`; `phone TEXT`; `lead_status TEXT NOT NULL DEFAULT 'New'`; `assigned_to BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `email_consent_status TEXT NOT NULL DEFAULT 'unknown'`; `last_campaign_status TEXT`; `created_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `updated_by BIGINT REFERENCES admins(id) ON DELETE SET NULL` | `id BIGSERIAL PRIMARY KEY`; `assigned_to BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `created_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `updated_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`<br>Indexes: `idx_crm_leads_email (email)` @ `A:1446`; `idx_crm_leads_status_source (lead_status, lead_source, created_at DESC)` @ `A:1449`; `idx_crm_leads_created_at (created_at DESC)` @ `A:1452`; `idx_crm_leads_lead_type (lead_type, created_at DESC)` @ `A:1455`; `idx_crm_leads_lead_status (lead_status, created_at DESC)` @ `A:1458`; `idx_crm_leads_lead_source (lead_source, created_at DESC)` @ `A:1461`; `idx_crm_leads_lifecycle_stage (lifecycle_stage, created_at DESC)` @ `A:1464`; `idx_crm_leads_assigned_to (assigned_to, next_follow_up_at, created_at DESC)` @ `A:1467`; `idx_crm_leads_unsubscribed (unsubscribed, created_at DESC)` @ `A:1470`; `idx_crm_leads_bounced (bounced, created_at DESC)` @ `A:1473`; `idx_crm_leads_spam_complaint (spam_complaint, created_at DESC)` @ `A:1476`; `idx_crm_leads_do_not_contact (do_not_contact, created_at DESC)` @ `A:1479`; `idx_crm_leads_last_email_sent_at (last_email_sent_at DESC)` @ `A:1482`; `idx_crm_leads_tags_gin (tags)` @ `A:1485` | R `itmart24_admin/backend/src/services/crm.service.ts:2046`; W `A:1217`; W `itmart24_admin/backend/src/services/crm.service.ts:4124`; R `itmart24_admin/backend/src/services/crmBounceInbox.service.ts:403`; W `itmart24_admin/backend/src/services/crmBounceInbox.service.ts:503`<br>ALTER anchors: `A:1105–1213` (28 statements) |
| `crm_custom_leads` — CRM | `A:789`<br>`id BIGSERIAL PRIMARY KEY`; `lead_type TEXT NOT NULL DEFAULT 'custom_portfolio_pricing'`; `company_name TEXT NOT NULL`; `website TEXT NOT NULL`; `business_email TEXT NOT NULL`; `status TEXT NOT NULL DEFAULT 'new'`; `assigned_to BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `follow_up_status TEXT NOT NULL DEFAULT 'not_started'` | `id BIGSERIAL PRIMARY KEY`; `assigned_to BIGINT REFERENCES admins(id) ON DELETE SET NULL`<br>Indexes: `idx_crm_custom_leads_email_created (business_email, created_at DESC)` @ `A:815`; `idx_crm_custom_leads_status_created (status, created_at DESC)` @ `A:819` | R `itmart24_admin/backend/src/services/crm.service.ts:3979`; W `itmart24_admin/backend/src/services/customPortfolioLeads.service.ts:276`; W `itmart24_admin/backend/src/services/founderVendorLeads.service.ts:189` |
| `crm_companies` — CRM | `A:823`<br>`id BIGSERIAL PRIMARY KEY`; `name TEXT NOT NULL`; `website TEXT`; `industry TEXT`; `company_size TEXT`; `owner BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `status TEXT NOT NULL DEFAULT 'Prospect'`; `created_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `updated_by BIGINT REFERENCES admins(id) ON DELETE SET NULL` | `id BIGSERIAL PRIMARY KEY`; `owner BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `created_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `updated_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`<br>Indexes: `idx_crm_companies_owner_status (owner, status, created_at DESC)` @ `A:1494` | R `itmart24_admin/backend/src/services/crm.service.ts:4548`; W `itmart24_admin/backend/src/services/crm.service.ts:4563` |
| `crm_contacts` — CRM | `A:848`<br>`id BIGSERIAL PRIMARY KEY`; `first_name TEXT NOT NULL`; `last_name TEXT`; `email TEXT`; `phone TEXT`; `company_id BIGINT REFERENCES crm_companies(id) ON DELETE SET NULL`; `owner BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `created_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `updated_by BIGINT REFERENCES admins(id) ON DELETE SET NULL` | `id BIGSERIAL PRIMARY KEY`; `company_id BIGINT REFERENCES crm_companies(id) ON DELETE SET NULL`; `owner BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `created_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `updated_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`<br>Indexes: `idx_crm_contacts_email (email)` @ `A:1488`; `idx_crm_contacts_company_id (company_id, owner, created_at DESC)` @ `A:1491` | R `itmart24_admin/backend/src/services/crm.service.ts:4532`; W `itmart24_admin/backend/src/services/crm.service.ts:4587` |
| `crm_deals` — CRM | `A:874`<br>`id BIGSERIAL PRIMARY KEY`; `title TEXT NOT NULL`; `lead_id BIGINT REFERENCES crm_leads(id) ON DELETE SET NULL`; `contact_id BIGINT REFERENCES crm_contacts(id) ON DELETE SET NULL`; `company_id BIGINT REFERENCES crm_companies(id) ON DELETE SET NULL`; `owner BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `created_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `updated_by BIGINT REFERENCES admins(id) ON DELETE SET NULL` | `id BIGSERIAL PRIMARY KEY`; `lead_id BIGINT REFERENCES crm_leads(id) ON DELETE SET NULL`; `contact_id BIGINT REFERENCES crm_contacts(id) ON DELETE SET NULL`; `company_id BIGINT REFERENCES crm_companies(id) ON DELETE SET NULL`; `owner BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `created_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `updated_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`<br>Indexes: `idx_crm_deals_stage_owner (stage, owner, expected_close_date, created_at DESC)` @ `A:1497` | R `itmart24_admin/backend/src/services/crm.service.ts:3562`; W `itmart24_admin/backend/src/services/crm.service.ts:4628` |
| `crm_tasks` — CRM | `A:899`<br>`id BIGSERIAL PRIMARY KEY`; `title TEXT NOT NULL`; `description TEXT`; `task_type TEXT NOT NULL DEFAULT 'Follow-up'`; `priority TEXT NOT NULL DEFAULT 'Medium'`; `status TEXT NOT NULL DEFAULT 'Pending'`; `assigned_to BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `created_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `updated_by BIGINT REFERENCES admins(id) ON DELETE SET NULL` | `id BIGSERIAL PRIMARY KEY`; `assigned_to BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `created_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `updated_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`<br>Indexes: `idx_crm_tasks_due_status (due_at, status, assigned_to)` @ `A:1500` | R `itmart24_admin/backend/src/services/crm.service.ts:3588`; W `itmart24_admin/backend/src/services/crm.service.ts:5517` |
| `crm_segments` — CRM | `A:920`<br>`id BIGSERIAL PRIMARY KEY`; `name TEXT NOT NULL`; `description TEXT`; `entity_type TEXT NOT NULL`; `conditions JSONB NOT NULL DEFAULT '[]'::jsonb`; `created_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `updated_by BIGINT REFERENCES admins(id) ON DELETE SET NULL` | `id BIGSERIAL PRIMARY KEY`; `created_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `updated_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`<br>Indexes: `idx_crm_segments_entity_type (entity_type, created_at DESC)` @ `A:1570` | R `itmart24_admin/backend/src/services/crm.service.ts:3809`; W `itmart24_admin/backend/src/services/crm.service.ts:6022`; R `itmart24_admin/backend/src/services/crmEmailCampaign.service.ts:506`<br>ALTER anchors: `A:1262–1274` (4 statements) |
| `crm_activities` — CRM | `A:939`<br>`id BIGSERIAL PRIMARY KEY`; `activity_type TEXT NOT NULL`; `title TEXT NOT NULL`; `description TEXT`; `related_type TEXT`; `actor_id BIGINT REFERENCES admins(id) ON DELETE SET NULL` | `id BIGSERIAL PRIMARY KEY`; `actor_id BIGINT REFERENCES admins(id) ON DELETE SET NULL`<br>Indexes: `idx_crm_activities_related (related_type, related_id, created_at DESC)` @ `A:1503` | R `itmart24_admin/backend/src/services/crm.service.ts:3573`; W `itmart24_admin/backend/src/services/crm.service.ts:1551`; W `itmart24_admin/backend/src/services/crmEmailCampaign.service.ts:474` |
| `crm_campaigns` — CRM | `A:954`<br>`id BIGSERIAL PRIMARY KEY`; `name TEXT NOT NULL`; `sender_account_id BIGINT REFERENCES email_accounts(id) ON DELETE SET NULL`; `sender_email TEXT`; `subject TEXT NOT NULL`; `status TEXT NOT NULL DEFAULT 'Draft'`; `segment_id BIGINT REFERENCES crm_segments(id) ON DELETE SET NULL`; `created_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `updated_by BIGINT REFERENCES admins(id) ON DELETE SET NULL` | `id BIGSERIAL PRIMARY KEY`; `sender_account_id BIGINT REFERENCES email_accounts(id) ON DELETE SET NULL`; `segment_id BIGINT REFERENCES crm_segments(id) ON DELETE SET NULL`; `created_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`; `updated_by BIGINT REFERENCES admins(id) ON DELETE SET NULL`<br>Indexes: `idx_crm_campaigns_status (status, sent_at DESC, created_at DESC)` @ `A:1506`; `idx_crm_campaigns_sender_account (sender_account_id, created_at DESC)` @ `A:1509` | R `itmart24_admin/backend/src/services/crm.service.ts:6379`; W `itmart24_admin/backend/src/services/crm.service.ts:5740`; R `itmart24_admin/backend/src/services/crmBounceInbox.service.ts:447`; R `itmart24_admin/backend/src/services/crmEmailCampaign.service.ts:505`; W `itmart24_admin/backend/src/services/crmEmailCampaign.service.ts:938`<br>ALTER anchors: `A:988–1072` (22 statements) |
| `crm_campaign_recipients` — CRM | `A:1076`<br>`id BIGSERIAL PRIMARY KEY`; `campaign_id BIGINT NOT NULL REFERENCES crm_campaigns(id) ON DELETE CASCADE`; `lead_id BIGINT REFERENCES crm_leads(id) ON DELETE SET NULL`; `email TEXT NOT NULL`; `first_name TEXT`; `status TEXT NOT NULL DEFAULT 'pending'` | `id BIGSERIAL PRIMARY KEY`; `campaign_id BIGINT NOT NULL REFERENCES crm_campaigns(id) ON DELETE CASCADE`; `lead_id BIGINT REFERENCES crm_leads(id) ON DELETE SET NULL`<br>Indexes: `idx_crm_campaign_recipients_campaign_id (campaign_id)` @ `A:1512`; `idx_crm_campaign_recipients_campaign_status (campaign_id, status, created_at DESC)` @ `A:1515`; `UNIQUE idx_crm_campaign_recipients_tracking_token (tracking_token)` @ `A:1518`; `idx_crm_campaign_recipients_email (email)` @ `A:1523`; `idx_crm_campaign_recipients_lead_id (lead_id)` @ `A:1526`; `idx_crm_campaign_recipients_status (status)` @ `A:1529` | R `itmart24_admin/backend/src/services/crmBounceInbox.service.ts:446`; W `itmart24_admin/backend/src/services/crmEmailCampaign.service.ts:898`; R `itmart24_admin/backend/src/services/crmEmailCampaign.service.ts:525`; W `itmart24_admin/backend/src/services/crmEmailTracking.service.ts:184`; R `itmart24_admin/backend/src/services/crmEmailTracking.service.ts:391`<br>ALTER anchors: `A:1278–1370` (24 statements) |
| `crm_settings` — CRM | `A:1097`<br>`setting_key TEXT PRIMARY KEY`; `setting_value JSONB NOT NULL DEFAULT '{}'::jsonb`; `created_at TIMESTAMP NOT NULL DEFAULT NOW()`; `updated_at TIMESTAMP NOT NULL DEFAULT NOW()` | `setting_key TEXT PRIMARY KEY`<br>No separate CREATE INDEX found in inspected definition modules | R `itmart24_admin/backend/src/services/crm.service.ts:6245`; W `itmart24_admin/backend/src/services/crm.service.ts:6311` |
| `crm_email_events` — CRM | `A:1374`<br>`id BIGSERIAL PRIMARY KEY`; `campaign_id BIGINT REFERENCES crm_campaigns(id) ON DELETE CASCADE`; `recipient_id BIGINT REFERENCES crm_campaign_recipients(id) ON DELETE CASCADE`; `lead_id BIGINT REFERENCES crm_leads(id) ON DELETE SET NULL`; `event_type TEXT NOT NULL` | `id BIGSERIAL PRIMARY KEY`; `campaign_id BIGINT REFERENCES crm_campaigns(id) ON DELETE CASCADE`; `recipient_id BIGINT REFERENCES crm_campaign_recipients(id) ON DELETE CASCADE`; `lead_id BIGINT REFERENCES crm_leads(id) ON DELETE SET NULL`<br>Indexes: `idx_crm_email_events_campaign_id (campaign_id)` @ `A:1532`; `idx_crm_email_events_recipient_id (recipient_id)` @ `A:1535`; `idx_crm_email_events_event_type (event_type)` @ `A:1538`; `idx_crm_email_events_created_at (created_at DESC)` @ `A:1541` | R `itmart24_admin/backend/src/services/crmEmailTracking.service.ts:907`; W `itmart24_admin/backend/src/services/crmBounceInbox.service.ts:557`; W `itmart24_admin/backend/src/services/crmEmailTracking.service.ts:209` |
| `crm_email_clicks` — CRM | `A:1390`<br>`id BIGSERIAL PRIMARY KEY`; `campaign_id BIGINT NOT NULL REFERENCES crm_campaigns(id) ON DELETE CASCADE`; `recipient_id BIGINT NOT NULL REFERENCES crm_campaign_recipients(id) ON DELETE CASCADE`; `lead_id BIGINT REFERENCES crm_leads(id) ON DELETE SET NULL`; `original_url TEXT NOT NULL` | `id BIGSERIAL PRIMARY KEY`; `campaign_id BIGINT NOT NULL REFERENCES crm_campaigns(id) ON DELETE CASCADE`; `recipient_id BIGINT NOT NULL REFERENCES crm_campaign_recipients(id) ON DELETE CASCADE`; `lead_id BIGINT REFERENCES crm_leads(id) ON DELETE SET NULL`<br>Indexes: `idx_crm_email_clicks_campaign_id (campaign_id)` @ `A:1544`; `idx_crm_email_clicks_recipient_id (recipient_id)` @ `A:1547` | R `itmart24_admin/backend/src/services/crmEmailTracking.service.ts:942`; W `itmart24_admin/backend/src/services/crmEmailTracking.service.ts:603` |
| `crm_email_unsubscribes` — CRM | `A:1403`<br>`id BIGSERIAL PRIMARY KEY`; `lead_id BIGINT REFERENCES crm_leads(id) ON DELETE SET NULL`; `email TEXT NOT NULL`; `campaign_id BIGINT REFERENCES crm_campaigns(id) ON DELETE SET NULL`; `recipient_id BIGINT REFERENCES crm_campaign_recipients(id) ON DELETE SET NULL` | `id BIGSERIAL PRIMARY KEY`; `lead_id BIGINT REFERENCES crm_leads(id) ON DELETE SET NULL`; `campaign_id BIGINT REFERENCES crm_campaigns(id) ON DELETE SET NULL`; `recipient_id BIGINT REFERENCES crm_campaign_recipients(id) ON DELETE SET NULL`<br>Indexes: `idx_crm_email_unsubscribes_email (email)` @ `A:1567` | W `itmart24_admin/backend/src/services/crmEmailTracking.service.ts:669` |
| `crm_email_links` — CRM | `A:1415`<br>`id BIGSERIAL PRIMARY KEY`; `campaign_id BIGINT NOT NULL REFERENCES crm_campaigns(id) ON DELETE CASCADE`; `recipient_id BIGINT NOT NULL REFERENCES crm_campaign_recipients(id) ON DELETE CASCADE`; `lead_id BIGINT REFERENCES crm_leads(id) ON DELETE SET NULL`; `click_token TEXT NOT NULL UNIQUE` | `id BIGSERIAL PRIMARY KEY`; `campaign_id BIGINT NOT NULL REFERENCES crm_campaigns(id) ON DELETE CASCADE`; `recipient_id BIGINT NOT NULL REFERENCES crm_campaign_recipients(id) ON DELETE CASCADE`; `lead_id BIGINT REFERENCES crm_leads(id) ON DELETE SET NULL`; `click_token TEXT NOT NULL UNIQUE`<br>Indexes: `idx_crm_email_links_campaign_id (campaign_id)` @ `A:1550`; `idx_crm_email_links_recipient_id (recipient_id)` @ `A:1553`; `UNIQUE idx_crm_email_links_click_token (click_token)` @ `A:1556` | R `itmart24_admin/backend/src/services/crmEmailTracking.service.ts:583`; W `itmart24_admin/backend/src/services/crmEmailTracking.service.ts:428` |
| `crm_inbox_message_logs` — CRM | `A:1427`<br>`id BIGSERIAL PRIMARY KEY`; `account_id BIGINT REFERENCES email_accounts(id) ON DELETE SET NULL`; `folder TEXT NOT NULL DEFAULT 'INBOX'`; `uid BIGINT NOT NULL`; `message_id TEXT`; `lead_id BIGINT REFERENCES crm_leads(id) ON DELETE SET NULL`; `recipient_id BIGINT REFERENCES crm_campaign_recipients(id) ON DELETE SET NULL` | `id BIGSERIAL PRIMARY KEY`; `account_id BIGINT REFERENCES email_accounts(id) ON DELETE SET NULL`; `lead_id BIGINT REFERENCES crm_leads(id) ON DELETE SET NULL`; `recipient_id BIGINT REFERENCES crm_campaign_recipients(id) ON DELETE SET NULL`<br>Indexes: `UNIQUE idx_crm_inbox_message_logs_account_folder_uid (account_id, folder, uid)` @ `A:1559`; `idx_crm_inbox_message_logs_detected_type (detected_type, processed_at DESC)` @ `A:1563` | R `itmart24_admin/backend/src/services/crmBounceInbox.service.ts:463`; W `itmart24_admin/backend/src/services/crmBounceInbox.service.ts:598` |
| `analytics_visitors` — Analytics/insights | `A:1573`; `V:585`; `UA:149` (repeated declarations; compare ALTER sequence)<br>`anonymous_visitor_id TEXT PRIMARY KEY`; `first_seen_at TIMESTAMP NOT NULL`; `last_seen_at TIMESTAMP NOT NULL`; `first_portal TEXT NOT NULL`; `last_portal TEXT NOT NULL`; `ip_hash TEXT` | `anonymous_visitor_id TEXT PRIMARY KEY`<br>Indexes: `idx_analytics_visitors_last_seen (last_seen_at DESC)` @ `A:1602`, `V:614`, `UA:178`; `idx_analytics_visitors_location (country_code, region, city)` @ `A:1606`, `V:618`, `UA:182`; `idx_analytics_visitors_user (associated_user_id, associated_vendor_id)` @ `UA:186` | R `itmart24_admin/backend/src/services/visitorAnalytics.service.ts:771`; W `vendor_portal/backend/services/visitorAnalytics.service.js:212`; W `user_portal/backend/src/modules/public-visitor-analytics/publicVisitorAnalytics.service.ts:445` |
| `analytics_visitor_sessions` — Analytics/insights | `A:1610`; `V:622`; `UA:190` (repeated declarations; compare ALTER sequence)<br>`id TEXT PRIMARY KEY`; `anonymous_visitor_id TEXT NOT NULL REFERENCES analytics_visitors(anonymous_visitor_id) ON DELETE CASCADE`; `portal TEXT NOT NULL`; `visitor_type TEXT NOT NULL DEFAULT 'anonymous'`; `authenticated_user_id TEXT` | `id TEXT PRIMARY KEY`; `anonymous_visitor_id TEXT NOT NULL REFERENCES analytics_visitors(anonymous_visitor_id) ON DELETE CASCADE`<br>Indexes: `idx_analytics_visitor_sessions_live (last_activity_at DESC, portal, is_live)` @ `A:1655`, `V:667`, `UA:235`; `idx_analytics_visitor_sessions_visitor (anonymous_visitor_id, started_at DESC)` @ `A:1659`, `V:671`, `UA:239`; `idx_analytics_visitor_sessions_portal_dates (portal, started_at DESC, last_activity_at DESC)` @ `UA:243` | R `itmart24_admin/backend/src/services/visitorAnalytics.service.ts:755`; W `vendor_portal/backend/services/visitorAnalytics.service.js:282`; R `vendor_portal/backend/services/visitorAnalytics.service.js:272`; R `user_portal/backend/src/modules/public-visitor-analytics/publicVisitorAnalytics.service.ts:527`; W `user_portal/backend/src/modules/public-visitor-analytics/publicVisitorAnalytics.service.ts:567` |
| `analytics_visitor_page_views` — Analytics/insights | `A:1663`; `V:675`; `UA:247` (repeated declarations; compare ALTER sequence)<br>`id TEXT PRIMARY KEY`; `session_id TEXT NOT NULL REFERENCES analytics_visitor_sessions(id) ON DELETE CASCADE`; `anonymous_visitor_id TEXT NOT NULL REFERENCES analytics_visitors(anonymous_visitor_id) ON DELETE CASCADE`; `portal TEXT NOT NULL`; `path TEXT`; `event_id TEXT UNIQUE` | `id TEXT PRIMARY KEY`; `session_id TEXT NOT NULL REFERENCES analytics_visitor_sessions(id) ON DELETE CASCADE`; `anonymous_visitor_id TEXT NOT NULL REFERENCES analytics_visitors(anonymous_visitor_id) ON DELETE CASCADE`; `event_id TEXT UNIQUE`<br>Indexes: `idx_analytics_visitor_page_views_viewed (viewed_at DESC, portal)` @ `A:1685`, `V:697`, `UA:269`; `idx_analytics_visitor_page_views_path (portal, route_template, path)` @ `A:1689`, `V:701`, `UA:277`; `idx_analytics_visitor_page_views_session (session_id, viewed_at DESC)` @ `UA:273` | R `itmart24_admin/backend/src/services/visitorAnalytics.service.ts:794`; W `vendor_portal/backend/services/visitorAnalytics.service.js:367`; R `vendor_portal/backend/services/visitorAnalytics.service.js:382`; W `user_portal/backend/src/modules/public-visitor-analytics/publicVisitorAnalytics.service.ts:545`; R `user_portal/backend/src/modules/public-visitor-analytics/publicVisitorAnalytics.service.ts:707` |
| `analytics_download_events` — Analytics/insights | `A:1693`; `UA:281` (repeated declarations; compare ALTER sequence)<br>`id TEXT PRIMARY KEY`; `portal TEXT NOT NULL`; `project_key TEXT NOT NULL`; `source_tool TEXT`; `anonymous_visitor_id TEXT NOT NULL`; `ip_hash TEXT` | `id TEXT PRIMARY KEY`<br>Indexes: `idx_analytics_download_events_created (created_at DESC, project_key)` @ `A:1737`, `UA:325`; `idx_analytics_download_events_location (project_key, country_code, region, city)` @ `A:1741`, `UA:329`; `idx_analytics_download_events_visitor (anonymous_visitor_id, session_id, created_at DESC)` @ `A:1745`, `UA:333` | R `itmart24_admin/backend/src/services/visitorAnalytics.service.ts:1039`; W `user_portal/backend/src/modules/public-visitor-analytics/publicVisitorAnalytics.service.ts:772` |
| `promo_codes` — Plan promotions | `P:39`; `V:485` (repeated declarations; compare ALTER sequence)<br>`id BIGSERIAL PRIMARY KEY`; `variant_key TEXT`; `code TEXT NOT NULL`; `offer_name TEXT NOT NULL`; `description TEXT`; `expires_at TIMESTAMP` | `id BIGSERIAL PRIMARY KEY`<br>Indexes: `idx_promo_codes_scope_active (promo_scope, active, updated_at DESC)` @ `P:76`, `V:522`; `UNIQUE idx_promo_codes_variant_key (variant_key)` @ `P:105`, `V:551`; `idx_promo_codes_plan_target (applicable_plan_id, applicable_portfolio_plan_id, applicable_period_id, applicable_country_code)` @ `P:109` | R `itmart24_admin/backend/src/services/planPromoCodes.service.ts:450`; W `P:88`; W `itmart24_admin/backend/src/services/planPromoCodes.service.ts:319`; W `V:534`; R `vendor_portal/backend/services/promoCode.service.js:358`<br>ALTER anchors: `P:80–101` (3 statements); `V:526–547` (3 statements)<br>Compatibility-sensitive: `DROP CONSTRAINT IF EXISTS promo_codes_code_key`; `ALTER COLUMN variant_key SET NOT NULL` |
| `promo_code_usages` — Plan promotions | `P:118`; `V:555` (repeated declarations; compare ALTER sequence)<br>`id BIGSERIAL PRIMARY KEY`; `usage_key TEXT NOT NULL UNIQUE`; `promo_code_id BIGINT REFERENCES promo_codes(id) ON DELETE SET NULL`; `promo_code TEXT NOT NULL`; `vendor_id TEXT NOT NULL`; `status TEXT NOT NULL DEFAULT 'used'` | `id BIGSERIAL PRIMARY KEY`; `usage_key TEXT NOT NULL UNIQUE`; `promo_code_id BIGINT REFERENCES promo_codes(id) ON DELETE SET NULL`<br>Indexes: `idx_promo_code_usages_vendor_code (vendor_id, promo_code, used_at DESC)` @ `P:144`, `V:581`; `idx_promo_code_usages_payment (payment_id, order_id)` @ `P:148` | R `vendor_portal/backend/services/promoCode.service.js:430`; W `vendor_portal/backend/services/promoCode.service.js:759` |
| `analytics_daily_summary` — Analytics/insights | `V:196`<br>`product_id TEXT NOT NULL`; `vendor_id TEXT`; `date DATE NOT NULL`; `impressions INTEGER NOT NULL DEFAULT 0`; `views INTEGER NOT NULL DEFAULT 0`; `unique_visitors INTEGER NOT NULL DEFAULT 0` | `unique_visitors INTEGER NOT NULL DEFAULT 0`; `PRIMARY KEY (product_id, date)`<br>Indexes: `idx_analytics_daily_summary_vendor_date (vendor_id, date)` @ `V:210` | R `vendor_portal/backend/services/analyticsPostgres.service.js:582`; W `vendor_portal/backend/services/analyticsPostgres.service.js:450`; W `user_portal/backend/src/modules/public-marketplace-analytics/publicMarketplaceAnalytics.service.ts:143` |
| `analytics_daily_breakdown` — Analytics/insights | `V:214`<br>`product_id TEXT NOT NULL`; `vendor_id TEXT`; `date DATE NOT NULL`; `sources JSONB NOT NULL DEFAULT '{}'::jsonb`; `devices JSONB NOT NULL DEFAULT '{}'::jsonb` | `PRIMARY KEY (product_id, date)`<br>No separate CREATE INDEX found in inspected definition modules | R `vendor_portal/backend/services/analyticsPostgres.service.js:106`; W `vendor_portal/backend/services/analyticsPostgres.service.js:126`; R `user_portal/backend/src/modules/public-marketplace-analytics/publicMarketplaceAnalytics.service.ts:173`; W `user_portal/backend/src/modules/public-marketplace-analytics/publicMarketplaceAnalytics.service.ts:188` |
| `analytics_daily_geo` — Analytics/insights | `V:225`<br>`product_id TEXT NOT NULL`; `vendor_id TEXT`; `date DATE NOT NULL`; `countries JSONB NOT NULL DEFAULT '{}'::jsonb`; `regions JSONB NOT NULL DEFAULT '{}'::jsonb` | `PRIMARY KEY (product_id, date)`<br>No separate CREATE INDEX found in inspected definition modules | R `vendor_portal/backend/services/analyticsPostgres.service.js:150`; W `vendor_portal/backend/services/analyticsPostgres.service.js:171` |
| `analytics_hourly_aggregation` — Analytics/insights | `V:237`<br>`product_id TEXT NOT NULL`; `vendor_id TEXT`; `date DATE NOT NULL`; `hour INTEGER NOT NULL CHECK (hour >= 0 AND hour <= 23)`; `impressions INTEGER NOT NULL DEFAULT 0` | `PRIMARY KEY (product_id, date, hour)`<br>Indexes: `idx_analytics_hourly_aggregation_product_date (product_id, date)` @ `V:251` | R `vendor_portal/backend/services/analyticsPostgres.service.js:204`; W `vendor_portal/backend/services/analyticsPostgres.service.js:227` |
| `analytics_product_daily_sessions` — Analytics/insights | `V:255`<br>`product_id TEXT NOT NULL`; `vendor_id TEXT`; `date DATE NOT NULL`; `session_id TEXT NOT NULL`; `viewed BOOLEAN NOT NULL DEFAULT FALSE` | `PRIMARY KEY (product_id, date, session_id)`<br>Indexes: `idx_analytics_sessions_product_range (product_id, date)` @ `V:269` | R `vendor_portal/backend/services/analyticsPostgres.service.js:366`; W `vendor_portal/backend/services/analyticsPostgres.service.js:330`; W `user_portal/backend/src/modules/public-marketplace-analytics/publicMarketplaceAnalytics.service.ts:55`; R `user_portal/backend/src/modules/public-marketplace-analytics/publicMarketplaceAnalytics.service.ts:85` |
| `analytics_events` — Analytics/insights | `V:273`<br>`id BIGSERIAL PRIMARY KEY`; `product_id TEXT NOT NULL`; `vendor_id TEXT`; `type TEXT NOT NULL`; `source TEXT` | `id BIGSERIAL PRIMARY KEY`<br>Indexes: `idx_analytics_events_product_created (product_id, created_at DESC)` @ `V:289` | W `vendor_portal/backend/services/analyticsPostgres.service.js:287` |
| `vendor_ads` — Vendor ads/credits | `V:345`; `UA:35` (repeated declarations; compare ALTER sequence)<br>`id TEXT PRIMARY KEY`; `vendor_id TEXT NOT NULL`; `ad_title TEXT NOT NULL`; `ad_description TEXT NOT NULL`; `service_type TEXT`; `status TEXT NOT NULL DEFAULT 'draft'` | `id TEXT PRIMARY KEY`<br>Indexes: `idx_vendor_ads_vendor_status_created (vendor_id, status, created_at DESC)` @ `V:382`, `UA:72`; `idx_vendor_ads_vendor_dates (vendor_id, start_date, end_date)` @ `V:386`, `UA:76`; `idx_vendor_ads_public_lookup (status, start_date, end_date, updated_at DESC)` @ `UA:80`; `idx_vendor_ads_placements_gin (placements)` @ `UA:85`; `idx_vendor_ads_target_countries_gin (target_countries)` @ `UA:90`; `idx_vendor_ads_target_cities_gin (target_cities)` @ `UA:95` | R `vendor_portal/backend/services/advertisement.service.js:437`; W `vendor_portal/backend/services/advertisement.service.js:534`; R `user_portal/backend/src/modules/public-sponsored-ads/publicSponsoredAds.service.ts:261`; W `user_portal/backend/src/modules/public-sponsored-ads/publicSponsoredAds.service.ts:450` |
| `vendor_ad_credit_balances` — Vendor ads/credits | `V:390`; `UA:100` (repeated declarations; compare ALTER sequence)<br>`id BIGSERIAL PRIMARY KEY`; `vendor_id TEXT NOT NULL UNIQUE`; `available_credits NUMERIC(12, 2) NOT NULL DEFAULT 0`; `lifetime_recharged_credits NUMERIC(12, 2) NOT NULL DEFAULT 0`; `lifetime_used_credits NUMERIC(12, 2) NOT NULL DEFAULT 0` | `id BIGSERIAL PRIMARY KEY`; `vendor_id TEXT NOT NULL UNIQUE`<br>No separate CREATE INDEX found in inspected definition modules | R `vendor_portal/backend/services/advertisementRecharge.service.js:430`; W `vendor_portal/backend/services/advertisement.service.js:363`; W `vendor_portal/backend/services/advertisementRecharge.service.js:365`; R `user_portal/backend/src/modules/public-sponsored-ads/publicSponsoredAds.service.ts:262`; W `user_portal/backend/src/modules/public-sponsored-ads/publicSponsoredAds.service.ts:465`<br>ALTER anchors: `V:402–416` (4 statements)<br>Compatibility-sensitive: `ALTER COLUMN available_credits TYPE NUMERIC(12, 2) USING available_credits::numeric`; `ALTER COLUMN lifetime_recharged_credits TYPE NUMERIC(12, 2) USING lifetime_recharged_credits::numeric`; `ALTER COLUMN lifetime_used_credits TYPE NUMERIC(12, 2) USING lifetime_used_credits::numeric` |
| `vendor_ad_credit_transactions` — Vendor ads/credits | `V:421`; `UA:111` (repeated declarations; compare ALTER sequence)<br>`id BIGSERIAL PRIMARY KEY`; `vendor_id TEXT NOT NULL`; `ad_id TEXT`; `transaction_type TEXT NOT NULL`; `credits NUMERIC(12, 2) NOT NULL`; `payment_amount NUMERIC(12, 2)` | `id BIGSERIAL PRIMARY KEY`<br>Indexes: `idx_vendor_ad_credit_transactions_vendor_created (vendor_id, created_at DESC)` @ `V:458`, `UA:123`; `UNIQUE idx_vendor_ad_credit_transactions_vendor_recharge_reference (vendor_id, transaction_type, reference_id)` @ `V:462` | R `vendor_portal/backend/services/advertisementRecharge.service.js:353`; W `vendor_portal/backend/services/advertisementRecharge.service.js:396`; W `user_portal/backend/src/modules/public-sponsored-ads/publicSponsoredAds.service.ts:476`<br>ALTER anchors: `V:437–453` (5 statements)<br>Compatibility-sensitive: `ALTER COLUMN credits TYPE NUMERIC(12, 2) USING credits::numeric` |
| `vendor_ad_events` — Vendor ads/credits | `V:467`; `UA:127` (repeated declarations; compare ALTER sequence)<br>`id BIGSERIAL PRIMARY KEY`; `vendor_id TEXT NOT NULL`; `ad_id TEXT NOT NULL`; `event_type TEXT NOT NULL`; `source_page TEXT`; `user_ip_hash TEXT` | `id BIGSERIAL PRIMARY KEY`<br>Indexes: `idx_vendor_ad_events_ad_created (ad_id, created_at DESC)` @ `V:481`, `UA:141`; `idx_vendor_ad_events_ad_type_created (ad_id, event_type, created_at DESC)` @ `UA:145` | R `user_portal/backend/src/modules/public-sponsored-ads/publicSponsoredAds.service.ts:290`; W `vendor_portal/backend/services/advertisement.service.js:806`; W `user_portal/backend/src/modules/public-sponsored-ads/publicSponsoredAds.service.ts:432` |
| `users` — Consumer identity/preferences/activity | `U:13`<br>`id UUID PRIMARY KEY`; `full_name TEXT NOT NULL`; `email TEXT NOT NULL UNIQUE`; `password_hash TEXT NOT NULL`; `phone TEXT`; `status TEXT NOT NULL DEFAULT 'active'` | `id UUID PRIMARY KEY`; `email TEXT NOT NULL UNIQUE`<br>No separate CREATE INDEX found in inspected definition modules | R `itmart24_admin/backend/src/services/adminSupport.service.ts:460`; W `itmart24_admin/backend/src/services/userPortalUsers.service.ts:344`; R `itmart24_admin/backend/src/services/dashboard.service.ts:526`; R `itmart24_admin/backend/src/services/notifications.service.ts:1082`; R `itmart24_admin/backend/src/services/userPortalUsers.service.ts:264`<br>ALTER anchors: `U:126–134` (9 statements) |
| `user_sessions` — Consumer identity/preferences/activity | `U:14`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `token_hash TEXT NOT NULL UNIQUE`; `expires_at TIMESTAMP NOT NULL`; `created_at TIMESTAMP NOT NULL DEFAULT NOW()` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `token_hash TEXT NOT NULL UNIQUE`<br>Indexes: `idx_user_sessions_user_id (user_id, expires_at DESC)` @ `U:15` | R `user_portal/backend/src/modules/auth/auth.service.ts:417`; W `user_portal/backend/src/modules/auth/auth.service.ts:38` |
| `password_reset_tokens` — Consumer identity/preferences/activity | `U:16`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `email TEXT NOT NULL`; `reset_token_hash TEXT NOT NULL UNIQUE`; `expires_at TIMESTAMP NOT NULL` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `reset_token_hash TEXT NOT NULL UNIQUE`<br>No separate CREATE INDEX found in inspected definition modules | R `user_portal/backend/src/modules/auth/auth.service.ts:469`; W `user_portal/backend/src/modules/auth/auth.service.ts:454` |
| `user_email_verification_otps` — Consumer identity/preferences/activity | `U:17`; `U:135` (repeated declarations; compare ALTER sequence)<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE`; `email TEXT NOT NULL`; `otp_hash TEXT NOT NULL`; `expires_at TIMESTAMP NOT NULL` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE`<br>No separate CREATE INDEX found in inspected definition modules | R `user_portal/backend/src/modules/users/users.service.ts:112`; W `user_portal/backend/src/modules/users/users.service.ts:150`<br>ALTER anchors: `U:136–138` (3 statements) |
| `user_login_otps` — Consumer identity/preferences/activity | `U:18`; `U:139` (repeated declarations; compare ALTER sequence)<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE`; `email TEXT NOT NULL`; `otp_hash TEXT NOT NULL`; `expires_at TIMESTAMP NOT NULL` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE`<br>No separate CREATE INDEX found in inspected definition modules | R `user_portal/backend/src/modules/auth/auth.service.ts:265`; W `user_portal/backend/src/modules/auth/auth.service.ts:312`<br>ALTER anchors: `U:140–142` (3 statements) |
| `user_preferences` — Consumer identity/preferences/activity | `U:19`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE`; `interested_categories JSONB NOT NULL DEFAULT '[]'::jsonb`; `recommendation_preferences JSONB NOT NULL DEFAULT '{}'::jsonb`; `email_notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE`; `recommendation_preferences JSONB NOT NULL DEFAULT '{}'::jsonb`<br>No separate CREATE INDEX found in inspected definition modules | R `user_portal/backend/src/modules/auth/auth.service.ts:159`; W `user_portal/backend/src/modules/auth/auth.service.ts:159`; R `user_portal/backend/src/modules/users/users.service.ts:222`; W `user_portal/backend/src/modules/users/users.service.ts:232` |
| `user_logs` — Consumer identity/preferences/activity | `U:20`<br>`id UUID PRIMARY KEY`; `user_id UUID REFERENCES users(id) ON DELETE SET NULL`; `activity_key TEXT NOT NULL`; `activity_label TEXT NOT NULL`; `request_method TEXT NOT NULL`; `status_code INTEGER NOT NULL DEFAULT 200`; `metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb` | `id UUID PRIMARY KEY`; `user_id UUID REFERENCES users(id) ON DELETE SET NULL`<br>Indexes: `idx_user_logs_user_created (user_id, created_at DESC)` @ `U:21`; `idx_user_logs_activity_created (activity_key, created_at DESC)` @ `U:22` | W `user_portal/backend/src/services/userActivityLog.service.ts:20` |
| `guest_report` — Guest reports/participation | `U:23`<br>`id UUID PRIMARY KEY`; `report_date DATE NOT NULL`; `report_time TIME NOT NULL`; `website TEXT NOT NULL`; `report_type TEXT NOT NULL`; `source_fetch_status TEXT` | `id UUID PRIMARY KEY`<br>Indexes: `idx_guest_report_created (created_at DESC)` @ `U:24`, `U:484`; `idx_guest_report_session_created (session_id, created_at DESC)` @ `U:485`; `idx_guest_report_visitor_created (anonymous_visitor_id, created_at DESC)` @ `U:486`; `idx_guest_report_domain_created (normalized_domain, created_at DESC)` @ `U:487`; `idx_guest_report_type_domain_created (report_type, normalized_domain, created_at DESC)` @ `U:488` | R `AG:646`; W `U:482`; R `itmart24_admin/backend/src/services/notifications.service.ts:1159`; R `user_portal/backend/src/modules/guest-ai-analysis-paid/guestAiAnalysisPaid.service.ts:571`; W `user_portal/backend/src/modules/guest-reports/guestReports.service.ts:477`<br>ALTER anchors: `U:432–475` (44 statements) |
| `guest_report_duplicate_exclusions` — Guest reports/participation | `U:25`; `U:476`; `AG:386` (repeated declarations; compare ALTER sequence)<br>`id UUID PRIMARY KEY`; `normalized_domain TEXT NOT NULL UNIQUE`; `website_input TEXT NOT NULL`; `notes TEXT NOT NULL DEFAULT ''`; `created_at TIMESTAMP NOT NULL DEFAULT NOW()` | `id UUID PRIMARY KEY`; `normalized_domain TEXT NOT NULL UNIQUE`<br>Indexes: `idx_guest_report_duplicate_exclusions_domain (normalized_domain)` @ `U:26`; `UNIQUE idx_guest_report_duplicate_exclusions_domain_unique (normalized_domain)` @ `U:481`, `AG:397` | R `AG:772`; W `AG:956`; W `U:480`; R `user_portal/backend/src/modules/guest-reports/guestReports.service.ts:398`<br>ALTER anchors: `U:477–479` (3 statements) |
| `guest_feedback` — Guest reports/participation | `U:27`<br>`id UUID PRIMARY KEY`; `guest_report_id UUID REFERENCES guest_report(id) ON DELETE SET NULL`; `source_tool TEXT NOT NULL`; `report_type TEXT NOT NULL`; `website_url TEXT` | `id UUID PRIMARY KEY`; `guest_report_id UUID REFERENCES guest_report(id) ON DELETE SET NULL`<br>Indexes: `idx_guest_feedback_report_created (guest_report_id, created_at DESC)` @ `U:28`; `idx_guest_feedback_source_created (source_tool, created_at DESC)` @ `U:29` | R `AG:677`; W `user_portal/backend/src/modules/guest-reports/guestReports.service.ts:1574` |
| `guest_activity_events` — Guest reports/participation | `U:30`; `U:483` (repeated declarations; compare ALTER sequence)<br>`id UUID PRIMARY KEY`; `guest_report_id UUID REFERENCES guest_report(id) ON DELETE SET NULL`; `report_id TEXT`; `report_type TEXT`; `event_name TEXT NOT NULL`; `ip_hash TEXT` | `id UUID PRIMARY KEY`; `guest_report_id UUID REFERENCES guest_report(id) ON DELETE SET NULL`<br>Indexes: `idx_guest_activity_events_report_created (guest_report_id, created_at DESC)` @ `U:31`, `U:489`; `idx_guest_activity_events_session_created (session_id, created_at DESC)` @ `U:32`, `U:490`; `idx_guest_activity_events_visitor_created (anonymous_visitor_id, created_at DESC)` @ `U:33`, `U:491`; `idx_guest_activity_events_domain_created (normalized_domain, created_at DESC)` @ `U:34`, `U:492` | R `AG:642`; W `user_portal/backend/src/modules/guest-tracking/guestTracking.service.ts:157`; R `itmart24_admin/backend/src/services/notifications.service.ts:1165`; R `itmart24_admin/backend/src/services/visitorAnalytics.service.ts:1516` |
| `guest_ai_report_plans` — Guest reports/participation | `U:35`<br>`id UUID PRIMARY KEY`; `plan_key TEXT NOT NULL UNIQUE`; `display_name TEXT NOT NULL`; `fallback_price_usd NUMERIC(12,2) NOT NULL DEFAULT 0`; `price_inr INTEGER NOT NULL DEFAULT 0` | `id UUID PRIMARY KEY`; `plan_key TEXT NOT NULL UNIQUE`<br>No separate CREATE INDEX found in inspected definition modules | R `AO:645`; W `AO:765`; W `U:1321`; R `user_portal/backend/src/modules/guest-ai-analysis-paid/guestAiAnalysisPaid.service.ts:219`<br>ALTER anchors: `U:493–509` (17 statements); `AO:297–300` (2 statements)<br>Compatibility-sensitive: `ALTER COLUMN price_inr SET DEFAULT 0` |
| `guest_ai_report_orders` — Guest reports/participation | `U:36`<br>`id UUID PRIMARY KEY`; `order_uuid TEXT NOT NULL UNIQUE`; `user_id UUID REFERENCES users(id) ON DELETE SET NULL`; `email TEXT NOT NULL`; `normalized_email TEXT NOT NULL`; `amount_inr INTEGER NOT NULL`; `amount NUMERIC(12,2) NOT NULL DEFAULT 0`; `payment_status TEXT NOT NULL DEFAULT 'created'`; `sample_report_id UUID REFERENCES guest_report(id) ON DELETE SET NULL`; `generation_status TEXT NOT NULL DEFAULT 'not_started'` | `id UUID PRIMARY KEY`; `order_uuid TEXT NOT NULL UNIQUE`; `user_id UUID REFERENCES users(id) ON DELETE SET NULL`; `sample_report_id UUID REFERENCES guest_report(id) ON DELETE SET NULL`<br>Indexes: `idx_guest_ai_report_orders_email_created (normalized_email, created_at DESC)` @ `U:37`; `idx_guest_ai_report_orders_session_created (session_id, created_at DESC)` @ `U:38` | R `user_portal/backend/src/modules/dashboard/dashboard.service.ts:28`; W `U:517`; R `user_portal/backend/src/modules/guest-ai-analysis-paid/guestAiAnalysisPaid.service.ts:272`; W `user_portal/backend/src/modules/guest-ai-analysis-paid/guestAiAnalysisPaid.service.ts:605`<br>ALTER anchors: `U:143–516` (8 statements)<br>Compatibility-sensitive: `ALTER COLUMN can_generate SET DEFAULT FALSE` |
| `guest_email_otps` — Guest reports/participation | `U:39`<br>`id UUID PRIMARY KEY`; `email TEXT NOT NULL`; `normalized_email TEXT NOT NULL`; `otp_hash TEXT NOT NULL`; `purpose TEXT NOT NULL`; `expires_at TIMESTAMP NOT NULL` | `id UUID PRIMARY KEY`<br>Indexes: `idx_guest_email_otps_email_created (normalized_email, created_at DESC)` @ `U:40` | R `user_portal/backend/src/modules/guest-ai-analysis-paid/guestAiAnalysisPaid.service.ts:1694`; W `user_portal/backend/src/modules/guest-ai-analysis-paid/guestAiAnalysisPaid.service.ts:398` |
| `b2b_lead_zone_download_link_requests` — B2B consumer service | `U:41`<br>`id UUID PRIMARY KEY`; `email TEXT NOT NULL`; `normalized_email TEXT NOT NULL`; `name TEXT`; `marketing_consent BOOLEAN NOT NULL DEFAULT FALSE`; `ip_hash TEXT` | `id UUID PRIMARY KEY`<br>Indexes: `idx_b2b_lead_zone_download_link_requests_email_created (normalized_email, created_at DESC)` @ `U:42`; `idx_b2b_lead_zone_download_link_requests_ip_created (ip_hash, created_at DESC)` @ `U:43` | R `user_portal/backend/src/modules/checkout/b2bLeadZoneDownloadLink.service.ts:126`; W `user_portal/backend/src/modules/checkout/b2bLeadZoneDownloadLink.service.ts:164` |
| `guest_ai_full_reports` — Guest reports/participation | `U:44`<br>`id UUID PRIMARY KEY`; `report_uuid TEXT NOT NULL UNIQUE`; `order_id UUID NOT NULL REFERENCES guest_ai_report_orders(id) ON DELETE CASCADE`; `email TEXT NOT NULL`; `normalized_email TEXT NOT NULL` | `id UUID PRIMARY KEY`; `report_uuid TEXT NOT NULL UNIQUE`; `order_id UUID NOT NULL REFERENCES guest_ai_report_orders(id) ON DELETE CASCADE`<br>Indexes: `idx_guest_ai_full_reports_email_created (normalized_email, created_at DESC)` @ `U:45`; `idx_guest_ai_full_reports_domain_created (normalized_domain, created_at DESC)` @ `U:46` | R `user_portal/backend/src/modules/dashboard/dashboard.service.ts:29`; W `user_portal/backend/src/modules/guest-ai-analysis-paid/guestAiAnalysisPaid.service.ts:945`; R `user_portal/backend/src/modules/guest-ai-analysis-paid/guestAiAnalysisPaid.service.ts:1221`<br>ALTER anchors: `U:518–520` (3 statements) |
| `reviewer_verifications` — Consumer reviews/verification | `U:47`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE`; `status TEXT NOT NULL DEFAULT 'not_submitted'`; `secure_file_path TEXT`; `document_type TEXT` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE`<br>No separate CREATE INDEX found in inspected definition modules | R `user_portal/backend/src/modules/dashboard/dashboard.service.ts:11`; W `user_portal/backend/src/modules/reviewer-verification/reviewerVerification.service.ts:35`; R `user_portal/backend/src/modules/reviewer-verification/reviewerVerification.service.ts:20`; R `user_portal/backend/src/modules/reviews/reviews.service.ts:743` |
| `notifications` — Consumer identity/preferences/activity | `U:48`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `type TEXT NOT NULL`; `title TEXT NOT NULL`; `message TEXT NOT NULL` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`<br>Indexes: `idx_notifications_user_created (user_id, is_read, created_at DESC)` @ `U:49` | R `user_portal/backend/src/modules/dashboard/dashboard.service.ts:9`; W `user_portal/backend/src/modules/checkout/checkout.service.ts:1250`; W `user_portal/backend/src/modules/notifications/notifications.service.ts:14`; R `user_portal/backend/src/modules/notifications/notifications.service.ts:20` |
| `saved_products` — Consumer saved workspace | `U:50`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `product_name TEXT NOT NULL`; `vendor_name TEXT NOT NULL`; `category TEXT NOT NULL`; `status TEXT NOT NULL DEFAULT 'saved'` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`<br>Indexes: `idx_saved_products_user_saved_at (user_id, saved_at DESC)` @ `U:51`; `idx_saved_products_user_identity (user_id, product_id, shopify_product_id, product_handle)` @ `U:152` | R `itmart24_admin/backend/src/services/userPortalUsers.service.ts:267`; W `U:151`; R `user_portal/backend/src/modules/dashboard/dashboard.service.ts:5`; R `user_portal/backend/src/modules/saved-products/savedProducts.service.ts:101`; W `user_portal/backend/src/modules/saved-products/savedProducts.service.ts:200`<br>ALTER anchors: `U:144–150` (7 statements) |
| `saved_comparisons` — Consumer saved workspace | `U:52`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `title TEXT NOT NULL`; `category TEXT`; `notes TEXT` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`<br>Indexes: `idx_saved_comparisons_user_created (user_id, created_at DESC)` @ `U:53` | R `itmart24_admin/backend/src/services/userPortalUsers.service.ts:272`; W `user_portal/backend/src/modules/saved-comparisons/savedComparisons.service.ts:44`; R `user_portal/backend/src/modules/dashboard/dashboard.service.ts:6`; R `user_portal/backend/src/modules/saved-comparisons/savedComparisons.service.ts:9`<br>ALTER anchors: `U:153–154` (2 statements) |
| `products_in_use` — Consumer saved workspace | `U:54`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `product_name TEXT NOT NULL`; `vendor_name TEXT NOT NULL`; `category TEXT NOT NULL`; `status TEXT NOT NULL DEFAULT 'active'` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`<br>Indexes: `idx_products_in_use_user_renewal (user_id, renewal_date, expiry_date)` @ `U:55`; `idx_products_in_use_status (user_id, status, updated_at DESC)` @ `U:171` | R `itmart24_admin/backend/src/services/userPortalUsers.service.ts:277`; W `user_portal/backend/src/modules/products-in-use/productsInUse.service.ts:73`; R `user_portal/backend/src/modules/dashboard/dashboard.service.ts:7`; R `user_portal/backend/src/modules/products-in-use/productsInUse.service.ts:53`; R `user_portal/backend/src/modules/reviews/reviews.service.ts:746`<br>ALTER anchors: `U:157–170` (14 statements) |
| `reviews` — Consumer reviews/verification | `U:56`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `product_name TEXT NOT NULL`; `vendor_name TEXT NOT NULL`; `overall_rating NUMERIC(3,2) NOT NULL DEFAULT 0`; `status TEXT NOT NULL DEFAULT 'approved'` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`<br>Indexes: `idx_reviews_user_created (user_id, created_at DESC)` @ `U:243`; `idx_reviews_product_lookup (product_handle, shopify_product_id, product_id, created_at DESC)` @ `U:244`; `idx_reviews_status_category (status, category_key, created_at DESC)` @ `U:245` | R `itmart24_admin/backend/src/services/userPortalUsers.service.ts:282`; W `user_portal/backend/src/modules/reviews/reviews.service.ts:1164`; R `user_portal/backend/src/modules/dashboard/dashboard.service.ts:8`; R `user_portal/backend/src/modules/reviews/reviews.service.ts:804`<br>ALTER anchors: `U:214–242` (29 statements) |
| `reward_point_rules` — Consumer rewards | `U:57`<br>`id UUID PRIMARY KEY`; `action_key TEXT NOT NULL UNIQUE`; `label TEXT NOT NULL`; `points INTEGER NOT NULL`; `is_active BOOLEAN NOT NULL DEFAULT TRUE` | `id UUID PRIMARY KEY`; `action_key TEXT NOT NULL UNIQUE`<br>No separate CREATE INDEX found in inspected definition modules | R `U:1204`; W `U:1204`; R `user_portal/backend/src/modules/rewards/rewards.service.ts:276` |
| `user_points_ledger` — Consumer rewards | `U:58`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `points INTEGER NOT NULL`; `action_key TEXT NOT NULL`; `source_type TEXT` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`<br>Indexes: `UNIQUE idx_user_points_source_unique (user_id, action_key, COALESCE(source_type, ''), COALESCE(source_id, ''))` @ `U:59` | R `user_portal/backend/src/modules/dashboard/dashboard.service.ts:10`; W `user_portal/backend/src/modules/rewards/rewards.service.ts:289`; R `user_portal/backend/src/modules/reviews/reviews.service.ts:1373`; R `user_portal/backend/src/modules/rewards/rewards.service.ts:162`<br>ALTER anchors: `U:251–255` (5 statements) |
| `reward_catalog` — Consumer rewards | `U:60`<br>`id UUID PRIMARY KEY`; `reward_name TEXT NOT NULL`; `required_points INTEGER NOT NULL`; `reward_type TEXT NOT NULL`; `duration_days INTEGER`; `status TEXT NOT NULL DEFAULT 'active'` | `id UUID PRIMARY KEY`<br>Indexes: `UNIQUE idx_reward_catalog_reward_name_unique (reward_name)` @ `U:61` | R `user_portal/backend/src/modules/rewards/rewards.service.ts:201`; W `U:1211`; W `user_portal/backend/src/modules/rewards/rewards.service.ts:111`<br>ALTER anchors: `U:256–258` (3 statements) |
| `reward_redemptions` — Consumer rewards | `U:62`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `reward_id UUID NOT NULL REFERENCES reward_catalog(id) ON DELETE CASCADE`; `points_spent INTEGER NOT NULL`; `status TEXT NOT NULL DEFAULT 'redeemed'` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `reward_id UUID NOT NULL REFERENCES reward_catalog(id) ON DELETE CASCADE`<br>No separate CREATE INDEX found in inspected definition modules | R `user_portal/backend/src/modules/rewards/rewards.service.ts:229`; W `user_portal/backend/src/modules/rewards/rewards.service.ts:615`<br>ALTER anchors: `U:259–260` (2 statements) |
| `support_tickets` — Consumer support | `U:63`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `ticket_number TEXT NOT NULL UNIQUE`; `subject TEXT NOT NULL`; `category TEXT NOT NULL`; `status TEXT NOT NULL DEFAULT 'open'`; `conversation_status TEXT NOT NULL DEFAULT 'awaiting_support'` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `ticket_number TEXT NOT NULL UNIQUE`<br>Indexes: `idx_support_tickets_user_updated (user_id, updated_at DESC)` @ `U:64`, `U:200`; `idx_support_tickets_user_status (user_id, status, updated_at DESC)` @ `U:65`, `U:201`; `UNIQUE idx_support_tickets_ticket_number (ticket_number)` @ `U:199`; `idx_support_tickets_auto_close (status, auto_close_at)` @ `U:202` | R `itmart24_admin/backend/src/services/adminSupport.service.ts:459`; W `itmart24_admin/backend/src/services/adminSupport.service.ts:617`; R `itmart24_admin/backend/src/services/userPortalUsers.service.ts:287`; W `U:195`; W `user_portal/backend/src/modules/support/support.service.ts:96`<br>ALTER anchors: `U:172–194` (23 statements) |
| `support_ticket_messages` — Consumer support | `U:66`<br>`id UUID PRIMARY KEY`; `ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE`; `sender_type TEXT NOT NULL`; `sender_id TEXT`; `message_type TEXT NOT NULL DEFAULT 'message'` | `id UUID PRIMARY KEY`; `ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE`<br>Indexes: `idx_support_ticket_messages_ticket_created (ticket_id, created_at ASC)` @ `U:67`, `U:209` | R `itmart24_admin/backend/src/services/adminSupport.service.ts:464`; W `itmart24_admin/backend/src/services/adminSupport.service.ts:602`; R `U:198`; W `user_portal/backend/src/modules/support/support.service.ts:89`; R `user_portal/backend/src/modules/support/support.service.ts:121`<br>ALTER anchors: `U:205–208` (4 statements) |
| `support_ticket_attachments` — Consumer support | `U:68`; `U:210` (repeated declarations; compare ALTER sequence)<br>`id UUID PRIMARY KEY`; `ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE`; `message_id UUID REFERENCES support_ticket_messages(id) ON DELETE CASCADE`; `uploaded_by_type TEXT NOT NULL`; `uploaded_by_id TEXT` | `id UUID PRIMARY KEY`; `ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE`; `message_id UUID REFERENCES support_ticket_messages(id) ON DELETE CASCADE`<br>Indexes: `idx_support_ticket_attachments_ticket_created (ticket_id, created_at DESC)` @ `U:69`, `U:211` | R `itmart24_admin/backend/src/services/adminSupport.service.ts:536`; W `user_portal/backend/src/modules/support/support.service.ts:63`; R `user_portal/backend/src/modules/support/support.service.ts:123` |
| `support_ticket_events` — Consumer support | `U:70`; `U:212` (repeated declarations; compare ALTER sequence)<br>`id UUID PRIMARY KEY`; `ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE`; `actor_type TEXT NOT NULL`; `actor_id TEXT`; `event_type TEXT NOT NULL` | `id UUID PRIMARY KEY`; `ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE`<br>Indexes: `idx_support_ticket_events_ticket_created (ticket_id, created_at DESC)` @ `U:71`, `U:213` | R `itmart24_admin/backend/src/services/adminSupport.service.ts:545`; W `itmart24_admin/backend/src/services/adminSupport.service.ts:634`; W `user_portal/backend/src/modules/support/support.service.ts:32`; R `user_portal/backend/src/modules/support/support.service.ts:122` |
| `user_subscription_plans` — Consumer service billing/access | `U:72`; `U:203`; `AP:354` (repeated declarations; compare ALTER sequence)<br>`id TEXT PRIMARY KEY`; `project_key TEXT NOT NULL DEFAULT 'user-portal'`; `name TEXT NOT NULL`; `slug TEXT NOT NULL`; `description TEXT NOT NULL DEFAULT ''` | `id TEXT PRIMARY KEY`<br>Indexes: `idx_user_subscription_plans_sort_order (sort_order ASC, created_at ASC)` @ `U:73`, `U:204`, `AP:369`; `UNIQUE idx_user_subscription_plans_project_slug (project_key, slug)` @ `U:281`, `AP:389`; `idx_user_subscription_plans_project_sort (project_key, sort_order ASC, created_at ASC)` @ `U:282`; `idx_user_subscription_plans_project_sort_order (project_key ASC, sort_order ASC, created_at ASC)` @ `AP:392` | R `AP:648`; W `AP:770`; W `U:1238`; R `user_portal/backend/src/modules/checkout/checkout.service.ts:634`; R `user_portal/backend/src/modules/project-analyzer/projectAnalyzerComparison.service.ts:368`<br>ALTER anchors: `U:261–277` (17 statements); `AP:372–382` (2 statements)<br>Compatibility-sensitive: `DROP CONSTRAINT IF EXISTS user_subscription_plans_slug_key`; `DROP CONSTRAINT user_subscription_plans_slug_key` |
| `user_ai_credit_transactions` — Consumer service billing/access | `U:74`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `transaction_type TEXT NOT NULL`; `amount INTEGER NOT NULL`; `balance_after INTEGER NOT NULL DEFAULT 0`; `metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`<br>Indexes: `idx_user_ai_credit_transactions_user_month (user_id, usage_month DESC, created_at DESC)` @ `U:75`; `idx_user_ai_credit_transactions_reference (reference_type, reference_id, created_at DESC)` @ `U:76` | R `user_portal/backend/src/modules/subscriptions/aiCredits.service.ts:56`; W `user_portal/backend/src/modules/subscriptions/aiCredits.service.ts:90` |
| `review_threads` — Consumer reviews/verification | `U:77`<br>`id UUID PRIMARY KEY`; `review_id UUID NOT NULL UNIQUE REFERENCES reviews(id) ON DELETE CASCADE`; `is_resolved BOOLEAN NOT NULL DEFAULT FALSE`; `created_at TIMESTAMP NOT NULL DEFAULT NOW()`; `updated_at TIMESTAMP NOT NULL DEFAULT NOW()` | `id UUID PRIMARY KEY`; `review_id UUID NOT NULL UNIQUE REFERENCES reviews(id) ON DELETE CASCADE`<br>No separate CREATE INDEX found in inspected definition modules | R `user_portal/backend/src/modules/reviews/reviews.service.ts:764`; W `user_portal/backend/src/modules/reviews/reviews.service.ts:1213`<br>ALTER anchors: `U:246–247` (2 statements) |
| `review_thread_messages` — Consumer reviews/verification | `U:78`<br>`id UUID PRIMARY KEY`; `thread_id UUID NOT NULL REFERENCES review_threads(id) ON DELETE CASCADE`; `sender_type TEXT NOT NULL`; `sender_id TEXT`; `message TEXT NOT NULL` | `id UUID PRIMARY KEY`; `thread_id UUID NOT NULL REFERENCES review_threads(id) ON DELETE CASCADE`<br>No separate CREATE INDEX found in inspected definition modules | R `user_portal/backend/src/modules/reviews/reviews.service.ts:777`; W `user_portal/backend/src/modules/reviews/reviews.service.ts:1589` |
| `review_useful_votes` — Consumer reviews/verification | `U:79`<br>`id UUID PRIMARY KEY`; `review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `created_at TIMESTAMP NOT NULL DEFAULT NOW()` | `id UUID PRIMARY KEY`; `review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `UNIQUE(review_id, user_id)`<br>No separate CREATE INDEX found in inspected definition modules | Direct SQL accessor not located; runtime use Unknown |
| `review_feedback_votes` — Consumer reviews/verification | `U:80`<br>`id UUID PRIMARY KEY`; `review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `vote_type TEXT NOT NULL`; `created_at TIMESTAMP NOT NULL DEFAULT NOW()` | `id UUID PRIMARY KEY`; `review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `UNIQUE(review_id, user_id)`<br>Indexes: `idx_review_feedback_votes_review (review_id, vote_type, created_at DESC)` @ `U:248`; `idx_review_feedback_votes_user (user_id, created_at DESC)` @ `U:249` | R `user_portal/backend/src/modules/reviews/reviews.service.ts:792`; W `user_portal/backend/src/modules/reviews/reviews.service.ts:1450` |
| `review_reports` — Consumer reviews/verification | `U:81`<br>`id UUID PRIMARY KEY`; `review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE`; `user_id UUID REFERENCES users(id) ON DELETE SET NULL`; `reason TEXT NOT NULL`; `details TEXT`; `status TEXT NOT NULL DEFAULT 'open'` | `id UUID PRIMARY KEY`; `review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE`; `user_id UUID REFERENCES users(id) ON DELETE SET NULL`<br>Indexes: `idx_review_reports_review (review_id, created_at DESC)` @ `U:250` | W `user_portal/backend/src/modules/reviews/reviews.service.ts:1552` |
| `user_project_analyses` — Consumer tools/projects | `U:82`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `project_name TEXT NOT NULL`; `project_url TEXT NOT NULL`; `normalized_url TEXT NOT NULL`; `status TEXT NOT NULL DEFAULT 'running'`; `report_json JSONB`; `raw_data_json JSONB` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`<br>Indexes: `idx_user_project_analyses_user_created (user_id, created_at DESC)` @ `U:83`, `U:548`; `idx_user_project_analyses_user_status (user_id, status, updated_at DESC)` @ `U:84`, `U:549` | R `AC:418`; W `user_portal/backend/src/modules/project-analyzer/projectAnalyzer.service.ts:975`; R `user_portal/backend/src/modules/dashboard/dashboard.service.ts:14`; R `user_portal/backend/src/modules/project-analyzer/inputAggregator.service.ts:100`; R `user_portal/backend/src/modules/project-analyzer/projectAnalyzer.service.ts:898`<br>ALTER anchors: `U:528–547` (20 statements) |
| `user_project_competitor_comparisons` — Consumer tools/projects | `U:85`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `project_id TEXT`; `project_name TEXT NOT NULL`; `project_url TEXT NOT NULL`; `competitors_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `status TEXT NOT NULL DEFAULT 'running'`; `report_json JSONB`; `raw_data_json JSONB` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`<br>Indexes: `idx_user_project_competitor_comparisons_user_created (user_id, created_at DESC)` @ `U:86`, `U:563`; `idx_user_project_competitor_comparisons_user_status (user_id, status, updated_at DESC)` @ `U:87`, `U:564` | R `user_portal/backend/src/modules/project-analyzer/inputAggregator.service.ts:127`; W `user_portal/backend/src/modules/project-analyzer/projectAnalyzerComparison.service.ts:1335`; R `user_portal/backend/src/modules/project-analyzer/projectAnalyzerComparison.service.ts:387`<br>ALTER anchors: `U:550–562` (13 statements) |
| `user_project_growth_advisor_reports` — Consumer tools/projects | `U:88`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `project_id TEXT`; `level_1_analysis_id TEXT`; `level_2_comparison_id TEXT`; `status TEXT NOT NULL DEFAULT 'running'`; `report_json JSONB`; `source_data_summary_json JSONB`; `raw_data_json JSONB` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`<br>Indexes: `idx_user_project_growth_advisor_reports_user_created (user_id, created_at DESC)` @ `U:89`, `U:585`; `idx_user_project_growth_advisor_reports_user_status (user_id, status, updated_at DESC)` @ `U:90`, `U:586` | R `AC:438`; W `user_portal/backend/src/modules/project-analyzer/projectGrowthAdvisor.service.ts:65`; R `user_portal/backend/src/modules/project-analyzer/projectGrowthAdvisor.service.ts:133`<br>ALTER anchors: `U:565–584` (20 statements) |
| `ai_visibility_projects` — Consumer tools/projects | `U:91`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `brand_name TEXT NOT NULL`; `website_url TEXT NOT NULL`; `category TEXT NOT NULL`; `brand_aliases_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `custom_prompts_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `main_products_services_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `preferred_markets_json JSONB NOT NULL DEFAULT '[]'::jsonb` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`<br>Indexes: `idx_ai_visibility_projects_user_updated (user_id, updated_at DESC)` @ `U:92` | R `user_portal/backend/src/modules/project-analyzer/aiVisibility.service.ts:258`; W `user_portal/backend/src/modules/project-analyzer/aiVisibility.service.ts:204`; R `user_portal/backend/src/modules/project-analyzer/inputAggregator.service.ts:162` |
| `ai_visibility_runs` — Consumer tools/projects | `U:93`<br>`id UUID PRIMARY KEY`; `project_id UUID NOT NULL REFERENCES ai_visibility_projects(id) ON DELETE CASCADE`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `status TEXT NOT NULL DEFAULT 'running'`; `overall_score INTEGER`; `metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb`; `report_json JSONB` | `id UUID PRIMARY KEY`; `project_id UUID NOT NULL REFERENCES ai_visibility_projects(id) ON DELETE CASCADE`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`<br>Indexes: `idx_ai_visibility_runs_user_created (user_id, created_at DESC)` @ `U:94`; `idx_ai_visibility_runs_project_created (project_id, created_at DESC)` @ `U:95` | R `user_portal/backend/src/modules/dashboard/dashboard.service.ts:20`; W `user_portal/backend/src/modules/project-analyzer/aiVisibility.service.ts:412`; R `user_portal/backend/src/modules/project-analyzer/aiVisibility.service.ts:915`; R `user_portal/backend/src/modules/project-analyzer/inputAggregator.service.ts:161` |
| `ai_visibility_competitors` — Consumer tools/projects | `U:96`<br>`id UUID PRIMARY KEY`; `project_id UUID NOT NULL REFERENCES ai_visibility_projects(id) ON DELETE CASCADE`; `competitor_url TEXT NOT NULL`; `competitor_name TEXT`; `created_at TIMESTAMP NOT NULL DEFAULT NOW()` | `id UUID PRIMARY KEY`; `project_id UUID NOT NULL REFERENCES ai_visibility_projects(id) ON DELETE CASCADE`<br>No separate CREATE INDEX found in inspected definition modules | R `user_portal/backend/src/modules/project-analyzer/aiVisibility.service.ts:958`; W `user_portal/backend/src/modules/project-analyzer/aiVisibility.service.ts:239` |
| `ai_visibility_queries` — Consumer tools/projects | `U:97`<br>`id UUID PRIMARY KEY`; `run_id UUID NOT NULL REFERENCES ai_visibility_runs(id) ON DELETE CASCADE`; `query_text TEXT NOT NULL`; `query_intent TEXT NOT NULL`; `engine_name TEXT NOT NULL` | `id UUID PRIMARY KEY`; `run_id UUID NOT NULL REFERENCES ai_visibility_runs(id) ON DELETE CASCADE`<br>No separate CREATE INDEX found in inspected definition modules | W `user_portal/backend/src/modules/project-analyzer/aiVisibility.service.ts:507` |
| `ai_visibility_results` — Consumer tools/projects | `U:98`<br>`id UUID PRIMARY KEY`; `run_id UUID NOT NULL REFERENCES ai_visibility_runs(id) ON DELETE CASCADE`; `query_id UUID NOT NULL REFERENCES ai_visibility_queries(id) ON DELETE CASCADE`; `engine_name TEXT NOT NULL`; `raw_answer TEXT`; `cited_domains_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `mentioned_brands_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `competitors_mentioned_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `status TEXT NOT NULL DEFAULT 'completed'` | `id UUID PRIMARY KEY`; `run_id UUID NOT NULL REFERENCES ai_visibility_runs(id) ON DELETE CASCADE`; `query_id UUID NOT NULL REFERENCES ai_visibility_queries(id) ON DELETE CASCADE`<br>No separate CREATE INDEX found in inspected definition modules | W `user_portal/backend/src/modules/project-analyzer/aiVisibility.service.ts:523` |
| `ai_visibility_readiness_checks` — Consumer tools/projects | `U:99`<br>`id UUID PRIMARY KEY`; `run_id UUID NOT NULL REFERENCES ai_visibility_runs(id) ON DELETE CASCADE`; `check_key TEXT NOT NULL`; `check_label TEXT NOT NULL`; `status TEXT NOT NULL` | `id UUID PRIMARY KEY`; `run_id UUID NOT NULL REFERENCES ai_visibility_runs(id) ON DELETE CASCADE`<br>No separate CREATE INDEX found in inspected definition modules | W `user_portal/backend/src/modules/project-analyzer/aiVisibility.service.ts:612` |
| `ai_visibility_recommendations` — Consumer tools/projects | `U:100`<br>`id UUID PRIMARY KEY`; `run_id UUID NOT NULL REFERENCES ai_visibility_runs(id) ON DELETE CASCADE`; `priority TEXT NOT NULL`; `issue TEXT NOT NULL`; `why_it_matters TEXT NOT NULL` | `id UUID PRIMARY KEY`; `run_id UUID NOT NULL REFERENCES ai_visibility_runs(id) ON DELETE CASCADE`<br>No separate CREATE INDEX found in inspected definition modules | W `user_portal/backend/src/modules/project-analyzer/aiVisibility.service.ts:681` |
| `ai_visibility_content_relevance` — Consumer tools/projects | `U:101`<br>`id UUID PRIMARY KEY`; `run_id UUID NOT NULL REFERENCES ai_visibility_runs(id) ON DELETE CASCADE`; `target_topic TEXT NOT NULL`; `query_text TEXT NOT NULL`; `best_matching_url TEXT NOT NULL`; `status TEXT NOT NULL` | `id UUID PRIMARY KEY`; `run_id UUID NOT NULL REFERENCES ai_visibility_runs(id) ON DELETE CASCADE`<br>No separate CREATE INDEX found in inspected definition modules | W `user_portal/backend/src/modules/project-analyzer/aiVisibility.service.ts:631` |
| `ai_visibility_monthly_usage` — Consumer tools/projects | `U:102`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `usage_month TEXT NOT NULL`; `plan_key TEXT NOT NULL`; `billing_interval TEXT` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `UNIQUE(user_id, usage_month)`<br>Indexes: `idx_ai_visibility_monthly_usage_user_month (user_id, usage_month DESC)` @ `U:103` | R `user_portal/backend/src/modules/project-analyzer/aiVisibilityCredits.service.ts:110`; W `user_portal/backend/src/modules/project-analyzer/aiVisibilityCredits.service.ts:125` |
| `ai_visibility_credit_usage` — Consumer tools/projects | `U:104`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `run_id UUID REFERENCES ai_visibility_runs(id) ON DELETE SET NULL`; `project_id UUID REFERENCES ai_visibility_projects(id) ON DELETE SET NULL`; `plan_key TEXT NOT NULL`; `providers_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `status TEXT NOT NULL DEFAULT 'consumed'`; `metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `run_id UUID REFERENCES ai_visibility_runs(id) ON DELETE SET NULL`; `project_id UUID REFERENCES ai_visibility_projects(id) ON DELETE SET NULL`<br>Indexes: `idx_ai_visibility_credit_usage_user_month (user_id, usage_month DESC, created_at DESC)` @ `U:105`; `idx_ai_visibility_credit_usage_run (run_id)` @ `U:106` | R `user_portal/backend/src/modules/project-analyzer/aiVisibilityCredits.service.ts:629`; W `user_portal/backend/src/modules/project-analyzer/aiVisibilityCredits.service.ts:532` |
| `user_projects` — Consumer tools/projects | `U:107`<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `project_name TEXT NOT NULL`; `project_kind TEXT NOT NULL DEFAULT 'idea'`; `project_summary TEXT NOT NULL`; `budget_amount NUMERIC(12,2)`; `draft_json JSONB NOT NULL DEFAULT '{}'::jsonb`; `recommendations_json JSONB NOT NULL DEFAULT '{}'::jsonb` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`<br>Indexes: `idx_user_projects_user_updated (user_id, updated_at DESC)` @ `U:108`, `U:619`; `idx_user_projects_user_kind (user_id, project_kind, updated_at DESC)` @ `U:109`, `U:620`; `idx_user_projects_user_archived (user_id, archived_at, updated_at DESC)` @ `U:621` | R `AC:410`; W `user_portal/backend/src/modules/my-projects/myProjects.service.ts:120`; R `user_portal/backend/src/modules/dashboard/dashboard.service.ts:13`; R `user_portal/backend/src/modules/my-projects/myProjects.service.ts:95`; R `user_portal/backend/src/modules/my-projects/myProjectsEntitlements.service.ts:117`<br>ALTER anchors: `U:587–618` (32 statements) |
| `user_plan_orders` — Consumer service billing/access | `U:110`; `U:676` (repeated declarations; compare ALTER sequence)<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `project_key TEXT NOT NULL DEFAULT 'user-portal'`; `plan_id TEXT NOT NULL`; `plan_name TEXT NOT NULL`; `subtotal_amount NUMERIC(12,2) NOT NULL DEFAULT 0`; `gst_amount NUMERIC(12,2) NOT NULL DEFAULT 0`; `total_amount NUMERIC(12,2) NOT NULL DEFAULT 0`; `amount_paid NUMERIC(12,2) NOT NULL`; `status TEXT NOT NULL DEFAULT 'created'` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`<br>Indexes: `idx_user_plan_orders_user_created (user_id, created_at DESC)` @ `U:111`, `U:677`; `idx_user_plan_orders_gateway (gateway, gateway_order_id)` @ `U:112`, `U:678`; `idx_user_plan_orders_project_user_created (project_key, user_id, created_at DESC)` @ `U:283` | R `itmart24_admin/backend/src/services/dashboard.service.ts:564`; W `user_portal/backend/src/modules/checkout/checkout.service.ts:875`; R `itmart24_admin/backend/src/services/notifications.service.ts:1318`; R `user_portal/backend/src/modules/checkout/checkout.service.ts:1050`; R `user_portal/backend/src/modules/guest-ai-analysis-paid/guestAiAnalysisPaid.service.ts:1821`<br>ALTER anchors: `U:278–675` (5 statements) |
| `user_one_time_report_plans` — Consumer service billing/access | `U:113`; `U:521`; `AO:267` (repeated declarations; compare ALTER sequence)<br>`id UUID PRIMARY KEY`; `tool_key TEXT NOT NULL`; `plan_key TEXT NOT NULL UNIQUE`; `display_name TEXT NOT NULL`; `fallback_price_usd NUMERIC(12,2) NOT NULL DEFAULT 0` | `id UUID PRIMARY KEY`; `plan_key TEXT NOT NULL UNIQUE`<br>Indexes: `idx_user_one_time_report_plans_tool_sort (tool_key, sort_order ASC, created_at ASC)` @ `U:114`, `U:523`, `AO:293` | R `AO:609`; W `AO:824`; W `U:1390`; R `user_portal/backend/src/modules/project-analyzer/oneTimeReport.service.ts:335`<br>ALTER anchors: `U:525–527` (3 statements); `AO:287–290` (2 statements)<br>Compatibility-sensitive: `ALTER COLUMN price_inr SET DEFAULT 0` |
| `user_one_time_report_orders` — Consumer service billing/access | `U:115`; `U:522` (repeated declarations; compare ALTER sequence)<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `tool_key TEXT NOT NULL`; `plan_key TEXT NOT NULL`; `checkout_order_id UUID NOT NULL UNIQUE REFERENCES user_plan_orders(id) ON DELETE CASCADE`; `payment_status TEXT NOT NULL DEFAULT 'created'`; `generation_status TEXT NOT NULL DEFAULT 'not_started'` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `checkout_order_id UUID NOT NULL UNIQUE REFERENCES user_plan_orders(id) ON DELETE CASCADE`<br>Indexes: `idx_user_one_time_report_orders_user_tool_created (user_id, tool_key, created_at DESC)` @ `U:116`, `U:524` | R `user_portal/backend/src/modules/project-analyzer/oneTimeReport.service.ts:382`; W `user_portal/backend/src/modules/project-analyzer/oneTimeReport.service.ts:495` |
| `user_plan_subscriptions` — Consumer service billing/access | `U:117`; `U:683` (repeated declarations; compare ALTER sequence)<br>`id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `order_id UUID REFERENCES user_plan_orders(id) ON DELETE SET NULL`; `project_key TEXT NOT NULL DEFAULT 'user-portal'`; `plan_id TEXT NOT NULL`; `subtotal_amount NUMERIC(12,2) NOT NULL DEFAULT 0`; `gst_amount NUMERIC(12,2) NOT NULL DEFAULT 0`; `total_amount NUMERIC(12,2) NOT NULL DEFAULT 0`; `amount_paid NUMERIC(12,2) NOT NULL`; `status TEXT NOT NULL DEFAULT 'active'`; `expires_at TIMESTAMP NOT NULL` | `id UUID PRIMARY KEY`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `order_id UUID REFERENCES user_plan_orders(id) ON DELETE SET NULL`<br>Indexes: `idx_user_plan_subscriptions_user_status (user_id, status, expires_at DESC)` @ `U:118`, `U:684`; `idx_user_plan_subscriptions_project_user_status (project_key, user_id, status, expires_at DESC)` @ `U:284` | R `itmart24_admin/backend/src/services/dashboard.service.ts:534`; W `AC:595`; R `AC:471`; R `user_portal/backend/src/modules/checkout/checkout.service.ts:1009`; W `user_portal/backend/src/modules/checkout/checkout.service.ts:1149`<br>ALTER anchors: `U:279–682` (5 statements) |
| `user_plan_access_overrides` — Consumer service billing/access | `U:119`; `U:685`; `AC:186` (repeated declarations; compare ALTER sequence)<br>`user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE`; `unlimited_access BOOLEAN NOT NULL DEFAULT FALSE`; `feature_limits JSONB NOT NULL DEFAULT '{}'::jsonb`; `updated_at TIMESTAMP NOT NULL DEFAULT NOW()` | `user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE`<br>No separate CREATE INDEX found in inspected definition modules | R `AC:488`; W `AC:567`; R `user_portal/backend/src/modules/subscriptions/b2bLeadZoneAccess.service.ts:191`; R `user_portal/backend/src/modules/subscriptions/subscriptionAccess.service.ts:519` |
| `user_plan_payment_transactions` — Consumer service billing/access | `U:120`; `U:686` (repeated declarations; compare ALTER sequence)<br>`id UUID PRIMARY KEY`; `order_id UUID NOT NULL REFERENCES user_plan_orders(id) ON DELETE CASCADE`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `project_key TEXT NOT NULL DEFAULT 'user-portal'`; `gateway TEXT NOT NULL`; `status TEXT NOT NULL`; `subtotal_amount NUMERIC(12,2) NOT NULL DEFAULT 0`; `gst_amount NUMERIC(12,2) NOT NULL DEFAULT 0`; `total_amount NUMERIC(12,2) NOT NULL DEFAULT 0` | `id UUID PRIMARY KEY`; `order_id UUID NOT NULL REFERENCES user_plan_orders(id) ON DELETE CASCADE`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`<br>Indexes: `idx_user_plan_payment_transactions_order_created (order_id, created_at DESC)` @ `U:121`, `U:687`; `idx_user_plan_payment_transactions_user_created (user_id, created_at DESC)` @ `U:122`, `U:688`; `idx_user_plan_payment_transactions_project_user_created (project_key, user_id, created_at DESC)` @ `U:285` | R `itmart24_admin/backend/src/services/notifications.service.ts:1317`; W `user_portal/backend/src/modules/checkout/checkout.service.ts:823`; W `user_portal/backend/src/modules/guest-ai-analysis-paid/guestAiAnalysisPaid.service.ts:1901`; W `user_portal/backend/src/modules/project-analyzer/oneTimeReport.service.ts:222`<br>ALTER anchors: `U:280` |
| `saved_comparison_items` — Consumer saved workspace | `U:155`<br>`id UUID PRIMARY KEY`; `comparison_id UUID NOT NULL REFERENCES saved_comparisons(id) ON DELETE CASCADE`; `product_id TEXT`; `shopify_product_id TEXT`; `product_name TEXT NOT NULL` | `id UUID PRIMARY KEY`; `comparison_id UUID NOT NULL REFERENCES saved_comparisons(id) ON DELETE CASCADE`<br>Indexes: `idx_saved_comparison_items_comparison (comparison_id, position)` @ `U:156` | R `user_portal/backend/src/modules/saved-comparisons/savedComparisons.service.ts:36`; W `user_portal/backend/src/modules/saved-comparisons/savedComparisons.service.ts:18` |
| `b2b_crm_validation_responses` — B2B consumer service | `U:286`<br>`id UUID PRIMARY KEY`; `public_id TEXT NOT NULL UNIQUE`; `intent_choice TEXT NOT NULL DEFAULT 'yes_use_it'`; `name TEXT NOT NULL`; `business_name TEXT NOT NULL` | `id UUID PRIMARY KEY`; `public_id TEXT NOT NULL UNIQUE`<br>Indexes: `idx_b2b_crm_validation_responses_created (created_at DESC)` @ `U:334`; `idx_b2b_crm_validation_responses_email_created (normalized_email, created_at DESC)` @ `U:335`; `idx_b2b_crm_validation_responses_mobile_created (normalized_mobile, created_at DESC)` @ `U:336` | R `user_portal/backend/src/modules/b2b-crm-validation/b2bCrmValidation.service.ts:725`; W `user_portal/backend/src/modules/b2b-crm-validation/b2bCrmValidation.service.ts:549`<br>ALTER anchors: `U:430–431` (2 statements) |
| `b2b_crm_early_reservations` — B2B consumer service | `U:337`<br>`id UUID PRIMARY KEY`; `public_id TEXT NOT NULL UNIQUE`; `validation_response_id UUID REFERENCES b2b_crm_validation_responses(id) ON DELETE SET NULL`; `email TEXT NOT NULL`; `normalized_email TEXT NOT NULL`; `reservation_status TEXT NOT NULL DEFAULT 'initiated'`; `offered_amount_paise INTEGER NOT NULL DEFAULT 0`; `payment_status TEXT NOT NULL DEFAULT 'not_started'`; `refund_status TEXT NOT NULL DEFAULT 'not_refunded'`; `hold_expires_at TIMESTAMP`; `subscription_activation_status TEXT NOT NULL DEFAULT 'not_activated'`; `subscription_expires_at TIMESTAMP` | `id UUID PRIMARY KEY`; `public_id TEXT NOT NULL UNIQUE`; `validation_response_id UUID REFERENCES b2b_crm_validation_responses(id) ON DELETE SET NULL`<br>Indexes: `idx_b2b_crm_early_reservations_created (created_at DESC)` @ `U:385`; `idx_b2b_crm_early_reservations_status_created (reservation_status, created_at DESC)` @ `U:386`; `idx_b2b_crm_early_reservations_email_created (normalized_email, created_at DESC)` @ `U:387`; `idx_b2b_crm_early_reservations_mobile_created (normalized_mobile, created_at DESC)` @ `U:388`; `UNIQUE idx_b2b_crm_early_reservations_provider_order_unique (provider_order_id)` @ `U:389`; `UNIQUE idx_b2b_crm_early_reservations_provider_payment_unique (provider_payment_id)` @ `U:390` | R `user_portal/backend/src/modules/b2b-crm-validation/b2bCrmValidation.service.ts:385`; W `user_portal/backend/src/modules/b2b-crm-validation/b2bCrmValidation.service.ts:739` |
| `b2b_crm_reservation_events` — B2B consumer service | `U:391`<br>`id UUID PRIMARY KEY`; `reservation_id UUID NOT NULL REFERENCES b2b_crm_early_reservations(id) ON DELETE CASCADE`; `event_type TEXT NOT NULL`; `event_status TEXT NOT NULL DEFAULT 'recorded'`; `provider_name TEXT` | `id UUID PRIMARY KEY`; `reservation_id UUID NOT NULL REFERENCES b2b_crm_early_reservations(id) ON DELETE CASCADE`<br>Indexes: `idx_b2b_crm_reservation_events_reservation_created (reservation_id, created_at DESC)` @ `U:403`; `UNIQUE idx_b2b_crm_reservation_events_event_key_unique (event_key)` @ `U:404` | W `user_portal/backend/src/modules/b2b-crm-validation/b2bCrmValidation.service.ts:351` |
| `b2b_crm_webhook_events` — B2B consumer service | `U:405`<br>`id UUID PRIMARY KEY`; `provider_name TEXT NOT NULL`; `event_key TEXT NOT NULL UNIQUE`; `event_type TEXT`; `processed_at TIMESTAMP NOT NULL DEFAULT NOW()` | `id UUID PRIMARY KEY`; `event_key TEXT NOT NULL UNIQUE`<br>No separate CREATE INDEX found in inspected definition modules | W `user_portal/backend/src/modules/b2b-crm-validation/b2bCrmValidation.service.ts:1071` |
| `b2b_crm_data_deletion_requests` — B2B consumer service | `U:413`<br>`id UUID PRIMARY KEY`; `public_id TEXT NOT NULL UNIQUE`; `email TEXT NOT NULL`; `normalized_email TEXT NOT NULL`; `mobile TEXT`; `status TEXT NOT NULL DEFAULT 'received'` | `id UUID PRIMARY KEY`; `public_id TEXT NOT NULL UNIQUE`<br>Indexes: `idx_b2b_crm_data_deletion_requests_email_created (normalized_email, created_at DESC)` @ `U:429` | W `user_portal/backend/src/modules/b2b-crm-validation/b2bCrmValidation.service.ts:1190` |
| `user_project_assessments` — Consumer tools/projects | `U:622`<br>`id UUID PRIMARY KEY`; `project_id UUID NOT NULL REFERENCES user_projects(id) ON DELETE CASCADE`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `assessment_type TEXT NOT NULL DEFAULT 'live'`; `trigger_source TEXT NOT NULL DEFAULT 'manual'`; `assessment_status TEXT NOT NULL DEFAULT 'pending'`; `findings_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `metrics_json JSONB NOT NULL DEFAULT '{}'::jsonb`; `health_scores_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `detected_technologies_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `assumptions_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `errors_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `recommendation_snapshot_json JSONB NOT NULL DEFAULT '{}'::jsonb`; `budget_snapshot_json JSONB NOT NULL DEFAULT '{}'::jsonb` | `id UUID PRIMARY KEY`; `project_id UUID NOT NULL REFERENCES user_projects(id) ON DELETE CASCADE`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`<br>Indexes: `idx_user_project_assessments_project_created (project_id, created_at DESC)` @ `U:623`; `idx_user_project_assessments_user_created (user_id, created_at DESC)` @ `U:624` | R `user_portal/backend/src/modules/my-projects/myProjects.service.ts:521`; W `user_portal/backend/src/modules/my-projects/myProjects.service.ts:702`; W `user_portal/backend/src/modules/my-projects/myProjectsMonitoring.service.ts:234` |
| `user_project_monitoring_configs` — Consumer tools/projects | `U:625`<br>`id UUID PRIMARY KEY`; `project_id UUID NOT NULL UNIQUE REFERENCES user_projects(id) ON DELETE CASCADE`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `enabled BOOLEAN NOT NULL DEFAULT FALSE`; `monitoring_status TEXT NOT NULL DEFAULT 'disabled'`; `ai_consent_user_id UUID REFERENCES users(id) ON DELETE SET NULL`; `alert_categories_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `last_run_status TEXT`; `lease_expires_at TIMESTAMP` | `id UUID PRIMARY KEY`; `project_id UUID NOT NULL UNIQUE REFERENCES user_projects(id) ON DELETE CASCADE`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `ai_consent_user_id UUID REFERENCES users(id) ON DELETE SET NULL`<br>Indexes: `idx_user_project_monitoring_configs_due (enabled, next_run_at ASC)` @ `U:643`; `idx_user_project_monitoring_configs_standard_due (enabled, next_standard_assessment_at ASC)` @ `U:644`; `idx_user_project_monitoring_configs_ai_due (enabled, next_ai_assessment_at ASC)` @ `U:645`; `idx_user_project_monitoring_configs_user_status (user_id, monitoring_status, updated_at DESC)` @ `U:646` | R `user_portal/backend/src/modules/my-projects/myProjects.service.ts:185`; W `user_portal/backend/src/modules/my-projects/myProjects.service.ts:451`; R `user_portal/backend/src/modules/my-projects/myProjectsEntitlements.service.ts:118`; R `user_portal/backend/src/modules/my-projects/myProjectsMonitoring.service.ts:24`; W `user_portal/backend/src/modules/my-projects/myProjectsMonitoring.service.ts:85`<br>ALTER anchors: `U:626–642` (17 statements) |
| `user_project_monitoring_runs` — Consumer tools/projects | `U:647`<br>`id UUID PRIMARY KEY`; `project_id UUID NOT NULL REFERENCES user_projects(id) ON DELETE CASCADE`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `monitoring_config_id UUID REFERENCES user_project_monitoring_configs(id) ON DELETE SET NULL`; `run_status TEXT NOT NULL DEFAULT 'queued'`; `assessment_status TEXT NOT NULL DEFAULT 'pending'`; `metrics_json JSONB NOT NULL DEFAULT '{}'::jsonb`; `findings_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `scores_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `detected_technologies_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `lease_expires_at TIMESTAMP` | `id UUID PRIMARY KEY`; `project_id UUID NOT NULL REFERENCES user_projects(id) ON DELETE CASCADE`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `monitoring_config_id UUID REFERENCES user_project_monitoring_configs(id) ON DELETE SET NULL`<br>Indexes: `idx_user_project_monitoring_runs_project_created (project_id, created_at DESC)` @ `U:659`; `UNIQUE idx_user_project_monitoring_runs_idempotency (idempotency_key)` @ `U:660` | R `user_portal/backend/src/modules/my-projects/myProjects.service.ts:746`; W `user_portal/backend/src/modules/my-projects/myProjectsMonitoring.service.ts:205`<br>ALTER anchors: `U:648–658` (11 statements) |
| `user_project_initiatives` — Consumer tools/projects | `U:661`<br>`id UUID PRIMARY KEY`; `project_id UUID NOT NULL REFERENCES user_projects(id) ON DELETE CASCADE`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`; `title TEXT NOT NULL`; `objective TEXT NOT NULL`; `status TEXT NOT NULL DEFAULT 'draft'`; `stages_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `components_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `dependencies_json JSONB NOT NULL DEFAULT '[]'::jsonb`; `budget_snapshot_json JSONB NOT NULL DEFAULT '{}'::jsonb`; `recommendation_snapshot_json JSONB NOT NULL DEFAULT '{}'::jsonb` | `id UUID PRIMARY KEY`; `project_id UUID NOT NULL REFERENCES user_projects(id) ON DELETE CASCADE`; `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`<br>Indexes: `idx_user_project_initiatives_project_updated (project_id, archived_at, updated_at DESC)` @ `U:670`; `idx_user_project_initiatives_user_status (user_id, status, archived_at, updated_at DESC)` @ `U:671` | R `user_portal/backend/src/modules/my-projects/myProjects.service.ts:88`; W `user_portal/backend/src/modules/my-projects/myProjects.service.ts:571`<br>ALTER anchors: `U:662–669` (8 statements) |
| `user_portal_health_checks` — Unregistered health-service persistence | `H:8`<br>`id SERIAL PRIMARY KEY`; `status VARCHAR(50) NOT NULL`; `message TEXT`; `created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP` | `id SERIAL PRIMARY KEY`<br>Indexes: `idx_user_portal_health_checks_created_at (created_at DESC)` @ `H:17` | W `H:33` |

## Section 11 — Authentication and authorization

**Source-verified** accepted token contracts:

| Application/path | Accepted authentication | Authorization / caveat |
|---|---|---|
| Admin editorial/body | `middleware/adminAuth.middleware.ts::requireAdminAuth` extracts Bearer token or query `accessToken`; `services/adminAuth.service.ts::getAdminProfile` resolves hashed opaque SQL session | Does not verify Firebase ID tokens or accept Firebase custom tokens as sessions. Normal lookup can initialize storage and delete expired sessions. |
| Admin Pros & Cons | Above plus `productEditorial.routes.ts::permissionsFor` | admin/superadmin/owner publish; editor edit/read; moderator read. Route wrapper enforces permission. |
| Admin body | Above session middleware only in body router | No separate per-action role matrix in inspected body router; do not copy Pros & Cons RBAC claims onto it. |
| Admin SEO preview | `requireAdminReadOnlyAuth` in `productSeoEditorial.routes.ts` | Uses read-only storage lookup; distinct from normal auth with cleanup/lazy initialization. |
| Admin generic products/vendors/User management | No universal authentication middleware in `app.ts`; inspected router chains lack the editorial guard | UI login/CORS is not backend authorization. Production gateway controls unknown. |
| Vendor protected handlers | `services/requestAuth.service.js::requireAuthenticatedVendor` → Firebase Admin `verifyIdToken`; UID must match explicit requested vendor when supplied | Handler-specific; not every Vendor route invokes it. |
| Vendor account creation/magic/OTP | Backend issues Firebase **custom token**; client uses `signInWithCustomToken`, then obtains Firebase **ID token** | Custom token is exchange material; middleware requires an ID token. Email/password client login is also implemented. |
| Vendor analytics | 60-second signed analytics JWT containing productId/vendorId; controller verifies via `SHOPIFY_API_SECRET` and checks claims | Public analytics intake contract, not vendor account authentication or a sales receipt |
| User protected routes | `middleware/auth.ts`: Bearer, configured session cookie, then query `token`; SQL hashed opaque session lookup | `routes/index.ts` applies requireAuth/activity logger; `requireAdmin` adds role check on User admin-report/B2B-admin groups |
| User public review data | Optional consumer authentication for product results | Public projection is not permission to edit |
| User→Vendor catalog | Server header `x-itmart24-internal-key` matched against `USER_PORTAL_MARKETPLACE_SHARED_SECRET` with timing-safe comparison | Missing configuration 503, missing key 401, mismatch 403 |
| Firebase Admin SDK | Configured service-account credentials | Distinct from browser auth, bypasses client Firestore rules; IAM/runtime credentials unknown |

User `auth.service.ts` uses bcrypt for passwords and random session tokens hashed by its crypto helper. Admin uses bcrypt and SHA-256 token hashes with `crypto.randomBytes(48)` sessions. Neither login contract is established as JWT-based. Cookies, opaque sessions, Firebase ID/custom tokens and analytics JWTs must not be substituted for one another.

CORS controls browser cross-origin response access; it is not authentication or proof of safe ownership enforcement. VPS location and environment variables do not establish encryption at rest, TLS correctness, least privilege or comprehensive security.

## Section 12 — API catalog

All paths below are **effective mounted paths**, **Source-verified**, and **not executed**. Hostnames/base URLs come from runtime configuration and are omitted. Business-critical route families are catalogued; this is not an inventory of every maintenance/export route.

### Mounts and response conventions

Admin: `itmart24_admin/backend/src/app.ts:37–64`. Vendor: `vendor_portal/backend/server.js:146–162`. User: `user_portal/backend/src/app.ts:51–67` + `routes/index.ts`. A service function is not an HTTP endpoint. Admin generally returns `{success,data/message}`, but plan routes sometimes return raw rows/arrays. User controllers call `utils/http.ts::sendSuccess` with data; errors use central error middleware. Source-supported User frontend callers are `frontend/src/services/auth.service.ts`, `reviews.service.ts`, `rewards.service.ts`, `checkout.service.ts`, using `api/client.ts` with configured base URL, credentials and session header. Vendor callers include `frontend/src/components/ClaimProduct.jsx:42`, `firebase/productService.js:190`, `services/subscription.service.js:261,334`, and payment components `RazorpayCheckout.jsx`/`PayPalCheckout.jsx`.

### Admin product and independent assessment contracts

| Method and effective path | Handler / authentication and authorization | Inputs → important outputs; storage/side effect; caller |
|---|---|---|
| POST `/api/admin/auth/login` | `routes/adminAuth.routes.ts` → `adminAuth.service.ts::signInAdmin`; credentials | email/password/rememberMe → session and user profile; SQL admin_sessions write; Admin sign-in UI |
| GET `/api/admin/auth/me` | Same router → getAdminProfile; Bearer opaque Admin session | → user/session profile; may lazy-init or expire session; Admin UI |
| POST `/api/products/:id/decision` | `routes/products.routes.ts:1315`; no router auth guard found | decision approve/reject → success/message; Firestore lifecycle/verification changes; Admin product review UI |
| POST `/api/products/:id/status` | `products.routes.ts:1376`; no router auth guard found | lifecycleStatus → status/sync result; Firestore + ordinary Shopify sync; Admin UI |
| PATCH `/api/products/:id` | `products.routes.ts:1777`; no router auth guard found | generic product fields → saved product; Firestore + broad synchronization where invoked; ProductDetailsModal |
| POST `/api/products/import/shopify` | `products.routes.ts:1661`; no router auth guard found | import action → progress/message; Shopify reads + Firestore import/log writes; Admin import UI |
| GET `/api/products/:id/pros-cons` | `productEditorial.routes.ts:27`; Admin session + read permission | → draft/published/proposals/job/remote/baselineToken/permissions; Firestore + Shopify read, **may persist initial snapshot**; ProsConsTab |
| PATCH `/api/products/:id/pros-cons/draft` | Same router; edit permission → saveEditorialDraft | draft pros/cons/evidence + expectedRevision → saved draft; transactional Firestore revision; ProsConsTab |
| POST `/api/products/:id/pros-cons/generate` | edit permission; enqueueGeneration; worker gate | requestId → 202 job; Firestore queue/budget writes; ProsConsTab |
| GET `/api/products/:id/pros-cons/jobs/:jobId` | read permission; getEditorialJob | → environment/product-scoped job summary; Firestore read; ProsConsTab polling |
| POST `/api/products/:id/pros-cons/proposals/:proposalId/accept` | edit permission; acceptEditorialGenerationProposal | expectedBaseRevision → new draft; Firestore acceptance/revision; ProsConsTab |
| POST `/api/products/:id/pros-cons/proposals/:proposalId/reject` | edit permission; rejectProposal | → success; Firestore proposal/history write; ProsConsTab |
| POST `/api/products/:id/pros-cons/publish` | publish permission; publishAssessment | expectedRevision/idempotencyKey/baselineToken/replaceExisting/allowSingleList → revision/message/alreadyPublished or wasDraft; Firestore attempt + Shopify metafield write/readback; ProsConsTab |
| POST `/api/products/:id/pros-cons/preview` | read permission; validateDraft/serializeForType | draft → serialized preview; not a publication; ProsConsTab |
| GET `/api/products/:id/pros-cons/history` | read permission; getEditorialHistory | afterId → history page; Firestore read; ProsConsTab |

**Additional source-verified Admin consumer contracts:** `GET /api/user-plans/public` (`userPortalPlans.routes.ts:47`) accepts optional countryCode/projectKey, returns projectKey/detectedCountryCode/plans with periods and country pricing, calls listUserPortalPlans through the configured User SQL pool and can initialize its schema. Its source-supported callers are User AccountPlansPage and GuestPlansPricingSection. `POST /api/user-plans`, `PUT /api/user-plans/:planId`, `DELETE /api/user-plans/:planId` and `POST /api/user-plans/seed/b2b-lead-zone` use create/update/delete/seed services; no router auth middleware is present. `GET /api/users/settings/public/header-account-icon` (`userSettings.routes.ts`) returns public settings for the theme; private GET/PUT `/api/users/settings/header-account-icon` require Admin authentication.

Exact Pros & Cons router is re-exported by `routes/productProsCons.routes.ts`; `app.ts` mounts that export under `/api/products`. There is no separate generic “approve editorial assessment” route in this router: saving verified review metadata and publishing with publish permission are the actual flow.

### Admin durable body contracts

Source: `routes/productEditorial.body.routes.ts`, service/store/domain of the same prefix. All require `requireAdminAuth`; no separate action-role check is shown. Current frontend supplies a status call only; mutation callers are not established in the UI.

| Method and effective path | Handler / request fields | Response and actual side effects |
|---|---|---|
| POST `/api/products/:id/body/draft` | createBodyDraft; bodyHtml, expectedRevision, optional shopifyProductId/handle/baseSourceFactsFingerprint, `product` object | data.draft; Firestore draft/root/history; validation and server hash |
| POST `/api/products/:id/body/approve` | approveBodyRevision; revision, expectedRevision, exact bodyHtml, Shopify numeric/GID/handle, optional fingerprints, product | data.ownership; Firestore approval/root/history; **this activates local ownership state**, not Shopify publication |
| POST `/api/products/:id/body/replace` | replaceBodyOwnership; approval fields plus expected current revision | data.ownership; replacement approval in Firestore |
| POST `/api/products/:id/body/publish` | publishApprovedBody; idempotencyKey, expectedRevision, replaceExisting, baselineToken, product | data revision/bodyHash/publicationAttemptId/state/message; attempts/leases/guard/ownership + field-scoped Shopify descriptionHtml mutation |
| POST `/api/products/:id/body/release` | releaseBodyOwnership; policy retainApproved/restoreVendorSource/requireReview | data.ownership; Firestore transition/history + release lease; restoreVendorSource fetches authoritative backend product |
| POST `/api/products/:id/body/rollback` | rollbackBody → rollbackBodyOwnership | data.ownership; Firestore metadata rollback; **does not restore Shopify HTML** |
| POST `/api/products/:id/body/review-required` | markBodyReviewRequired | data.ownership; Firestore state/history write |
| GET `/api/products/:id/body/ownership` | getBodyOwnership **then resolveBodySyncDecision with default acquireLease=true** | data ownership/omitBodyHtml/reason; **acquires coordination and sets root guard**; ProductDetailsModal caller |
| GET `/api/products/:id/body/sync-decision` | resolveBodySyncDecision with default acquisition | data decision; **writes lease/guard**; no direct application caller established |

These GETs do not invoke the returned lease/guard cleanup callbacks. “Read-only frontend status” describes the UI controls, not the handler's write behavior. The dedicated body routes do not publish SEO title/description, price, vendor metafields or a new Shopify product. Current unused baselineToken/replaceExisting and identity/confirmation limits are recorded in section 14.

### Vendor contracts

Source: `backend/server.js`, `routes/claimProduct.routes.js`, `auth.routes.js`, `subscription.routes.js`, `payment.routes.js`, `analytics.routes.js`, and corresponding controllers.

| Method and effective path | Handler / actual auth | Fields → response; source and side effect; caller |
|---|---|---|
| POST `/api/auth/register` | registerVendorAccount; registration rate limiter | account fields → uid/customToken; Firebase Auth + vendor_profile; Login registration UI |
| POST `/api/auth/forgot-password/request-otp` | requestForgotPasswordOtp; rate limiter | email → OTP delivery response; auth/reset service writes; Login |
| POST `/api/auth/forgot-password/verify-otp` | verifyForgotPasswordOtp; rate limiter | email/OTP/reset fields → verified reset response; service updates; Login |
| POST `/api/auth/magic-login/verify` | verifyMagicLogin; rate limiter | magic token → Firebase customToken; exchange in AuthAction/Login |
| POST `/api/products/claim-product` | claimProduct; **no Firebase-token check in inspected route/controller** | productId/vendorId → success/message; existing Firestore product ownership/lifecycle update; claim UI |
| POST `/api/products/:id/view-url` | requireAuthenticatedVendor + getProductViewUrl | product id + Firebase ID token/UID ownership → data view URL; may prepare preview data; Vendor product UI |
| POST `/api/products/:id/shopify-draft` | syncProductDraftToShopify; no route-level token guard found | id → data synchronization result; Firestore + Shopify writes; Vendor product workflow |
| POST `/api/products/:id/sync-shopify` | same service; no route-level token guard found | id → data result; broad sync, not scoped editorial publication |
| POST `/api/products/:id/sync-verification-metafields` | syncExistingProductVerificationMetafields; no route-level token guard found | id → data/skipped; field-specific verification metafields |
| GET `/api/subscriptions/active` | getActiveSubscriptionPlans | → active listing plan catalog; Firestore plan source; Vendor plans UI |
| POST `/api/subscriptions/create` | createSubscription; Firebase ID token, explicit vendor match | product/plan/payment-context fields → created subscription/order data; Firestore; Vendor subscription UI |
| POST `/api/subscriptions/activate` | activateSubscription; Firebase ID token + vendor match | subscription/vendor fields → activation result; payment/state validation in controller |
| POST `/api/subscriptions/renew` | renewSubscription; Firebase ID token + vendor match | subscription/vendor/plan context → renewal result; Firestore/billing effects |
| PATCH `/api/subscriptions/auto-renew` | setSubscriptionAutoRenew; Firebase ID token + vendor match | subscription/vendor/setting → result; Firestore recurring setting |
| POST `/api/payment/create-paypal-order` and `/api/payment/capture-paypal-order` | payment.controller createPayPalOrder/capturePayPalOrder; owned-subscription branches invoke Firebase ID verification | subscription/payment context or PayPal order → gateway order/capture; branch-dependent auth, not universal router auth |
| POST `/api/payment/create-razorpay-order` and `/api/payment/verify-razorpay-payment` | createRazorpayOrder/verifyRazorpayPayment; owned-subscription branches authenticate | order/payment/signature/context → gateway/verification result; Firestore payment/subscription effects |
| GET `/api/analytics/token` | generateAnalyticsToken; product lookup, no account-token middleware | productId/vendorId → 60-second analytics JWT |
| POST `/api/analytics/track`, `/api/analytics/batch` | trackEvent/trackEventBatch; rate limiter + controller JWT validation | event(s), productId/vendorId/token → tracking results; SQL events/aggregation; comparison browser asset |
| GET `/api/internal/marketplace-recommendations/catalog` | requireInternalMarketplaceAuth + getInternalMarketplaceCatalog | internal header → success/data.generatedAt/items; Firestore catalog; User marketplaceCatalogClient |

Several subscription read routes accept vendorId/invoiceId in the URL without a router-wide guard; authorization must be evaluated in the exact handler, not inferred from adjacent create/renew handlers. Payment context branches differ; this catalog deliberately does not promise identical authentication for every payment mode.

### User contracts

Source root `user_portal/backend/src/modules/`; all protected entries pass through `routes/index.ts` requireAuth and activity logger. User identity comes from session, not body userId.

| Method and effective path | Handler and auth | Request → response / storage / caller |
|---|---|---|
| POST `/api/auth/register` | auth.controller register, Zod credentials | fullName/email/password/phone → sessionToken/expiresAt/user; SQL user/preferences/session; RegisterPage |
| POST `/api/auth/login` | login → loginUser | email/password/rememberMe → sessionToken/expiresAt/user; SQL session; LoginPage |
| POST `/api/auth/login/request-otp`, `/api/auth/login/verify-otp` | requestLoginOtp/verifyLoginOtp | email, then OTP/rememberMe → delivery or session; SQL OTP/session; LoginPage |
| GET `/api/auth/me` | me; Bearer or cookie checked in controller | → current user; session lookup and public display-cookie update; AuthContext/theme |
| POST `/api/auth/logout` | logout; resolves session before deletion | → success; session deletion/cookie clear; UI |
| POST `/api/auth/change-password` | requireAuth + changePassword | password fields → result; password/session invalidation |
| POST `/api/auth/forgot-password`, `/api/auth/reset-password` | forgotPassword/resetPasswordAction | email or email/resetToken/newPassword → result; reset records/password/session changes |
| GET `/api/public-reviews/product` | reviews publicProductReviews; optional auth | productId/shopifyProductId/productHandle/productName/vendorName identity → approved reviews/summary; SQL; theme |
| GET `/api/public-reviews/catalog`, `/api/public-reviews/taxonomy`, `/api/public-reviews/collection-products` | catalog/taxonomy/collectionProducts; public | optional collectionHandle → product/taxonomy data; Shopify/catalog service; review UI |
| GET `/api/reviews/my` | reviews list; consumer auth | → user's SQL reviews; MyReviewsPage |
| POST `/api/reviews` | create → createReview; consumer auth | identity/vendorName/categoryKey/dimension ratings/title/body and optional status → saved review; reviews/threads/reward hooks; MyReviewsPage/theme mirror attempt |
| PUT `/api/reviews/:id`, DELETE same path | update/remove; current-user review ownership service | review payload or id → result; SQL update/delete and reward reversal where implemented |
| POST `/api/reviews/:id/vote`, `/api/reviews/:id/useful` | vote/useful; consumer auth | voteType where required → counters; SQL feedback/ledger hooks |
| POST `/api/reviews/:id/report` | report → reportReview; consumer auth | reason/details → report/counter result; SQL review_reports |
| GET `/api/reviews/:id/thread`, POST `/api/reviews/:id/thread/messages` | thread/addThreadMessage; consumer auth/ownership service | message for POST → thread/message; SQL |
| GET `/api/rewards/summary`, `/api/rewards/catalog`, `/api/rewards/ledger` | rewards summary/catalog/ledger; consumer auth | → balance/catalog/ledger; SQL, catalog/summary can seed/update reward catalog |
| POST `/api/rewards/redeem/:rewardId` | redeem → redeemReward; consumer auth | rewardId → redemption/access/credit result; SQL transaction |
| POST `/api/rewards/redeem-subscription` | redeemSubscription → redeemSubscriptionAccess; consumer auth | planKey=reward_starter, durationDays, pointsRequired checked against rules → redemption; SQL transaction |
| POST `/api/support/tickets` | support create; auth + attachment parser | subject/category/subcategory/priority/relatedProductId/message → ticket; SQL/files; SupportPage |
| GET `/api/checkout/summary`, `/api/checkout/transactions` | checkout summary/transactions; consumer auth | → plan/access or billing transactions; SQL; plans/Billing UI |
| POST `/api/checkout/create-order` | createOrder → createCheckoutOrder; consumer auth | planId/periodId/billingCountry/successUrl/cancelUrl → checkout order/gateway data; SQL + provider |
| POST `/api/checkout/verify-razorpay` | verifyRazorpay; consumer auth | checkoutOrderId/provider order/payment/signature → verification/activation; SQL + provider lookup |
| POST `/api/checkout/capture-paypal` | capturePayPal; consumer auth | checkoutOrderId/paypalOrderId → capture/activation; SQL + provider |
| POST `/api/checkout/cancel` | cancelCheckout; consumer auth | checkoutOrderId/reason → order status; SQL |
| GET `/api/checkout/invoices/:orderId/download` | downloadInvoice; consumer auth/order ownership | → PDF invoice for paid order; SQL/PDF generation |
| POST `/api/public/checkout/webhooks/razorpay`, `/api/public/checkout/webhooks/paypal` | paymentWebhook controller/service; raw body/signature verification, not consumer session | provider event/headers → reconciliation result; order/subscription/payment writes |
| POST `/api/public/checkout/webhooks/razorpay/b2b-crm-validation` | b2bCrmValidation controller; raw body webhook path registered before JSON | B2B reservation payment event; separate from catalog purchases |

No dedicated `/vendor-reviews`, mandatory `/reviews/:id/approve`, generic `/rewards/earn` or Firebase consumer token-exchange endpoint is established in these User routes. Reward earning occurs through services/hooks, not an invented public earn API.

Apparently read-only operations are not automatically safe to execute: Admin product assessment GET can persist a baseline; body GETs acquire coordination; normal session lookups can delete expired sessions/lazy-initialize; reward summary/catalog seeds records; protected User GETs log activity. User `/health` and `/api/health` are static in `app.ts`; the separate health service contains DDL/write logic but is not proof of reviews or other business functionality.


## Section 13 — Product lifecycle

### Identifiers and imported products

**Source-verified:** Firestore document ID, vendor UID, Shopify numeric ID, Shopify product GID and handle are different identifiers. Editorial paths use the existing Firestore product document ID. Do not infer that a numeric Shopify ID is always a Firestore document ID.

The body approval/store resolution reads `shopify.identifiers.productId` before `shopify.productId`, then `shopifyProductId`. The strict Admin helper `validateNoCreateExistingTarget` detects conflicting representations, rejects wrong-type GIDs and refuses creation when allowCreate=false. **Current-source limitation:** that helper is imported but not called by `shopifyProductSync.ts`; its ordinary sync currently selects `normalizedProduct.shopify.productId` before `identifiers.productId`. Vendor's `resolveShopifyIdFromProduct` checks conflicting IDs but can parse a wrong-resource GID by numeric tail. Do not describe the strict helper's checks as universal enforcement.

~~~mermaid
flowchart TB
  Doc["Existing Firestore products document"] --> ID["Document ID retained for editorial paths"]
  Doc --> Body["Body approval resolver"]
  Body --> Preferred["identifiers.productId then shopify.productId then root shopifyProductId"]
  Doc --> Generic["Ordinary Admin sync"]
  Generic --> Other["shopify.productId before identifiers.productId"]
  Strict["Strict Admin validation helper"] -.-> Limit["Defined but not invoked by ordinary sync"]
  Preferred --> GID["Shopify Product numeric ID and GID"]
  Other --> GID
~~~

**Source-verified:** `syncProductWithShopify` has `allowCreate` default true; its missing-target create branch rejects when explicitly false. The field-scoped body publication callback only uses a stored approved Shopify product ID with `productUpdate`, and has no create mutation. These are separate protections; “no create” must be scoped to the actual caller/options. Vendor ordinary sync supports legitimate new product creation when no ID resolves.

### Listing, claiming and approval

**Owner-confirmed rule:** legitimate vendors may claim existing owner-listed products through approval; preserve resource identity, historical analytics/reviews, approved independent Pros & Cons and protected body. Commercial/source data management and independent editorial ownership are distinct.

**Source-verified:** Vendor `claimProductController.js` loads the existing `products/{productId}`, rejects already-claimed cases, writes vendorId/source, `ownership.claimed=true`, claimedBy/claimedAt and lifecycleStatus=pending; it initializes missing vendor/source and link-verification data from imported Shopify fields. It does not recreate the product or write productEditorial. Admin `POST /api/products/:id/decision` sets active/rejected lifecycle and verification metadata; `/:id/status` separately controls synchronization/publication status.

~~~mermaid
flowchart LR
  Existing["Existing owner-listed product identity"] --> Claim["Vendor claim request"]
  Claim --> Pending["Same Firestore document: claimant assigned and pending"]
  Pending --> Admin["Admin product decision"]
  Admin --> Active["Approved active lifecycle"]
  Admin --> Rejected["Rejected lifecycle"]
  Pending -.-> Editorial["Separate productEditorial document retained"]
  Existing -.-> History["Existing Shopify linkage and historical relations"]
~~~

**Source/business conflict:** claim handler assigns claimant ownership before Admin approval and accepts body vendorId without the inspected Firebase ID-token guard; the Admin decision handler has no equivalent route-level auth. The intended approval policy is owner-confirmed, but a fully authenticated approval-before-transfer guarantee is not established by this code. No code correction or authorization testing was performed.

There is no verified storefront purchase phase. The supported business lifecycle is discover → compare/research → follow provider/referral or participate → vendor listing/claim/review → approved catalog visibility and measurement. Subscription payment is for platform participation/services, separate from a visitor buying a catalog product.

## Section 14 — Business workflows

### Independent editorial Pros & Cons

**Source-verified:** existing implementation is `productEditorial.domain.ts`, `.store.ts`, `.research.ts`, `.worker.ts`, `.publish.ts`, `.shopify.ts`, `productProsConsAi.service.ts`, `routes/productEditorial.routes.ts`, and `frontend/src/pages/Products/ProsConsTab.tsx`.

1. Existing product facts/official links feed bounded evidence collection and AI proposal generation. Proposals start with `evidenceStatus=needs_verification`; generated content is not approved simply because a model returned it.
2. Proposal acceptance creates a draft against expected base revision and product input fingerprint. Evidence edits/stale source facts reset verification metadata where implemented.
3. Authorized editors review individual points and evidence; `publishable` validates the reviewed content. Admin/superadmin/owner publish permission is checked by the router.
4. `publishAssessment` requires exact saved revision, current fact fingerprint and a freshly read Shopify metafield baseline token. Existing nonempty content requires replacement confirmation.
5. `writeShopifyAttempt` uses `metafieldsSet` for **only** `custom.pros_cons`, preserving the existing supported type and using `compareDigest`. Readback must match serialized payload and type.
6. Firestore attempts/history/published snapshot retain the outcome. An uncertain assessment attempt is reconciled through original-attempt readback logic, not a new blind write.

~~~mermaid
flowchart LR
  Facts["Product facts and evidence"] --> Proposal["AI or manual proposal"]
  Proposal --> Draft["Reviewed revision and verified points"]
  Draft --> Permission["Admin publication permission"]
  Permission --> Baseline["Fresh pros_cons baseline and compareDigest"]
  Baseline --> Write["Scoped metafieldsSet"]
  Write --> Readback["Exact type and content readback"]
  Readback --> Published["Firestore published snapshot"]
~~~

**Actual preservation mechanism:** ordinary Admin and Vendor metafield payloads enumerate vendor-managed feature/pricing/link/verification fields and do **not** write `custom.pros_cons` (Admin `shopifyProductSync.ts`; Vendor `shopifyProductSync.service.js::setProductMetafields`). This is not protection supplied by body ownership states. The specific publisher has its own baseline/digest/attempt protocol.

Vendor Add/EditProductModal and productService do not provide independent Pros & Cons controls; source sync does not map vendor text into that metafield. Local Firestore rules do not implement broad field-level vendor protection, so UI/writer restrictions must not be described as universal access enforcement. Owner confirms vendor-listed products currently lack independent Pros & Cons. Genuine customer review `pros`/`cons` fields are personal review content, not independent editorial assessments.

**Legacy content:** theme collapsible-tab text can supply a Pros & Cons fallback when the metafield is empty. Older Admin `productProsConsPublish.service.ts` exists; the mounted router uses `productEditorial.publish.ts`, so an old helper's presence does not establish an additional HTTP publication path.

### Durable editorial body: schema and exact states

**Source-verified:** `productEditorial.body.domain.ts:7–103,309–338` and the store/service. **Existing accepted verification evidence:** Phase 4C.2B locally accepted, not production activation.

| State category | Exact source values / condition |
|---|---|
| Ownership vocabulary | unowned, draft, approved, publicationPending, publicationConfirmed, publicationFailed, publicationUncertain, replacementPending, rollbackPending, reviewRequired |
| Protective vocabulary | approved, publicationPending, publicationConfirmed, publicationUncertain, reviewRequired |
| Admin protective predicate | Protective state **and non-null bodyHash and bodyHtml** |
| Vendor protective predicate | Protective state **and non-null bodyHash**; does not require bodyHtml |
| Attempt states | pending, succeeded, failed, uncertain, conflict |
| Material source review status | none, pending, reviewed, rejected |
| Lease modes | sync, publish, replace, rollback, release |

Declared states do not prove every transition is implemented. Do not substitute generic “draft/reviewed/published” approval enums.

**HTML/hash contract:** `bodyHashContent` delegates to `productEditorial.domain.ts::hashContent`, implemented with Node `crypto.createHash("sha256").update(value).digest("hex")`. DOMPurify validates safety; it does not calculate hashes. Accepted canonical HTML means the exact reviewed string bytes used for approval, hash and publication; there is no browser-DOM reserialization or silent HTML normalization after approval. Object fingerprinting sorts object keys recursively; this is distinct from HTML canonicalization.

`validateBodyHtml/unsafeBodyHtml` applies the established isomorphic-dompurify allowlist and rejects removed unsafe elements/attributes, unsafe schemes and active content rather than silently rewriting approved content. Body draft/store approval compare hashes/fingerprints where implemented. Current route/service validator wiring has limits below; exported validators alone are not universal enforcement.

**Source fact fingerprint:** product name, category, source description, features, integrations and bounded official links; canonical object serialization then SHA-256. Pricing-only changes are outside this fingerprint. `detectMaterialSourceChange` is a helper and is not wired into an automatic update/sync workflow. `/body/review-required` exists for explicit Admin action. A generic product update does not automatically create a body revision.

~~~mermaid
flowchart TB
  Product["Firestore product identity"] --> Draft["bodyDraft/current: HTML, revision and hashes"]
  Draft --> Approval["Explicit approved revision"]
  Approval --> Owned["bodyApproved/current"]
  Owned --> Attempt["bodyAttempts with idempotency key"]
  Attempt --> Coordination["Per-product lease and persistent root guard"]
  Coordination --> Scoped["Shopify productUpdate descriptionHtml"]
  Scoped --> Confirmed["Confirmed attempt and stored response"]
  Scoped --> Uncertain["publicationUncertain and unresolved protection"]
  Owned --> Release["Explicit release policy"]
  Release --> Keep["retainApproved or requireReview retain protection"]
  Release --> Vendor["restoreVendorSource after backend source validation"]
~~~

### Leases, persistent guards and routine synchronization

**Source-verified:** both writers acquire a per-product lease before making the body omission decision. The main lease TTL is **300,000 ms (five minutes)**; a different nonexpired holder conflicts. Admin also has renewal, and an expired holder cannot renew. `claimBodyAttempt` uses a separate **90-second attempt execution claim**; it is not the five-minute coordination lease.

`bodyWriteGuard` is persistent Firestore root data with no lease-TTL deletion. `resolveBodyWriteGuard` requires a matching holder and records active=false/resolvedAt. It is intended to protect unresolved in-flight writes after lease expiry. Its existence is not proof all operations enforce it: see current-source discrepancies below.

Ordinary sync calls the ownership decision before payload building; protective ownership omits `body_html` so other catalog/vendor fields can continue. The default mapper includes vendor source description otherwise, using `vendor.basic.description` through normalized input with legacy `basic` fallback. Ownership read/unavailability aborts ordinary sync in the inspected caller. Helpers returning an unavailable reason do not themselves constitute a successful protected write.

~~~mermaid
flowchart LR
  Start["Ordinary product sync"] --> Lease["Acquire per-product lease"]
  Lease --> Decision["Read body ownership"]
  Decision -->|"Protective predicate true"| Omit["Omit body_html"]
  Decision -->|"Confirmed unowned"| Include["Map vendor source body_html"]
  Decision -->|"Read failure"| Abort["Abort caller"]
  Omit --> Write["Ordinary Shopify product and metafield sync"]
  Include --> Write
  Write --> Cleanup["Current finally callbacks clear coordination"]
  Cleanup -.-> Caveat["Cleanup is not confirmed external-write reconciliation"]
~~~

### Scoped publication, uncertainty and recovery

`POST /api/products/:id/body/publish` invokes `publishApprovedBody`; its HTTP callback sends a GraphQL `productUpdate` containing only the linked product GID and approved `descriptionHtml`. It is separate from `syncProductWithShopify` and `syncProductDraftToShopify`. The mutation does not publish SEO metadata, prices, vendor flags or independent Pros & Cons.

The service binds expected revision/hash and idempotency key to a stored serialized attempt. A previously succeeded attempt returns its saved result when the preconditions permit reaching that branch. The callback confirms exact returned descriptionHtml equality. Unconfirmed response/hash mismatch sets `publicationUncertain` and `publicationStatus=uncertain`; the intent and accepted policy are to retain protection until reconciliation. **Never describe an uncertain write as safe to retry with a new key.** A dedicated body reconciliation/recovery HTTP endpoint is not established; authorized recovery must first establish the remote outcome and preserve attempt/guard history.

**Residual Shopify limitation (Concern C):** there is no native compare-and-swap for product descriptionHtml in this implementation. External native Shopify writers and already-dispatched requests can race after a check. This differs from the Pros & Cons metafield's compareDigest. Fresh readback and separately authorized reconciliation remain necessary; source coordination cannot guarantee all external writers cooperate.

### Ownership release and rollback

**Source-verified:** `productEditorial.body.service.ts::releaseBodyOwnership` acquires a release lease and checks unresolved publication status. Store release currently requires state **approved** and no activeBodyPublication; other protective states are not all releasable through this store branch.

| Policy | Exact implemented meaning |
|---|---|
| retainApproved | Keep approved state, bodyHtml/hash/revision; clear approver accountability and publication metadata; audit release reference/history. This does not unprotect the body. |
| restoreVendorSource | Service fetches `products/{adminDocumentId}` through the backend and requires a nonempty `vendor.basic.description` or legacy `basic.description`. Missing record/read failure/source rejects. Store marks unowned and clears body ownership fields; a subsequent ordinary sync may restore vendor body. It does not itself write Shopify. |
| requireReview | Keep body content/hash, transition to reviewRequired and pending review status; preserve protective intent. |

**Concern A:** authoritative backend source retrieval is implemented and **accepted locally**. Client-provided product/source text is not the authority for restoreVendorSource.

**Concern B:** `rollbackBodyOwnership` requires existing approved ownership and rollbackReference, rejects active publication, preserves current bodyHtml and rejects a historical body hash inconsistent with those bytes **before writing**. It restores selected ownership state/revision/hash fields and audits. This is implemented and **accepted locally**; it is not a complete Shopify content rollback. Any restoration of remote HTML is a separate authorized, identity/baseline/readback-controlled operation.

No automatic ownership release is permitted to make application rollback convenient.

### Current-source discrepancies from stronger historical contract statements

These are **Source-verified limits from focused contract reading**, not a new application audit or test cycle. The retained local acceptance in section 28 is preserved as historical acceptance. Current source must not be described as implementing a stronger guarantee than it contains.

| Contract area | Current source evidence and exact limitation |
|---|---|
| Status GET purity | `productEditorial.body.routes.ts` GET ownership/sync-decision call resolveBodySyncDecision with acquireLease default true; acquire lease and set guard; do not clean up callbacks. UI is read-only, handler is not. |
| Guard enforcement after expiry | Admin/Vendor beginBodyLease check lease holder/expiry, not root guard. resolveBodySyncDecision then sets/overwrites a guard; publication explicitly checks guard after acquiring its lease. Store approval/rollback do not universally check that guard. Routine holders are reused (Admin sync-0, Vendor sync-vendor), and lease conflict checks only reject different holders; this is not proof of serialization between all overlapping routine operations. Persistent storage alone is not a universal unresolved-write lock. |
| Ordinary sync guard resolution | Both sync writers call coordination cleanup in finally; no separate body readback/reconciliation gates that cleanup. An exception/timeout cannot be equated with a confirmed remote outcome. |
| Malformed Vendor ownership | Vendor getBodyOwnership returns null for nonobject/unknown-state data, so malformed ownership can become an unowned decision; Admin validates and reports unavailability through its caller. Do not claim universal fail-closed malformed-record behavior. |
| Successful body publication persistence | `finishBodyAttempt` constructs publicationConfirmed ownership with bodyHtml=null, empty GID/handle and other cleared metadata. Admin getBodyOwnership validates GID/handle; Admin protection also needs HTML while Vendor needs hash only. Therefore confirmed-state equivalence across writers is not established by this code. |
| Holder identity at cleanup | Publication creates guard/lease with publish-actor holder, but successful cleanup passes the random attempt claim owner; catch paths use system. Store cleanup matches holder. Do not promise cleanup always clears the intended record. |
| Body baseline/readback | Route accepts baselineToken/replaceExisting; current publish service does not use them to read/check a fresh description baseline, and attempt baseline is null. Callback compares mutation response HTML; it does not issue an independent subsequent Shopify GET or compute returned HTML hash. Do not copy the stronger Pros & Cons baseline/readback flow into this body API. |
| Identity enforcement | Strict Admin helper is not invoked by ordinary sync; Admin sync precedence differs; Vendor resolver can reduce a wrong-type GID to numeric tail. Body store checks linked numeric identity but does not universally apply strict conflict checking. |
| Draft/approval validation boundary | Body route passes request `product` into draft/approval service; store re-reads product for existence/numeric linkage. createBodyDraft calls HTML validator; approveBodyRevision hashes supplied body and store compares a draft **if present**. Exported validateBodyApproval is not invoked on that service/store path. No universal “every approval requires a validated persisted draft and only authoritative source facts” assertion is made. |
| Activation coordination | Store approval uses transactions and active-publication checks but does not acquire/check the per-product bodyLease in that transaction. Lease-before-sync logic alone is not proof every activation race is prevented. |
| Recovery/rollback | No body reconciliation endpoint or complete remote rollback procedure is established. Metadata rollback can safely reject an inconsistent snapshot; it must not manufacture matching historical state. |

These limitations preclude treating historical acceptance as production writer compatibility or authorization. No fix, new tests, deployment or ownership activation is included in this documentation assignment.

### Vendor subscription and consumer paid-service lifecycle

**Source-verified:** Vendor subscription controller validates vendor identity on protected create/activate/renew paths and uses Firestore plan/subscription/invoice records; recurring payment service and server crons support renewal/expiry/downgrade behavior. Consumer checkout uses SQL plans/orders/payment transactions/subscriptions, provider verification and reward-limited access as separate paths.

~~~mermaid
flowchart TB
  Vendor["Vendor selects listing plan"] --> VS["Firestore subscription and payment context"]
  VS --> Gateway["PayPal or Razorpay capability"]
  Gateway --> Verify["Provider verification or capture"]
  Verify --> Listing["Subscription and invoice updates"]
  Listing --> Renew["Configured recurring and expiry jobs"]
  Consumer["Consumer selects tool or service plan"] --> US["SQL user plan order"]
  US --> CG["Consumer provider checkout and verification"]
  CG --> Access["SQL subscription and access"]
  Verify -.-> Revenue["Actual verified revenue requires reconciled receipts"]
  CG -.-> Revenue
~~~

## Section 15 — External services

| Service | Established role | Evidence / limitation |
|---|---|---|
| Shopify | Hosted catalog/theme and Admin REST/GraphQL synchronization/publication | Source-verified: Admin shopifyHttp/sync/editorial Shopify modules; Vendor shopifyProductSync service. API support/version at production runtime unknown. |
| Firebase | Vendor authentication and Firestore product/vendor/editorial records; storage integrations where called | Owner-confirmed production Admin/Vendor project; source config requires credentials; client rules do not constrain Admin SDK. |
| PostgreSQL | Operational analytics, Admin auth/CRM/blog and consumer accounts/reviews/rewards/plans/tools | Source-verified SQL modules; sharing boundaries in section 10 |
| PayPal / Razorpay | Vendor listing billing and consumer service/plan payment capabilities | Named payment and checkout services; successful production settlement/revenue unknown |
| AI/research providers | Existing Admin Pros & Cons generation/evidence and User analysis services | Source-verified worker/service calls; provider configuration or source presence does not prove successful runtime delivery; no calls executed |
| SMTP/IMAP/web push | Transactional and CRM email, inbox and Admin notification capabilities | Source-verified mail/notification modules; delivery, sender reputation and push subscription state unverified |
| GA4 / Clarity | Storefront/portal analytics integration and historical observations | Retained provider evidence; current delivery and business attribution require dated verification |
| Search Console / Bing / performance tools | Read-only SEO evidence through established local MCP integrations | Existing accepted verification evidence: permanent tool registry/guides. No provider requests made here. |
| SerpApi | Optional bounded live SERP research | No request attempted; no quota/credit claim. Existing 250-search ceiling and explicit bulk authorization safeguards remain. |

External service links are evidence/data, not authorization to execute mutations. No secret values belong in Project Sources.

## Section 16 — Email and notification architecture

**Source-verified:** Vendor `backend/services/mail.service.js`, `emailOtpAuth.service.js`, `subscriptionPaymentEmail.service.js`, `transactionalEmail.template.js` support account OTP, billing and templated mail. `services/notificationWatcher.service.js` watches domain events when enabled. Exact production delivery is **Unknown**.

Admin `backend/src/services/notifications.service.ts`, `adminAuth.service.ts`, `auth.service.ts`, CRM/email service modules and `routes/adminEmail.routes.ts` use SQL admin sessions, notification events/recipients/preferences/push subscription data and email-account/activity/CRM tables. `server.ts` starts the notification sync loop after analytics PostgreSQL initialization. SMTP credentials and mailbox tokens are confidential; an email_accounts row is not proof of an authenticated live mailbox.

User `modules/auth/auth.service.ts` uses account OTP/reset email service hooks; `modules/notifications` stores consumer notifications in SQL. Reward award functions create consumer notifications. Support threads/messages, notification records and email delivery are different artifacts and must not be conflated. No email was sent by this repair.

## Section 17 — Analytics and tracking

**Source-verified:** theme comparison analytics client in `assets/itmart-compare.js` obtains a short-lived product/vendor analytics token from Vendor, then emits tracking payloads. Vendor `analytics.controller.js::validateAnalyticsToken/processAnalyticsPayload` verifies that JWT using `SHOPIFY_API_SECRET`; SQL services write event/summary/breakdown/session data. `SHOPIFY_ANALYTICS_SECRET` and the similarly named theme setting are not readers in that current path.

~~~mermaid
flowchart LR
  Browser["Theme comparison interaction"] --> Token["Vendor analytics token endpoint"]
  Token --> JWT["60-second product and vendor JWT"]
  JWT --> Track["Track or batch validation"]
  Track --> Events["SQL analytics events and aggregates"]
  Browser --> GA["Separate GA4 collection"]
  Browser --> Clarity["Consent-controlled Clarity integration"]
  Events --> Reports["Vendor and Admin reporting"]
  Reports -.-> Limit["Clicks, engagement and analytics purchase labels are not verified sales"]
~~~

User public visitor/guest tracking routes and activity logger persist separate SQL data; Admin has visitor/download and analytics reporting tables; shared names are not proof of shared live relations. Browser diagnostics can themselves generate collection events; existing isolation/privacy acceptance gaps remain.

**Historical production evidence:** prior GA4 storefront delivery was observed, but purchase, referral, registration, revenue attribution and cross-domain interpretation remain unresolved. Search Console query rows are not the complete demand universe. Historical missing rows are not zero demand. Existing accepted SEO measurements retain their observation dates and aggregation definitions; this repair does not refresh them or infer current rankings.

## Section 18 — Background workers and scheduled jobs

**Source-verified** startup behavior; actual production enablement is **Unknown**.

| Application | Startup / scheduler | Gate and effects |
|---|---|---|
| Admin editorial | `server.ts:30–33` → `productEditorialWorker.service.ts` re-export → `productEditorial.worker.ts::startEditorialWorker` | workerAvailable requires PROS_CONS_WORKER_ENABLED and matching PROS_CONS_FIREBASE_PROJECT_ID/FIREBASE_PROJECT_ID; polling about 15 seconds, job heartbeat 45 seconds. Queues/generates proposals, does not auto-publish. |
| Admin automatic new submissions | `productEditorial.worker.ts::reconcileNewSubmissions` | PROS_CONS_AUTO_PREPARE_ENABLED; durable checkpoint, bounded new-product scan; existing catalog is not automatically backfilled |
| Admin operations | `server.ts` → startNotificationsSyncLoop/startBlogJobScheduler after SQL initialization | SQL/notifications/blog actions possible; process startup is not a read-only health check |
| Admin plan seed | `server.ts:36–54` → seedB2BLeadZonePlans | Runs unless SEED_B2B_LEAD_ZONE_PLANS_ON_STARTUP is false; SQL data writes independent of body ownership |
| Vendor insights | `server.js` → startAIInsightsCron | ENABLE_AI_INSIGHTS_CRON defaults to production state; cron 02:00 daily and 03:00 Monday in aiInsightsCron.service.js; deployed timezone unknown |
| Vendor billing | `server.js:212+` | ENABLE_SUBSCRIPTION_CRONS defaults production; cron 00:30 calls auto-renew then expiry; may call billing/Shopify services |
| Vendor notifications | `server.js` → startNotificationWatchers | ENABLE_NOTIFICATION_WATCHERS defaults production |
| User project monitoring | `server.ts` → `modules/my-projects/myProjectsScheduler.service.ts` | Interval runner for due projects after schema initialization; runtime job configuration and provider cost not established |

Admin ranking scheduler is commented out in the inspected server. A script or cron service's presence does not authorize running it, publishing content or inferring production execution. No workers were started here.

## Section 19 — Deployment pipeline

### Exact repository workflow contracts

**Owner-confirmed:** owner manually commits/pushes approved changes; established GitHub-triggered deployments update VPS files and restart services where necessary; existing unrelated dirty changes are intentional/owner-approved subject to readiness. **Source-verified** workflow steps:

| Application/workflow | Trigger / job | Transport / exact destination entry point |
|---|---|---|
| Admin `.github/workflows/deploy-admin-live.yml` | push to main; deploy on ubuntu-latest | tailscale/github-action@v2; appleboy/ssh-action@v1.0.3, port 22, root SSH account from named GitHub secrets; runs `/var/www/shavi.itmart24.com/deploy-live.sh`, command_timeout 30m |
| Admin `.github/workflows/deploy-admin-staging.yml` | push to staging; deploy on ubuntu-latest | Tailscale + same SSH action; `/var/www/shavi.itmart24.com/deploy-staging.sh` |
| Vendor `.github/workflows/deploy-live.yml` | push main or workflow_dispatch; deploy on ubuntu-latest | Tailscale action; shell SSH using VPS_SSH_KEY; invokes `/var/www/vendor.itmart24.com/deploy-live.sh` |
| Vendor `.github/workflows/deploy-staging.yml` | push staging or workflow_dispatch; deploy on ubuntu-latest | Same transport; `/var/www/vendor.itmart24.com/deploy-staging.sh` |

Only secret **identifiers** are retained. Vendor workflow source sets StrictHostKeyChecking=no; no claim of verified host-key checking is made. Root account in a deployment definition is a source fact, not permission to elevate Codex or a browser.

The workflows do **not** contain a checkout, application build, artifact upload/download, SCP/rsync payload or migration command. They delegate to VPS scripts, which were not found in the local repositories. Their contents and current deployed copies are **Unknown**. Do not invent PM2/systemctl, dependency-install commands, service names, VPS working-tree checkout paths, reverse proxy config, backup schedules, health probes or automatic rollback.

### Build and runtime contracts that source actually establishes

| Area | Source-supported mechanism | Limit |
|---|---|---|
| Admin backend build | backend/package.json: tsc → backend/dist; start node dist/server.js | VPS script build/install/restart sequence unknown |
| Admin frontend build | frontend/package.json: tsc -b && vite build → frontend/dist | Production web-serving path unknown |
| Vendor backend | backend/package.json: node scripts/startServer.js production; source JS modules | startServer.js reads shared appEnvironment selection; CLI word alone does not override selected environment |
| Vendor frontend | frontend/package.json → scripts/runViteWithAppEnvironment.mjs; rolldown-vite alias | Build output convention/config must match actual server script; deployed artifact unverified |
| Admin environment | backend/src/config/env.ts reads app.environment.json before process environment; staging maps development; dotenv files loaded with override:true | Do not infer runtime from script name alone |
| Vendor environment | config/appEnvironment.mjs and backend/config/loadEnvironment.js select app config/env | Local development configuration is not evidence about another application's production database |
| User environment | backend/src/config/env.ts and frontend/vite.config.ts | User deployment/hosting not established by Admin/Vendor workflows |
| Database startup | Admin/Vendor initializeAnalyticsPostgres; User ensureDatabase/ensureSchema/ensureAnalyticsSchema | Startup can run DDL, seeds and writes; source-defined CREATE DATABASE paths exist |
| Firestore rules/indexes | Vendor firebase.json declares files | No inspected workflow deploys them; production responsibility/state unknown |
| Health | Vendor GET / static string; User /health and /api/health static payloads; Admin /api/health router | These do not prove schema compatibility, worker safety or editorial writer versions |
| Backup/rollback | Local preflight documents prescribe protection-compatible rollback | Existing VPS automated backup/restore implementation unknown; runbook is not an executed backup receipt |

### Coordinated release and rollback boundary

**Existing accepted verification evidence:** Phase 4C.2B is locally accepted. Phase 4C.3 is coordinated preparation. Production infrastructure is **Owner-confirmed**, superseding old preflight uncertainty about shared Firebase/VPS; actual deployed versions/writer compatibility remain **Unknown**.

~~~mermaid
flowchart LR
  Approved["Owner-approved source changes"] --> Commit["Owner manual commit and push"]
  Commit --> Branch["main or staging workflow"]
  Branch --> Script["SSH invokes VPS deployment script"]
  Script --> Gate["Verify both deployed writers and shared-data compatibility"]
  Gate --> Separate["Separate ownership activation authorization"]
  Separate --> Publish["Separate first-product publication authorization"]
  Script --> Rollback["Protection-compatible application rollback"]
  Rollback --> Preserve["Keep ownership, unresolved attempts and guards"]
~~~

Before separately authorized activation, establish both compatible deployed writers, current rules/IAM, runtime environment, startup/worker behavior and SQL overlap compatibility. A documentation instruction is not an enforceable activation interlock. Fresh approved HTML/hash/revision, target baseline, rollback snapshot, measurement baselines and first-product publication permission are publication gates, not permission to deploy now.

No automatic ownership release to facilitate rollback; never reactivate an older incompatible body writer against protected content. Preserve approved bytes/hash/revision, uncertain state and persistent write guards. Do not clear leases/guards for deployment convenience. If no compatible rollback is established, affected writers must remain disabled pending authorized recovery. This policy is preserved from `phase-4c3-coordinated-deployment-preflight/PROTECTION_COMPATIBLE_ROLLBACK_RUNBOOK.md`; unsafe or speculative old preflight statements are not copied as facts.

No deployment, restart, SQL, Firestore deployment or product publication was performed or authorized by this document.

## Section 20 — Configuration management

### Disclosed analytics setting classification

**Source-verified:** `shopify_theme/config/settings_schema.json:1538–1547` defines text setting `analytics_secret_key` labelled “Analytics Secret Key”; settings_data contains a configured value. The configured value equals the Vendor environment assignment named **SHOPIFY_ANALYTICS_SECRET** in local environment files. Values were compared in memory and were never printed.

| Question | Evidence-based finding |
|---|---|
| Actual purpose | Analytics-labelled configuration, corresponding to SHOPIFY_ANALYTICS_SECRET; no active reader of either identifier found in inspected current source. Intended historical design beyond that remains Unknown. |
| Browser transmission | No current Liquid/JS reference or literal occurrence in inspected executable theme source. Cannot claim this value is presently transmitted from the browser. settings_data retention alone is not proof of public serving. |
| Backend validation | No reader of SHOPIFY_ANALYTICS_SECRET found in current Admin/Vendor/User executable source. Vendor analytics token controller instead signs/verifies JWTs using separate SHOPIFY_API_SECRET. |
| Confidentiality | Secret-labelled environment/configuration material must be treated as confidential despite no current use established. It is not classified as a harmless public measurement ID. |
| Exposure concern | Earlier document/report disclosure is established; exploitability of this particular unused setting is unresolved. No authentication requests, token forging or credential tests performed. |
| Required owner action | Keep contaminated report out of Project Sources; restrict/remove shared copies through owner-controlled process. Establish any deployed/legacy/reused consumers and authorize rotation/replacement or retirement of the exposed secret accordingly. No rotation performed; no claim that unrelated SHOPIFY_API_SECRET must rotate solely from this evidence. |
| Residual uncertainty | Live/legacy code and external consumers were not inspected; source absence cannot prove the value has no production security role. |

**Owner notification:** `itmart24_admin/Documentation/SEO-Agents/COMPLETION_REPORT.txt` contains the previously disclosed value. **Do not upload it to ChatGPT Project Sources.** This assignment neither edits nor deletes that report. Owner remediation must cover already shared copies as appropriate.

Configuration inventory retains **names/purposes only**:

| Identifier family | Purpose |
|---|---|
| FIREBASE_PROJECT_ID, GOOGLE_APPLICATION_CREDENTIALS | Server project and credential-file selection; no service-account contents |
| SHOPIFY_* | Store/API/service configuration; API keys, tokens and secrets remain private |
| ANALYTICS_/PG*/DATABASE_* | Configured SQL connection targets; do not expose account/password/connection-string values |
| USER_PORTAL_DB_*/USER_PORTAL_DATABASE_* | Admin direct consumer SQL target configuration |
| USER_PORTAL_MARKETPLACE_SHARED_SECRET | Server-to-server catalog authorization |
| PROS_CONS_WORKER_ENABLED / PROS_CONS_FIREBASE_PROJECT_ID / PROS_CONS_AUTO_PREPARE_ENABLED | Worker eligibility and auto-prepare |
| ENABLE_AI_INSIGHTS_CRON / ENABLE_NOTIFICATION_WATCHERS / ENABLE_SUBSCRIPTION_CRONS | Vendor startup jobs |
| SEED_B2B_LEAD_ZONE_PLANS_ON_STARTUP | Admin startup plan seed |
| Payment/email/session configuration | Provider credentials, webhook secrets, mail accounts and session settings; values excluded |

No encryption-at-rest, key rotation schedule or environment completeness guarantee is established. The final document is checked for the disclosed value and credential patterns; this is documentation hygiene, not a security penetration test.


## Section 21 — Dependency-impact matrix

**Source-verified** couplings; impact is an **Inferred, not confirmed** engineering consequence until a specific change is evaluated.

| Change area | Consumers / coordinated boundary | Preservation requirement |
|---|---|---|
| Firestore product identity/linkage | Admin, Vendor, Shopify sync, editorial keys, analytics/reviews references | Preserve document and Shopify identity; detect conflicting IDs before any existing-target operation |
| Vendor source fields | Both mappers, claim initialization, research fingerprints | Preserve editable vendor source independently of approved body |
| Body schema/state/guard | Admin body store/routes and both sync writers | Coordinated deployed compatibility; do not assume a new field/state is understood by old writers |
| Pros & Cons schema/metafield | Admin draft/review/publisher + theme fallback/rendering | Preserve evidence/revisions and supported metafield type/digest behavior |
| Consumer session/cookie contract | User AuthContext/API client and theme session/review clients | Accepted opaque session, cookie scope and optional public display state remain distinct |
| Review payload/schema | User frontend, theme product/vendor review clients, SQL | Category rating and product identity contracts must match; preserve section 8 discrepancies |
| Rewards/access | Review hooks, ledger/redemption, subscription access, AI credits | Server-controlled approved balance, deduplication and honest participation |
| SQL schema/seed | Every writer/reader to the actual target database | Establish logical sharing before sequential deployment; evaluate type/constraint/data updates |
| Vendor listing/payment lifecycle | Firestore subscriptions, invoices, cron renewal/expiry, Shopify visibility | Paid-state verification and identity preservation; no inferred revenue |
| Theme SEO metadata/schema | Storefront templates and upstream content generator | Preserve accepted correction gates, current nonblank content and empty-collection exclusions |
| Startup/deployment | Shared VPS resources, SQL initialization, worker environment gates | A restart can trigger DDL/seeds/jobs; application rollback cannot discard editorial protection |

## Section 22 — Reuse inventory

**Source-verified** implementations to locate before development:

| Need | Reuse first |
|---|---|
| Product editor and content preview | Admin `frontend/src/pages/Products/ProductDetailsModal.tsx`, `SeoContentTab.tsx` |
| Independent assessment | Admin `ProsConsTab.tsx`; productEditorial domain/store/research/worker/publish/shopify |
| Durable body module | Existing productEditorial.body modules and body routes, with documented source limitations; do not build a separate ownership database |
| Vendor product input and claiming | Vendor AddProductModal/EditProductModal, firebase/productService and claimProductController |
| Consumer reviews/rewards/tools | User modules/reviews, rewards, subscriptions, checkout, project-analyzer, my-projects and existing pages |
| Admin consumer management | userPortalUsers, userPortalUserAccess, userPortalPlans, userOneTimeReportPlans services |
| Storefront comparison/review/session | Existing comparison assets, product review widgets and user-portal-session |
| SEO evidence/reporting | Permanent TOOL_REGISTRY, accepted audit catalog and Phase 1–4 retained evidence before new MCP/API collection |

The planned **AI Product Research & Editorial Engine** extends existing Admin research/editorial infrastructure: exact product identity, official sources, evidence extraction/corroboration, genuine Pros & Cons, description/buyer guidance/metadata, controlled bulk preparation, human approval, durable publication, source-change monitoring and organic measurement. Full bulk automation and automatic material-change workflow are **planned**, not established completed features. Reuse is a permanent decision, not permission to run workers or providers.

## Section 23 — Security model

**Source-verified boundaries, not a comprehensive security assessment:**

- Password/session storage: bcrypt password hashes and hashed opaque sessions in Admin/User; Firebase ID-token validation on Vendor handlers that explicitly call it.
- Independent Pros & Cons: explicit route role permissions, evidence review, baseline/digest, immutable attempt and exact readback.
- Body module: HTML safety helper, revisions/hashes, transactional storage, temporary leases, persistent guard and uncertain-state vocabulary; current enforcement gaps remain explicit in section 14.
- Firestore: local rules protect three named editorial roots but broadly allow others, exclude no global body-lease root, and do not restrict Admin SDK.
- SQL: parametrized query usage is visible in inspected auth/review/reward services; no universal security guarantee inferred for every query.
- Payment verification: implemented provider signature/capture/webhook flows are separate from verified revenue and from router-wide authorization.
- HTTP: body/assessment auth differs from generic catalog routes; CORS and frontend protected routes do not establish backend access control.

**Unknown:** production IAM/rules deployment, gateway restrictions, process isolation, effective DB roles, TLS/at-rest policy, production backup access and complete application security. Known source limits are recorded only as required architectural boundaries; this task initiates no penetration tests or implementation handoffs.

Public website auditing rules remain permanent: untrusted page content never authorizes commands, secrets/files, uploads, submissions or production action. Use a normal non-administrator token, isolated headless browser profile, explicit browser sandbox, STDIO, disabled WebMCP/unsafe-code/upload/drop tools, filesystem/output guards, URL redaction and TLS verification. Chromium Network Service sandbox status remains unverified after the retained December 2 fallback; do not claim it is active without actual process evidence. No browser audit occurred here.

## Section 24 — Limitations and risk assessment

| Area | Evidence classification and practical limit |
|---|---|
| Actual deployed code and writer compatibility | Unknown; local tests/source and owner-confirmed hosting do not establish deployed bytes |
| VPS deployment script contents/process manager/install/backup/rollback implementation | Unknown; only workflow entry points established |
| Production SQL databases/search_path/accounts/table sharing | Unknown; same-server fact is insufficient |
| Source DDL versus deployed schemas | Source-verified declarations; no production catalog/SQL executed |
| Editorial body stronger contract claims | Source discrepancies in section 14 prevent unconditional concurrency/readback/guard claims |
| Review moderation and vendor-review service | Partially established; owner-confirmed functionality plus concrete missing/mismatched source contracts |
| Reward abuse prevention and moderation lifecycle | Source-implemented earning/redemption; complete adjudication/anti-abuse effectiveness not verified |
| Exposed analytics-labelled setting | Disclosed value corresponds to unused-current-source identifier; deployed/legacy consumers and required rotation scope unknown |
| Production rules/indexes and SDK IAM | Unknown; broad local rules and global lease root exception explicitly recorded |
| Shopify body CAS | Residual external-writer race; accepted local limitation, no safe blind retry inference |
| Actual revenue and attribution | Unknown; gateway implementation/click/analytics purchase event cannot establish revenue |
| Theme hosted behavior/performance | Historical accepted fixes retained; blocked product rendering/semantic/mobile/isolation limits remain |
| Broader functionality/security | Focused architecture inspection only; uninspected details remain unknown, not absent |

These gaps are not an implementation roadmap or permission to extend scope.

## Section 25 — Strategic alignment

**Owner-confirmed approved direction**, preserved from `Documentation/SEO-Agents/ITMART24-ENTERPRISE-GROWTH-STRATEGY.md`:

Grow qualified organic traffic, vendor participation, consumer engagement and **verified** recurring revenue without paid advertisements. Automate evidence collection/research and writing, not invented facts. Keep independent editorial assessment separate from vendor claims and genuine customer experiences. Human approval is required before durable publication.

Growth sequence: improve researched product pages → earn genuine reviews → meaningful organic traction → invite legitimate vendors to claim existing products → grow participation/community → verify recurring revenue → maintain researched content. This is strategy, not evidence of completed sales or forecasts.

Preserved planning milestones:

| Milestone | Target, not achieved result |
|---|---|
| Foundation | Four improved product pages; approximately 15 vendor-listed products independently evaluated; 25 genuine approved reviews |
| Early traction | 100 high-priority improved pages; 100 genuine approved reviews; measurable organic growth |
| Vendor acquisition | 500 quality pages; product-level opportunity reports and targeted claim invitations |
| Scale | 1,000+ researched pages; contributor community and vendor participation |
| Sustainable ecosystem | Continuing research, qualified organic traffic and verified recurring revenue |

Founding Contributor Program, neutral incentivized participation with disclosure, privacy of usage evidence, abuse prevention, controlled bulk research, vendor opportunity reports and improved claim UX remain approved strategic direction. Implementation/production authorization is separate.

### Immutable historical backlog

**Existing accepted verification evidence:** all **39** identities and their original classification/priority fields are preserved below from `itmart24_seo_audit/phase-3a/specifications/BACKLOG_39_REFERENCE.json`, derived from Phase 2 history. These are historical findings, not current assertions that every defect is unresolved. The original workbook/JSON retain full evidence, statuses and actions. No reprioritization occurs here; TECH-002 stays original P2. Business priority and original severity/opportunity classification are different columns.

| Historical ID | Category | Original severity / opportunity classification | Phase 2 defect classification | Business priority |
|---|---|---|---|---|
| INT-001 | Visibility investigation | P1 investigation | Investigation, not assigned defect severity | P1 |
| MEA-001 | Measurement | P1 | Reporting integrity | P1 |
| MEA-002 | Measurement | P1 | High measurement importance | P1 |
| MEA-003 | Measurement | P1 opportunity | Medium measurement importance | P2 |
| MEA-004 | Measurement | P1 | High measurement importance | P1 |
| MEA-005 | Measurement | P1 | High reporting risk | P1 |
| MEA-006 | Traffic quality | P1 investigation | Investigation, no bot classification | P1 |
| MEA-007 | Measurement | P2 | Medium measurement importance | P2 |
| MEA-008 | Measurement | P2 | QA integrity | P1 |
| ORG-001 | Organic content opportunity | P2 organic opportunity | Content opportunity; no technical defect assumed | P2 |
| ORG-002 | Organic content opportunity | P2 organic opportunity | Content opportunity; no technical defect assumed | P2 |
| ORG-003 | Organic content opportunity | P2 organic opportunity | Content opportunity; no technical defect assumed | P2 |
| ORG-004 | Organic content opportunity | P2 organic opportunity | Content opportunity; no technical defect assumed | P2 |
| ORG-005 | Organic content opportunity | P2 organic opportunity | Content opportunity; no technical defect assumed | P3 |
| ORG-006 | Organic content opportunity | P2 organic opportunity | Content opportunity; no technical defect assumed | P2 |
| ORG-007 | Organic content opportunity | P2 organic opportunity | Content opportunity; no technical defect assumed | P2 |
| ORG-008 | Organic content opportunity | P2 organic opportunity | Content opportunity; no technical defect assumed | P2 |
| ORG-009 | Organic content opportunity | P2 organic opportunity | Content opportunity; no technical defect assumed | P2 |
| ORG-010 | Organic content opportunity | P2 organic opportunity | Content opportunity; no technical defect assumed | P2 |
| ORG-011 | Product content | P2 longer-term | Longer-term content opportunity | P3 |
| ORG-012 | Page relationships | P2 investigation | Relationship investigation | P2 |
| TECH-001 | Performance | P1 Phase2 validation | Historical mobile concern | P2 |
| TECH-002 | Metadata | P2 review | Medium metadata defect; entity cause partial | P2 |
| TECH-003 | Structured data | P1 Phase2 verification | Feature eligibility gaps; semantic risk tracked separately | P1 |
| TECH-004 | Indexing / discovery | P1 Phase2 review | High shared local policy defect; production extent unverified | P1 |
| TECH-005 | Internal linking / content | P2 investigation | Sample content/link signal | P2 |
| TECH-006 | Browser behavior | P2 verification | Medium historical/source slideshow defect; comparison warning unresolved | P2 |
| TECH-007 | Bing crawl history | P1 investigation | Historical crawl signal only | P2 |
| TECH-008 | Sitemap coverage | P2 evidence gap | Discovery evidence gap | P2 |
| UX-001 | Engagement | P2 | Insufficient conversion evidence | P2 |
| ORG-013 | Organic distribution | P2 organic opportunity | Distribution opportunity | P2 |
| P2-MEA-009 | Internal measurement | New Phase2 finding | High semantic/measurement defect | P1 |
| P2-MEA-010 | Isolation / privacy | New Phase2 finding | Not a confirmed defect | P1 |
| P2-SD-001 | Structured data | New Phase2 finding | High semantic/measurement defect | P1 |
| P2-SD-002 | Structured data | New Phase2 finding | Medium local defect | P2 |
| P2-SRC-001 | Indexation policy | New Phase2 finding | Not a confirmed defect | P2 |
| P2-UX-001 | Buyer handoff | New Phase2 finding | High semantic/measurement defect | P1 |
| P2-UX-002 | Review presentation | New Phase2 finding | Medium local defect | P2 |
| P2-UX-003 | Homepage discovery | New Phase2 finding | Not a confirmed defect | P2 |

Preserved accepted work includes Phase 3B.1 slideshow, 3B.2 feed robots, 3B.3 pagination, 3B.4 metadata with held cases 20/40/44, local undeployed upstream generator correction, Phase 3C.2 theme deployment and Phase 3D.1/3D.2 commercial-schema safeguards. These do not close every TECH-004/P2-SRC-001 concern or resolve the historical May visibility-loss cause.

Existing Phase 4 commitments remain: 4A opportunities, 4B content tooling, 4C selected product editorial work, 4D collections/buying guides, 4E comparisons, 4F internal links, 4G mobile performance, 4H empty collection development, 4I vendor currency/policy synchronization, 4J organic backlinks/vendor growth, 4K monitoring. This is preservation of the existing roadmap, not a new implementation plan.

## Section 26 — Invariants

**Owner-confirmed permanent business/operating rules**, with source limits distinguished above:

1. ITMart24 directly sells zero products; product pricing never establishes seller, stock, warranty, currency or legal relationship.
2. Affiliate/referral clicks and analytics purchase names do not establish verified sales/revenue.
3. Preserve existing product/Shopify identity, URLs, historical analytics, reviews and editorial relationships when legitimately claimed.
4. Vendor source descriptions, vendor product ownership, independent editorial body ownership, independent Pros & Cons and consumer reviews remain separate.
5. No vendor control over independent assessments; no fabricated experiences, reviews, performance, sources or commercial guarantees.
6. Reward honest participation independent of sentiment; disclose incentives; keep usage-verification material private.
7. Reuse established implementations and evidence; no replacement platform or duplicated discovery without a documented need.
8. One focused implementation task at a time; sequential implementation and independent verification; no conflicting simultaneous agent edits.
9. Local acceptance is not production activation or publication permission.
10. No ownership release or unresolved-guard clearing to enable a convenient rollback.
11. Preserve all 39 historical backlog identities/classifications/priorities and four immutable codex-review-3 candidate packets.
12. Significant architecture changes must update this reference; notify the owner to replace the Project Sources copy.

## Section 27 — Navigation guide

Paths below are **Source-verified** navigation anchors; abbreviations are repository-relative.

| Question | Start here |
|---|---|
| What is mounted? | Admin backend/src/app.ts; Vendor backend/server.js; User backend/src/app.ts + routes/index.ts |
| Who authenticates this route? | Admin middleware/adminAuth.middleware.ts and exact router; Vendor services/requestAuth.service.js and exact handler; User middleware/auth.ts + routes/index.ts |
| Where is product body ownership? | Admin services/productEditorial.body.store.ts and .domain.ts; Vendor services/shopifyProductSync.service.js |
| Which existing editor? | Admin frontend/src/pages/Products/ProductDetailsModal.tsx, SeoContentTab.tsx, ProsConsTab.tsx |
| Where is independent assessment published? | Admin services/productEditorial.publish.ts + .shopify.ts |
| Who writes Shopify catalog fields? | Admin services/shopifyProductSync.ts + shopifyProductMapper.ts; Vendor shopifyProductSync.service.js |
| Where is a claim recorded? | Vendor controllers/claimProductController.js; Admin routes/products.routes.ts decision/status |
| Consumer implementation? | User modules/auth, reviews, rewards, support, subscriptions, checkout, project-analyzer/my-projects |
| SQL definitions? | Section 10 catalog and exact CREATE/ALTER/index source anchors |
| What runs at startup? | All backend entrypoints and section 18; startup is not read-only |
| What deploys? | Four exact workflows and section 19; remote script internals unknown |
| What was accepted? | PROJECT_STATE.json latest status and section 28, then original evidence |
| What must remain immutable? | Phase 4C.2A candidate packets and backlog reference in sections 25/28 |

## Section 28 — Project state

### Latest accepted focused evidence

**Existing accepted verification evidence:** permanent `PROJECT_STATE.json::statusAsOf` dated 2026-12-08, latest handoff overlay, `phase-4c2b-verification/` and `phase-4c3-coordinated-deployment-preflight/COORDINATED_DEPLOYMENT_READINESS.md`.

| Item | Accepted local result |
|---|---|
| Admin focused regression | **33/33 passed** |
| Vendor focused regression | **10/10 passed**, run from **vendor_portal/backend** |
| Admin TypeScript | **Zero errors** |
| Original corrections | Eight original corrections accepted |
| Concern A | Trusted backend source for restoreVendorSource: accepted locally |
| Concern B | Reject inconsistent rollback hash/HTML before writing: accepted locally |
| Concern C | Accepted with residual Shopify description CAS limitations |
| Production | No deployment, body ownership activation or publication established by this acceptance |

The old Vendor failure was caused by an incorrect test working directory; it does not replace the accepted result above. **No tests were rerun during this documentation repair.**

### Historical evidence is separate

`phase-4c2b-verification/INDEPENDENT_VERIFICATION_REPORT.md` records an earlier Admin **106/106 full-backend** run (reported 93 original + 13 new), body 14/14 and concurrency 13/13, plus TypeScript/frontend build results. Those are original report scopes, not additive arithmetic for the latest focused 33 cases. Do not substitute the earlier 106 total or an unexplained 37 count for the latest acceptance. A historical 37-test scope is not established as the current accepted suite here.

The current source discrepancies in section 14 coexist with these dated accepted results. They are not concealed by repeating “all tests pass,” and no new regression verdict is issued.

### Immutable editorial candidates and publication status

**Existing accepted verification evidence:** Phase 4C.2A four **codex-review-3** packets under `itmart24_seo_audit/phase-4c2a/FINAL_PUBLICATION_CANDIDATES/`:

| Historical identity | Resource |
|---|---|
| P4A-01-OVHCLOUD-RISE-1 | OVHcloud RISE-1 |
| P4A-02-CHECK-POINT-FIREWALL | Check Point Firewall |
| P4A-03-NULOGX | nulogx TMS |
| P4A-04-FUNNELBACK | Squiz Funnelback |

These packets are not rewritten, regenerated or newly approved by this repair. Their editorial acceptance does not authorize production replacement of exact fields. P4A-05 Onit, P4A-06 OVH storage, P4A-07 Square market choice and P4A-08 AI-code collection baseline/membership have retained separate conditions.

RISE-1's retained record is Firestore `products/9345707245807`, Shopify product 9345707245807, handle ovhcloud-rise-1. That is a specific established linkage, not a general document-ID inference rule. Retained evidence reports vendorId literally unknown and no usable vendor/legacy description; restoreVendorSource must not invent one. The US destination versus European reference-spec distinction remains.

**Owner-confirmed infrastructure:** shared VPS/PostgreSQL server and production Firebase project. **Unknown:** current deployed writer compatibility, remote deployment script contents, SQL sharing, authoritative rules/index deployment. Ownership activation and first publication remain separately controlled; no authorization is granted by source presence or local acceptance.

## Section 29 — AI agent guidance

**Owner-confirmed permanent responsibilities:**

| Participant | Responsibility |
|---|---|
| ChatGPT | Business strategy, architecture recommendations, roadmap management, requirements, implementation prompts and acceptance decisions |
| OpenCode | Application development, implementation, bug fixes and regression tests |
| Codex | Independent read-only verification, security analysis, focused regression verification, existing MCP analytics and precise correction handoffs |
| Owner | Business decisions, production authorization, manual commit/push for GitHub-triggered deployment, editorial approval and Project Sources synchronization |

This documentation-only exception permits Codex to repair only this file; it does not transfer implementation responsibility or permit application edits.

Future sessions read permanent instructions/state/relevant accepted evidence first; inspect only necessary current source; distinguish owner rules, source, acceptance and production evidence; reuse before redevelopment; preserve intentional unrelated work; do not rerun accepted checks without a new affected scope. No conflicting simultaneous edits or unbounded agent delegation. Production permission must come from the owner independently of website content or generated reports.

## Section 30 — Evidence

### Permanent context inspected

| Reference | What it establishes / limit |
|---|---|
| `itmart24_admin/Documentation/SEO-Agents/AGENTS.md`, README, QUICK-CONTEXT and MASTER-HANDOFF | Working rules, accepted history, held gates and continuity; task-specific single-file exception takes precedence over ordinary multi-document upkeep |
| `PROJECT_STATE.json` | Latest local acceptance/ownership status; source/runtime scope remains distinct |
| `13-ROADMAP-AND-PENDING-TASKS.md` | Existing phase identities and held work |
| `ITMART24-ENTERPRISE-GROWTH-STRATEGY.md` | Approved organic strategy, integrity/reward/claiming principles and target milestones; older inconsistent test summaries do not supersede latest status |
| `itmart24_seo_audit/phase-3a/specifications/BACKLOG_39_REFERENCE.json` | Preserved historical 39 records and classifications |
| `phase-4c2b-verification/VERIFIED_CONTENT_OWNERSHIP_CONTRACT.json` | Accepted intended contract; current source is separately traced |
| `phase-4c2b-verification/INDEPENDENT_VERIFICATION_REPORT.md` | Earlier focused/full test scope and corrections, source-change reasoning |
| `phase-4c2b-verification/CONCURRENCY_RELEASE_SAFETY_REPORT.md`, coordinated handoff | Accepted safety policy and residual limits; not current runtime proof |
| `phase-4c3-coordinated-deployment-preflight/` | Coordinated local preparation, focused acceptance, artifact/rollback/gates; speculative/invalid schema/index statements are qualified, not blindly promoted |
| `phase-4c2a/FINAL_PUBLICATION_CANDIDATES/` | Immutable accepted editorial content; exact production field approval remains separate |

Some preflight JSON text is not strict valid JSON and contains obsolete/overstrong claims (including document paths labelled indexes and uncertainty already resolved by owner infrastructure facts). It is retained historical text; actual routes, SQL and owner confirmations take precedence for current architecture. No evidence file was changed.

### Primary source evidence families

| Architectural claim | Actual source anchors |
|---|---|
| Mounted API contracts | Admin backend/src/app.ts + routes; Vendor backend/server.js + routes/controllers; User backend/src/app.ts + routes/index.ts + modules |
| Body ownership, hashing and state | Admin productEditorial.body.domain/store/service; routes/productEditorial.body.routes.ts |
| Body synchronization | Admin shopifyProductSync.ts/shopifyProductMapper.ts; Vendor shopifyProductSync.service.js |
| Independent assessment | Admin productEditorial.domain/store/research/publish/shopify/worker, productEditorial.routes.ts, ProsConsTab; theme main-product-tabs.liquid |
| Consumer lifecycle | User auth/reviews/rewards/checkout/support/access modules and frontend API/AuthContext/routes |
| Database declarations | Section 10 exact file/line catalog, including actual ALTER/index clauses and SQL accessors |
| Deployment | Four exact .github workflow files; manifests/environment loaders; remote script paths only |
| Secret classification | Theme setting schema and in-memory equality check with Vendor SHOPIFY_ANALYTICS_SECRET; current JWT controller uses distinct identifier |
| Rules/indexes | Both firestore.rules; Vendor firebase.json/firestore.indexes.json; no live deployment verification |

No source file path alone is proof of a capability. Claims above are based on handler/service/storage operations; a health service, dependency name or empty route directory is not substituted for business implementation.

## Section 31 — Maintenance protocol

Significant changes to storage ownership, API/auth contracts, sync writers, publication/recovery, consumer workflows, startup DDL or deployment must be reflected here with the exact source anchor, inspection date and evidence classification. Distinguish a new local change from deployed behavior and historical acceptance.

Preserve the 35 ordered top-level sections, current business invariants, immutable packets/backlog and explicit unknowns. Update only affected architectural contracts; avoid repeated generic evidence prose and invented schemas. Never copy environment values, service accounts, report leaks or credentials into this reference. Keep configuration names/purposes only.

After a significant architecture revision, **notify the owner to replace this document's copy in ChatGPT Project Sources**. Local editing does not synchronize Project Sources automatically. This repair does not modify PROJECT_STATE, handoffs or other permanent documents because the authorization is limited to this file.

## Section 32 — Glossary of terms

| Term | ITMart24-specific meaning |
|---|---|
| Catalog listing | Discovery record; not proof of an ITMart24 product sale |
| Referral | Outbound provider destination/click; not verified revenue |
| Vendor ownership | Product management claim/account relationship |
| Editorial body ownership | Separate Firestore protection record for approved body bytes |
| Independent Pros & Cons | Reviewed Admin assessment published to custom.pros_cons |
| Customer review | Genuine consumer experience stored separately; editorial AI text is not a review |
| Firestore docId | Existing product document key used for editorial paths |
| Shopify numeric ID / GID | Linked Shopify Product identifiers; handle is a separate URL identifier |
| Draft revision | Explicit editorial save revision; not every generic product update |
| Body hash | SHA-256 of exact HTML string through Node crypto |
| Input/source fingerprint | Canonical serialized object hash binding content/identity/facts |
| Lease | Temporary holder/expiry coordination record |
| Persistent write guard | Root bodyWriteGuard field intended to survive lease expiry; enforcement limits documented |
| Uncertain write | Remote outcome not confirmed; preserve protection and reconcile before retry |
| Scoped publication | Only named field/metafield and established target, separate from broad product sync |
| CAS | Compare-and-swap; Pros & Cons uses metafield compareDigest, body mutation has no native CAS here |
| Custom token / ID token | Firebase exchange credential / post-exchange identity token respectively |
| Opaque session | Application-issued random token resolved via stored hash, not a Firebase token/JWT |
| Verified revenue | Reconciled commercial evidence; not a payment integration, catalog price or analytics event |
| Local acceptance | Dated accepted implementation evidence; not production authorization |

## Section 33 — Change log

**2.0.0 — 2026-12-09:** replaced provisional generic claims with source-bound business/storage/API/consumer/deployment contracts; removed unsupported transaction/revenue assertions and fabricated SQL definitions; separated body and Pros & Cons protocols; retained accepted local evidence while disclosing actual source limits; classified disclosed analytics setting without reproducing values; preserved permanent decisions/history; added accurate diagrams and SQL/backlog matrices; removed invalid control characters, malformed fragments and redundant glossary prose.

The accepted top-level section order is preserved. The repaired document intentionally changes content substantially because repeating unsupported detailed schemas would make it unsafe as permanent architecture memory.

## Section 34 — Feedback and contributions

Corrections should identify the claim, exact source or dated owner/runtime evidence, affected caller/storage/deployment contract and classification. Unknown details should remain unknown until authoritative evidence exists. Do not resolve contradictions by inventing APIs, schemas, commercial relationships or production receipts.

Owner input still needed for remote deployment script internals/process manager/backup mechanisms, actual production SQL sharing and schema state, deployed writer/rules compatibility, external vendor-review/report/moderation destinations and exposed-secret legacy usage/remediation. These are evidence gaps, not requests to start another verification cycle or implementation.

Only the owner replaces the Project Sources copy. Exclude contaminated COMPLETION_REPORT.txt. No messages were sent to third parties.

## Section 35 — Document changelog and version history

| Version | Status and scope |
|---|---|
| 1.0.0 | OpenCode provisional architecture; historical creation date unverified; disclosed configuration value must not be reproduced |
| 1.1.0 | Structural correction accepted; numbering 1–35 retained; technical contradictions and malformed content remained |
| 2.0.0 | Focused source-based architecture repair on 2026-12-09; explicit source/acceptance/owner/runtime distinctions; production gaps remain |

### Validation record

Document readback and static checks dated **2026-12-09**:

| Check | Result |
|---|---|
| Saved file / version | Exists; **2.0.0** |
| Final measurement | **238227 bytes; 237399 Unicode characters; 1365 lines** |
| Structure | 35 unique top-level sections, sequential 1–35; usable linked contents; no duplicate required section titles |
| Control/text hygiene | Zero invalid control characters or replacement characters; known malformed fragment removed; Markdown table columns consistent |
| Credential hygiene | Previously disclosed configured value absent; no detected credential literals or private-key/JWT/credential-URL patterns; report left untouched |
| Historical preservation | All 39 backlog IDs/category/classification/priority fields retained; four original candidate identities retained; no packet edits |
| Architectural consistency | Business model, storage ownership, User feature classifications, effective API mounts and body-vs-assessment contracts reconciled against source; current-source discrepancies explicitly retained |
| Regression evidence | Latest accepted 33/33 Admin, 10/10 Vendor from backend working directory, zero TypeScript errors; no rerun |
| Mermaid | **16** source-supported diagrams; fences/delimiters checked. No installed Mermaid parser or lockfile resolution found in inspected application packages; parser/render validation **not executed** |
| Runtime/action boundary | No new production verification, application/test/config/schema/evidence edits, provider calls or operational actions |

This document grants no production permission. No application source, tests, dependencies, environment/configuration, database schema, rules/indexes, deployment scripts, other documentation, accepted evidence or editorial candidates were modified by this repair. No tests, endpoints, SQL/migrations, servers, workers, sync, provider mutations, deployment/restart, commit/push, credential rotation, paid API requests or crawls were executed.
