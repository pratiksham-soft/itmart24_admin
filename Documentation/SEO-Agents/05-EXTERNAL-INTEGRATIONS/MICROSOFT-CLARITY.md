# Microsoft Clarity - source integration versus reporting access

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local evidence 2026-12-07; historical measurements retain their own dates.

Evidence: Read-only local source inspection and retained evidence; no live provider or application execution. Related phases: Phase 1 through 3D.2 as cited. Limitations: configured/local/deployed/hosted-verified are distinct. No command here is authorization to execute it.

## Level 1 - Watch where the page is confusing

Heatmaps show popular areas; scroll depth shows how far visitors move; recordings replay eligible interactions; rage clicks are repeated frustrated clicks; dead clicks appear to do nothing. These signals help ask better questions, not prove a person's intent. Clarity complements Search Console (discovery) and GA4 (visits/events). It does not replace either or verify revenue.

## Level 2 - Existing implementation and safe use

Theme integration is `snippets/itmart24-clarity.liquid` plus `assets/itmart24-clarity.js`, rendered from layout after content_for_header. Settings include itmart24_clarity_enabled, project ID and diagnostic flag. Source defaults disabled. A first-party deferred bootstrap loads the Microsoft runtime only under the actual consent rules. A project ID is public configuration, not proof that recordings/reporting are accessible.

Existing `shopify_theme/docs/clarity-integration.md`, retained inspection reports and `scripts/verify-clarity.cjs` document consent work. The harness is a browser runner and must not be executed unchanged to bypass current browser review. Historical preview167217365231 was used for Clarity consent work and ended with Clarity disabled in its final configuration. It is not qualified as isolated from GA4/Ads/Shopify app pixels/internal analytics.

Use the owner's verified Clarity reporting account only when authorized and access actually established. Do not export recordings or personal/session identifiers. For a specific friction issue, record a sanitized aggregate observation and affected route/viewport. Do not call the held MCP package as though it is connected.

## Level 3 - Consent, runtime and evidence distinctions

Strict true analyticsProcessingAllowed plus relevant visitor override governs loading; denied/unknown does not load. Consentv2 analytics grant/deny is distinct from ads, which remain denied in this integration. Runtime metadata acknowledgement is distinct from successful script download. Feature timeout is bounded (5s); customer/forms/reviews/search/account masking logic exists. No auth IDs are deliberately sent by this bootstrap. Withdrawal after load cannot unload executed third-party code; reload-pending behavior is explicit.

Shopify store-level Customer Events, application pixels, app embeds and injected scripts may run independently of theme Clarity flags. Never claim all collection stopped because this integration did not load. Verify actual network delivery only under authorized diagnostic traffic/security gates. Latest deployment readback confirms files/config preservation, not reporting access or delivery. Existing browser Network Service sandbox and default-deny interception gates remain open.

Separately, microsoft_clarity_mcp contains @microsoft/clarity-mcp-server3.0.0 with30 original historical schemas. It is **unregistered/held** after the December2 compatibility/security assessment. No complete compatible secure configuration was demonstrated. Some tools modify reports or auth state; do not enable them for a read-only task. There is no verified Clarity reporting MCP connection for ITMart24 in the current session.

## References

[Held package and30 historical tool contracts](<../03-MCP-SERVERS/microsoft_clarity_unregistered.md>) | [Theme integration guide](<../../../../shopify_theme/docs/clarity-integration.md>) | [Held security assessment](<../../../../microsoft_clarity_mcp/security-assessment-2026-12-02/summary.json>) | [Do-not-execute-unreviewed harness source](<../../../../shopify_theme/scripts/verify-clarity.cjs>)
