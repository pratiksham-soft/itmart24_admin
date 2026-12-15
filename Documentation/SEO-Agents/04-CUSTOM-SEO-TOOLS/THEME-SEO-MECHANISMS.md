# Theme metadata, pagination, robots and source evidence boundaries

Documentation version:1.0.0 | Updated:2026-12-07 | Last verified: read-only local source inspection2026-12-07.

Evidence: actual source and linked historical contracts/receipts. No production request or application execution. Historical line references may shift; source anchors below are a dated locator, not hosted-rendering proof.

## Level 1 - The theme turns stored text into a page

Shopify holds product and custom SEO fields. Liquid chooses content and safely writes HTML. A parser then interprets that HTML. Correct source spelling and meaningful displayed text are different: source `&amp;` can correctly mean an ordinary ampersand. An extra layer leaving literal entity text in parsed output is a different issue.

## Level 2 - Current policy and accepted changes

The exact active path is layout/theme.liquid title/description generation, its dedicated canonical/robots policy and snippets/meta-tags.liquid social outputs. Owner-specific SEO Integration/comparison overrides and Clarity hooks remain. Slideshow correction is assets/global.js SlideshowComponent.update. Robots uses templates/robots.txt.liquid dynamic Shopify defaults plus custom rules; never replace it with a static owner-captured policy.

Pagination correction relies on documented global current_page and native canonical_url, not a paginate object assumed available outside its tag. Eligible populated collection/blog pages2+ no longer get noindex solely for pagination or automatically collapse to resource root. Filter/sort/tag, empty collection, explicit custom.noindex and other intentional exclusions stay. Unsupported legacy request.query_string branches remain a P2-SRC-001 limitation for unrelated duplicate controls; do not claim whole-item resolution. Explicit page=1, tracking normalization, localized routing and invalid/out-of-range behavior need hosted evidence.

Metadata prefers intentional page_title/page_description where the accepted branches allow, then resource identity/description fallbacks; shared variables remain raw until output. escape_once is used at title/text/attribute boundaries to avoid re-escaping recognized references. Arbitrary160-character cutting was removed. Page numbers use global current_page; brand guard recognizes normalized ITMart24/IT-Mart24 without renaming products or rewriting already-duplicated stored values. Homepage grammar remains content-level and unchanged; no arbitrary65-character rule applies.

## Level 3 - Encoding contract and exact evidence

Stored Admin plain text -> selected Liquid input -> strip/strip_html/whitespace filters where already applicable -> escape_once at boundary -> HTML parser semantic text. JSON serialization is separate. strip_html is not a full HTML-to-text spacing/decoder; adjacent blocks can join. No recursive decoder or arbitrary replacement chain was added. Native LiquidJS10.9.2 differs from the published Shopify-filter reference for named/decimal handling. Hexadecimal references remain unresolved cases 20/40; nativecase44 also fails. No test expectation changed. The reference adapter is not hosted Ruby/Shopify execution.

Three historical product parsed descriptions with literal amp entity text: WHP WordPress Hosting, Bluehost Standard NVMe 4 VPS and Bluehost Starter WordPress Shared Hosting. Owner-current fields later showed ordinary ampersands, complete product names, but incomplete SEO copy in two titles/one description. That supports correcting rendering without proving historical stored values or a particular writer. WHP historical duplicate suffix is rendering evidence; current Admin title has a single brand. Complete product handles/values remain in original owner metadata artifact and3B.4A evidence request.

The receiving swatch-input snippet escapes value at HTML output. The later deployment-blocking render argument `value: value | escape` was invalid Shopify Liquid syntax; passing original `value` preserved semantics/objects and boundary escaping without a double escape. This deployment syntax correction was not a redesign of variants.

### Current source locators

The following line matches are read from current local files on the documentation date. They identify source, not which branch any actual product executed.

| File | Source matches |
|---|---|
| [layout/theme.liquid](<../../../../shopify_theme/layout/theme.liquid>) | 18, 19, 20, 24, 31, 33, 122, 123, 124, 126, 127, 129, 130, 132, 133, 134, 135, 136, 137, 139, 140, 141, 143, 145, 147, 149, 153, 155, 157, 159, 162, 166, 168, 171, 172, 173, 208, 212, 214, 216, 217, 218, 221, 222, 223, 227, 229, 231, 233, 235, 239, 241, 243, 245, 247, 249, 251, 253, 255, 258, 262, 264, 266, 268, 269, 273, 389, 390, 410 |
| [snippets/meta-tags.liquid](<../../../../shopify_theme/snippets/meta-tags.liquid>) | 174, 176, 195, 196 |
| [templates/robots.txt.liquid](<../../../../shopify_theme/templates/robots.txt.liquid>) | 6, 23, 24, 34, 35, 36, 37, 38 |
| [assets/global.js](<../../../../shopify_theme/assets/global.js>) | 829, 944, 947 |
| [snippets/product-variant-options.liquid](<../../../../shopify_theme/snippets/product-variant-options.liquid>) | 68, 115 |
| [snippets/swatch-input.liquid](<../../../../shopify_theme/snippets/swatch-input.liquid>) |  |
| [snippets/product-structured-data.liquid](<../../../../shopify_theme/snippets/product-structured-data.liquid>) | 7, 8, 9, 84, 160, 205, 238, 240 |

## Original specifications and rollback

- [Supported pagination objects and scope](<../../../../itmart24_seo_audit/phase-3b3/LIQUID_COMPATIBILITY_EVIDENCE.md>)
- [Metadata inputs/filters and official references](<../../../../itmart24_seo_audit/phase-3b4/METADATA_SOURCE_AND_COMPATIBILITY_EVIDENCE.md>)
- [Exact owner-provided three-product values](<../../../../itmart24_seo_audit/phase-3b4b/OWNER_METADATA_EVIDENCE.md>)
- [56-case native/reference results](<../../../../itmart24_seo_audit/phase-3b4/REGRESSION_TEST_RESULTS.json>)
- [Scoped metadata inverse patch](<../../../../itmart24_seo_audit/phase-3b4/METADATA_GENERATION_FIX_ROLLBACK.patch>)

Current schema claims require the separate commercial contract. Do not use static/copy fixtures as actual hosted rendering proof. No source change was made while creating these locators.
