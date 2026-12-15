# Upstream SEO copy refresh script - read before any execution

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local evidence 2026-12-07; historical measurements retain their own dates.

Evidence: Read-only local source inspection and retained evidence; no live provider or application execution. Related phases: Phase 1 through 3D.2 as cited. Limitations: configured/local/deployed/hosted-verified are distinct. No command here is authorization to execute it.

## Level 1 - A copy generator, not a harmless report

This existing Admin script can generate SEO copy and update Shopify when run with its write option. It is not needed to validate deployed theme metadata. Do not run it as part of documentation, theme deployment or a normal analytics report. Its latest correction is local and undeployed; it did not repair the catalog.

## Level 2 - Purpose, inputs and options

Source: `itmart24_admin/backend/src/scripts/refreshShopifyProductSeoCopy.ts`. It loads application environment and Shopify clients at startup, selects products, derives copy from product/profile data, prepares payloads and saves reports under backend/exports. GraphQL product paging uses100 items. Existing reports/skipped inputs can influence selection.

| Flag found in current source | Meaning / caution |
|---|---|
| --apply | Enables actual product update path; requires explicit production authorization and worker isolation |
| --include-non-active | Broadens selection beyond active products |
| --force | Influences existing refresh/body eligibility; **does not replace nonblank SEO fields after correction** |
| --limit= | Bounds selected records, not all possible external work |
| --start-index= | Offsets selection |
| --skipped-report= | Uses existing report input |
| --product-ids= | Explicit product cohort |
| --min-words= | Existing enrichment threshold, default90 |
| --concurrency= | Defaults2 under apply,4 otherwise; not isolation |
| --summary-only | Changes copy branch; not a no-network guarantee |
| --custom-url-only | Restricts relevant branch; not a no-side-effect guarantee |

No established literal --dry-run flag exists. Omitting --apply still permits provider reads, external research and local report writes. Even --help may initialize clients/environment. Inspect source text instead of executing the whole script to discover arguments. Full isolation was not established.

## Level 3 - Corrected contract and remaining gates

Phase 3B.4B reproduced precomposed/truncated identity and sentence suffix defects, arbitrary character cuts and entity normalization weaknesses. Current correction composes complete identity-based titles, drops optional parts before useful identity, uses neutral complete fallback descriptions and preserves meaningful Unicode. It does not invent annual reviews, trials, discounts, features or pricing. Complete product identity may exceed advisory length; no Google indexing rule requires an exact character count.

HTML input converts to text with a single explicit entities4.5.0 HTML decoding layer, supplementary Unicode handling and block spacing. Plain SEO fields remain plain text, not repeatedly decoded or HTML-escaped. JSON serialization is not HTML corruption. Theme output escaping remains a separate boundary. Literal entity notation intended as plain text must not be recursively decoded.

All nonblank SEO title/description values are protected, including under --force. Existing owner-approved values remain untouched. This also means defective but nonblank historical SEO requires separate editorial repair, not this generator automatically fixing everything. Do not erase fields to trigger generation. Body enrichment remains an existing separately consequential path and can change product descriptions; do not assume only SEO fields are affected.

Local regression evidence61 focused cases passed under isolated source execution/mocked dependencies, not complete worker/API execution. Outstanding: availability of transitive entities4.5.0 in a frozen-lock build; shared decoder effects on profile/link interpretation; refresh heuristics/no-op attempts; body changes; changed --force meaning; full worker isolation; actual Shopify API persistence. No dependency install/package edit or live job was authorized here. Keep CandidateB separate from deployed theme CandidateA.

Recovery requires exact prechange source/hash and scoped inverse patch from phase3b4b, not restoring an entire stale file. Read implementation evidence before future authorized development. Successful theme rendering or deployment does not satisfy Admin worker integration gates.

## Evidence

[Current source - do not execute](<../../../backend/src/scripts/refreshShopifyProductSeoCopy.ts>) | [Local implementation report](<../../../../itmart24_seo_audit/phase-3b4b/IMPLEMENTATION_REPORT.md>) | [Held release gates](<../../../../itmart24_seo_audit/phase-3b4b/RELEASE_GATE_STATUS.md>)
