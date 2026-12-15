# F - Authorized Shopify production deployment

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local evidence inspection 2026-12-07.

Evidence: Current source/configuration metadata and retained historical evidence. Related phases: Phase 1-3D.2 as referenced. Limitations: examples are not permission; historical success is not current provider verification.

## Level 1 - Purpose

Upload only what the owner approved while protecting merchant work.

## Level 2 - Procedure

1. Require explicit target/scope and publication or direct-live authorization. Verify actual current store/theme identity with the existing authenticated CLI when authorized; do not assume old HEAD matches live.
2. Preserve verified rollback theme or exact immediate predeployment scoped files. Read/capture merchant settings, app/template JSON and all baseline hashes without overwriting newer configuration.
3. Assemble exactly intended deployable files. Exclude credentials, Git, tests/audit/docs/temp files. A four-file release is not permission to upload the entire dirty theme.
4. Upload to the approved unpublished candidate, or directly live only with explicit --allow-live authorization. Inspect structured theme.errors/warnings/rejected files: exit code zero is insufficient.
5. Read back uploaded files and compare hashes; verify unrelated paths against immediate baseline. Publish only if included in authorization; preserve backups/candidate identities.
6. Perform bounded genuine hosted checks within diagnostics/security policy. Parse actual HTML/JSON-LD, distinguish challenge/preview/app output, stop repeated429 and report gaps. No purchases/registrations/affiliate navigation.
7. If an actual critical regression occurs, apply the authorized scoped rollback or republish the verified known-good theme. Optional schema omissions, known synthetic cases or delayed indexing are not emergency failures.

Expected artifact: Dated target/upload/readback/publication/smoke receipt and exact rollback evidence.

## Level 3 - Source, authorization and release contract

[Detailed source/evidence contract](<../09-IMPLEMENTATION-HISTORY/README.md>) and [security rules](<../12-SECURITY-AND-PERMISSIONS.md>). Preserve dates, schema defaults, provider errors, evidence layers and original backlog priorities. Examples below or in linked references are documentation, not authorization.


### Existing CLI command shape - separately authorized use only

```powershell
# READ-ONLY identity check, only when the current task permits remote requests
shopify theme list --store 2dnxp3-uy.myshopify.com --json
# UPLOAD EXAMPLE: replace theme and scope only after explicit authorization
shopify theme push --store 2dnxp3-uy.myshopify.com --theme APPROVED_UNPUBLISHED_THEME_ID --nodelete --only "snippets/APPROVED_FILE.liquid" --json
# Publication is a separate write; not granted by this example
shopify theme publish --store 2dnxp3-uy.myshopify.com --theme APPROVED_THEME_ID
```

Use installed supported CLI help/source without assuming command syntax is permanent. Never paste placeholders into a real command. No --allow-live here: it is reserved for explicit current owner direct-live authorization. The December7 direct deployment used that separately granted permission; it is not standing permission for future tasks.
