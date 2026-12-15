# Technical SEO MCP startup incident — December 7, 2026

Documentation version: 1.0.1 | Incident date: 2026-12-07 (Asia/Calcutta) | Recorded: 2026-12-07.

Evidence: the owner's incident account and exact errors supplied in this conversation; successful capability discovery in this Codex session; read-only source/configuration inspection and local configuration parser checks. The historical manual startup and process termination were not repeated during this maintenance task.

## What failed and why

Codex originally reported:

```text
Failed to initialize session: required MCP servers failed to initialize: technical_seo: handshaking with MCP server failed: connection closed: initialize response
```

Manual startup exposed the underlying exception:

```text
technical_seo.models.StateError: Storage already has an active owner
```

The Python virtual environment was working with Python 3.14.10. This was an exclusive storage ownership conflict, rather than evidence that Python or its dependencies needed reinstalling. The exception involved `technical_seo/server.py`, `technical_seo/controller.py`, `technical_seo/ownership.py`, `FileLease`, and `controller.lock`. Current source inspection confirms that the server lifespan constructs the controller, the controller acquires `FileLease(self.root/"controller.lock")`, and failed lock acquisition raises the recorded `StateError`. The default storage root is `technical_seo_mcp/output`; the default lock path is `output/controller.lock`.

An existing Codex process retained this Technical SEO MCP process tree:

| Historical process | PID |
|---|---:|
| Codex parent | 19728 |
| Python launcher | 18900 |
| Python runtime | 6008 |

**These PIDs are incident evidence only. Never copy them into future recovery commands.** Windows can reuse PIDs. Discover current processes, executable paths, parent relationships and creation times afresh.

Closing VS Code did not terminate the retained processes. The identified Codex process tree was subsequently terminated, releasing the storage ownership conflict. Manual server startup then remained operational without the previous exception until interrupted. A stdio server can remain idle with no visible output while waiting for a client; that alone is not a failure. Stop a manually launched foreground server with **Ctrl+C** before reopening its MCP client.

## Recovery evidence and its limits

After Codex restarted, existing MCP capability discovery exposed:

| Server | Exposed tools |
|---|---:|
| bing_webmaster | 21 |
| google_analytics | 10 |
| google_performance | 12 |
| google_search_console | 3 |
| playwright | 42 |
| serpapi | 4 |
| technical_seo | 10 |
| **Total: seven servers** | **102** |

This confirms initialization and capability discovery at that time. It does not establish complete downstream API, credential, crawl-worker, storage-operation, browser or runtime health. No comprehensive integration suite was rerun, and no crawl or paid API request was used for this maintenance task.

## Targeted startup resilience change

Installed CLI evidence: `codex --version` returned `codex-cli 0.160.1`. A local `codex mcp get` configuration-parser probe accepted Boolean `mcp_servers.technical_seo.required=false`; a deliberately invalid string was rejected with `invalid type: string "__invalid_boolean_probe__", expected a boolean` at `mcp_servers.technical_seo.required`. These were configuration reads with temporary command-line overrides, not MCP server launches.

The [official OpenAI MCP guide](https://learn.chatgpt.com/docs/extend/mcp?surface=cli) and [configuration reference](https://learn.chatgpt.com/docs/config-file/config-reference) establish that `required` controls whether server readiness is a startup prerequisite. With the preserved `startup_readiness = "connection"`, readiness uses a live connection. Marking this server optional allows startup to proceed using other available MCP servers when this server is unavailable; it does not make its tools work without a live connection. Optional servers can also be started lazily when Codex has a usable cached catalog. Tool exposure alone must therefore never be presented as a full health check.

Applied on 2026-12-07 to `C:\Users\PRATIKSHAM\.codex\config.toml`, exclusively within `[mcp_servers.technical_seo]`:

```diff
-required = true
+required = false
```

Preserved exactly: `enabled = true`, `startup_readiness = "connection"`, executable `D:\IT MART24\System_Programs\technical_seo_mcp\.venv-candidate\Scripts\python.exe`, arguments `-B -m technical_seo.server`, working directory `D:\IT MART24\System_Programs\technical_seo_mcp`, startup timeout 30 seconds, tool timeout 60 seconds, and every other configuration byte. No other MCP configuration was changed.

Secure local backup, verified byte-identical to the original configuration:

```text
C:\Users\PRATIKSHAM\.codex\backups\technical-seo-startup-20261207-20261207T133640137\config.toml.before
```

The backup directory disables inherited permissions and grants access only to the current Windows user, LOCAL SYSTEM and BUILTIN Administrators. The original configuration file's ACL was preserved. The full backup may contain secrets: keep it local and private; never paste or commit it. Exact-byte readback and TOML comparison verify the targeted edit; activation and optional-server startup behavior remain **pending the next normal Codex restart**. The current working session was not terminated or restarted, and no failure was deliberately induced.

Diagnostic caveat: a shell subprocess initially resolved a different `CODEX_HOME`, so `codex mcp get` reported `Error: No MCP server named 'technical_seo' found.` Reading with the explicit intended configuration home resolved that lookup. This was not another MCP initialization failure. Also, this CLI reports `Error: \`--strict-config\` is not supported for \`codex mcp\``; the successful Boolean/type probes used ordinary configuration parsing instead. Configuration listing is not live MCP capability discovery.

## Architectural limitation and follow-up

Simultaneous MCP instances can conflict when both try to acquire exclusive ownership of the same storage. The permanent multi-session architectural solution is deferred. This startup policy change does not solve concurrent ownership and does not disable or weaken `FileLease`, `controller.lock`, worker ownership or any storage protection.

If a future task specifically requires `technical_seo` and it is unavailable, report the limitation and what cannot be verified. Never silently substitute fabricated or incomplete technical results. Reuse already authorized retained evidence only with its provenance and limitations explicit.

No application or Technical SEO MCP source code, dependencies, production systems, grants or crawler architecture were changed. Phase 4A was not started.

See the [beginner recovery procedure](<TECHNICAL-SEO-MCP-STARTUP-RECOVERY.md>), [server reference](<../03-MCP-SERVERS/technical_seo.md>), [current project state](<../PROJECT_STATE.json>) and [sanitized maintenance verification receipt](<../_maintenance/TECHNICAL_SEO_STARTUP_MAINTENANCE_2026-12-07.json>).
