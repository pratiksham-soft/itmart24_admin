# Recovery and new-computer reconstruction

Documentation version: 1.0.1 | Updated: 2026-12-07 | Last verified: local evidence inspection 2026-12-07.

Evidence: Current source/configuration metadata and retained historical evidence. Related phases: Phase 1-3D.2 as referenced. Limitations: examples are not permission; historical success is not current provider verification.

## Level 1 - Recover the library before rebuilding the tools

If this computer is lost, recover project source, reports, configuration references and secure credentials through the owner's approved backups. This documentation does not contain secrets or a complete backup. Do not make new accounts/keys before checking existing authorized access.

## Existing-installation startup ownership failure

For `technical_seo` handshake closure followed by `Storage already has an active owner`, use the [focused PowerShell recovery guide](<10-TROUBLESHOOTING/TECHNICAL-SEO-MCP-STARTUP-RECOVERY.md>) before considering reconstruction or dependency installation. The [December 7 incident](<10-TROUBLESHOOTING/TECHNICAL-SEO-MCP-STARTUP-2026-12-07.md>) established a retained process owner with working Python 3.14.10. Discover current PIDs and close gracefully; preserve `FileLease` and `controller.lock`. The local optional-startup change is supported/applied with a private backup, but activation awaits the next normal Codex restart. Do not restart the current healthy session merely to test it.

## Level 2 - Recovery order

1. Obtain owner authorization for reconstruction and identify trusted repository/backups. Do not assume every untracked file is recoverable from Git.
2. Restore project directories and immutable audit artifacts, including SQLite WAL companions/consistent snapshots and deployment rollback files. Keep original hashes and timestamps.
3. Read PROJECT_STATE and newest receipts; establish what was actually production-deployed. Do not publish restored local HEAD as though it were the live theme.
4. Install approved matching runtimes/package managers only under installation authorization. Use retained lockfiles/manifests; do not substitute latest packages or silently upgrade.
5. Restore sanitized server configuration shape, replacing machine-specific paths. Provision existing authorized service-account/OAuth permissions securely; never copy private keys into documentation or chat.
6. Run the smallest separately authorized local discovery/status check, then at most a minimal read-only provider check if required. Do not repeat every historic readiness test.
7. Re-establish browser security/isolation independently before navigation. A new computer does not erase the held gate.
8. Update dated state/config paths/version evidence, preserve history and document any capability not recovered.

## Level 3 - Actual components and reconstruction recipes

| Component | Established installed/source version | Reconstruction status |
|---|---|---|
| GSC uv tool | gsc-readonly-mcp0.2.0, mcp2.3.0, pydantic2.14.4 | Existing package/version established; commands below are recommended reconstruction, not executed here |
| GA4 uv tool | analytics-mcp1.1.0; both console aliases same package | Do not install a duplicate google-analytics connector |
| Performance | custom1.0.0, Python>=3.13,<3.14; httpx0.28.1, mcp2.3.0, pydantic2.13.4 | Restore exact project/lock and runtime; env key separately |
| Bing | custom0.2.0, exact CPython3.14.10,.venv_mcp, mcp2.3.0 | DPAPI token files may not transfer to another user/machine; use supported owner OAuth recovery |
| Technical SEO | custom0.1.0,.venv-candidate CPython3.14.10, APSW3.54.1.0, lxml6.2.1 | Restore reviewed release/artifacts; do not regenerate live grant merely for setup |
| Browser | @playwright/mcp0.0.86, playwright1.66.0-alpha-2026-11-18 | Exact browser binary1255 path machine-specific; installation/security review required |
| Clarity connector | @microsoft/clarity-mcp-server3.0.0 | Restore evidence only; held/unregistered, not approved enablement |
| Admin entity decoder | entities4.5.0 installed transitive | Frozen-lock build and full worker acceptance still held |
| Shopify CLI | Existing installed authenticated mechanism | Recover approved version/session via supported CLI flow; never export token |

Example PowerShell reconstruction commands, **not permission to run**:

```powershell
# Recommended package reconstruction only after install authorization
uv tool install "gsc-readonly-mcp==0.2.0"
uv tool install "analytics-mcp==1.1.0"
# Project Node dependencies only from reviewed, retained lockfile
Set-Location "D:\IT MART24\System_Programs\playwright_mcp"
npm ci
# Existing local identity checks do not prove provider permissions
Get-Item "C:\Users\PRATIKSHAM\.local\bin\gsc-mcp.exe"
Get-Item "C:\Users\PRATIKSHAM\.local\bin\analytics-mcp.exe"
```

These are recommended reconstruction recipes inferred from current installation metadata, not claimed historical commands actually used. Python custom-project install arguments must follow each retained pyproject/lock/README and approved interpreter. No universal pip latest/install script is established here. Do not execute README examples that start crawls or network tests as part of restoring source.

### Redacted Codex configuration shape

```toml
[mcp_servers.google_search_console]
command = "C:/Users/REPLACE_USER/.local/bin/gsc-mcp.exe"
enabled = true
enabled_tools = ["list_sites", "query_search_analytics", "inspect_url"]
startup_timeout_sec = 60
tool_timeout_sec = 120
[mcp_servers.google_search_console.env]
GOOGLE_APPLICATION_CREDENTIALS = "C:/Users/REPLACE_USER/.codex/credentials/google-search-console.json"
```

The full sanitized **current** commands, arguments, cwd/timeouts, allow/deny lists and environment names are in _maintenance/CONFIGURATION_METADATA.json and the seven server references. Adapt paths through an authorized config change, do not overwrite the owner's whole Codex configuration. Existing config location is C:\Users\PRATIKSHAM\.codex\config.toml. Official Codex documentation is linked below; settings may evolve, so verify the installed version and official schema before future changes.

Google recovery requires both valid credentials and property permissions (GSC https://itmart24.com/, GA4 property509815873). Bing read scope and fixed callback are in its guide; encrypted local tokens are not portable backups. Performance key must be provisioned as GOOGLE_PERFORMANCE_API_KEY without printing it. SerpApi auth/account balance not established from config; do not create paid usage. Clarity reporting remains unverified.

Minimal checks: local executable/schema discovery confirms startup only; GSC list_sites confirms accessible properties when authorized; GA property-details confirms property metadata when authorized; Performance get_server_status(false) stays local; Bing runtime/status follows its actual refresh behavior; Technical health/list stored jobs is separate from crawling. Expected result includes correct identifier and actual error/freshness metadata, not assumed success. No paid calls or browser navigation is necessary to recover documentation.

Repository remote URLs and secure off-machine backup coverage are not guaranteed by local paths. Local Git history is not a full backup of untracked audit outputs/credentials/config. Record an owner-approved backup/repository mapping before disaster recovery becomes necessary; do not invent remotes. Current integration/source inventory and source baseline hashes provide a starting inventory, not a promise that every byte is backed up elsewhere.

## References

[Observed installed versions](<_maintenance/INSTALLED_VERSION_METADATA.json>) | [Sanitized configuration](<_maintenance/CONFIGURATION_METADATA.json>) | [Troubleshooting](<10-TROUBLESHOOTING/README.md>) | [Official Codex MCP documentation](https://developers.openai.com/codex/mcp) | [Official AGENTS guidance](https://developers.openai.com/codex/guides/agents-md)
