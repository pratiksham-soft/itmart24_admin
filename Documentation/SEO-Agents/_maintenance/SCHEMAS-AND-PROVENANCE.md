# Machine inventories, schema provenance and maintenance

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local source/configuration/evidence inspection 2026-12-07; no fresh provider or production test.

Evidence: machine metadata, actual source paths and linked historical receipts. Related work: Phase1-3D.2; this documentation-only continuity task. Limitations: dated state is not an evergreen live lookup.

## Level 1 - A labeled map for agents

TOOL_REGISTRY tells an agent which existing helper to use. PROJECT_STATE tells it what is done, held or unknown. Neither is a credential store or permission grant. Unknown values remain null.

## Level 2 - Files and interpretation

- TOOL_REGISTRY.schema.json validates registry structure; PROJECT_STATE.schema.json validates state structure. schemaVersion1.0.0 uses JSON Schema2020-12. Additional metadata fields are allowed for maintainability; required identity/status/provenance fields remain mandatory.
- EXPOSED_TOOL_DEFINITIONS.json retains actual102 tool declarations exposed to this session, without calling tools. PARSED_TOOL_CONTRACTS.json retains AST-derived argument/return schemas.
- Source defaults/Annotated constraints overlay GSC/GA4/performance declarations. Bing schemas come from the pure schema-builder module, not client startup. Technical strict inputs come from the accepted second-pilot wire snapshot; source/rules have separate current review.
- Clarity30 contracts come from original installed-package historical wire schemas. It is unregistered/held, not exposed. Disabled Playwright3 names are separate with null schemas; they were not enabled to retrieve definitions.
- A generic output object means structured fields were not fully established; do not invent a provider row contract. Exact original TypeScript declaration is retained where available.
- usageExampleInput is an inert schema example. Job/grant/path placeholders require real authorized identifiers. Schema-valid does not prove the resource exists, its signature is valid, permission exists or the command is safe to execute.
- Report/catalog counts are selected artifact references, not all files or unique products. Script counts are source modules found by filename/body signatures, not independently callable tools.

## Level 3 - Reproduction and safety

extract_contracts.cjs parses existing declarations with installed TypeScript; collect_registry.py statically reads source/Excel; build_knowledge_base.py and write_* scripts create documentation. They never run refresh jobs, launch browsers or call providers. No SEO tool was developed: these are documentation generators/validators only.

Do not automatically rerun collectors after every task: current installation/config/state might differ and require evidence review. Some content generators intentionally represent the December7 snapshot and could overwrite later manual documentation. Prefer targeted edits per update protocol. Preserve historical inputs/results and update metadata deliberately. Configuration metadata deliberately records only safe commands/arguments, variable names, public project identity and credential references; no secret values.

Source-integrity baseline records hashes before documentation edits. Final preservation validation compares the protected source/artifact/config files and Git heads; it does not prove nobody else changed an unlisted unrelated file or that every source implementation is correct. Documentation link/JSON/secret scans are local checks, not a new audit or integration qualification.
