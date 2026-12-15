# Recover a Technical SEO MCP storage-owner startup failure

Documentation version: 1.0.1 | Updated: 2026-12-07 | Proven incident: [December 7, 2026](<TECHNICAL-SEO-MCP-STARTUP-2026-12-07.md>).

These reusable PowerShell examples describe the proven recovery sequence; they were not executed against the working server during documentation. Use a normal, non-administrator PowerShell window. Examples do not authorize stopping someone else's work or running a crawl. Replace paths if the actual local configuration differs. Never use historical PIDs as current targets.

## 1. Recognize the error

Look for this exact Codex failure:

```text
Failed to initialize session: required MCP servers failed to initialize: technical_seo: handshaking with MCP server failed: connection closed: initialize response
```

This says the server closed before completing initialization; it does not by itself identify the cause. The ownership-specific diagnosis requires this underlying exception from the manual startup traceback:

```text
technical_seo.models.StateError: Storage already has an active owner
```

If the exception differs, preserve its exact sanitized error and investigate that cause. Do not assume every handshake failure is a lock conflict.

## 2. Inspect the configured executable

Open `C:\Users\PRATIKSHAM\.codex\config.toml` locally and locate `[mcp_servers.technical_seo]`. Do not paste the whole file into chat: other sections may contain secrets. The recorded configuration uses the following interpreter. Check that it exists and prints its version:

```powershell
$seoConfigPath = 'C:\Users\PRATIKSHAM\.codex\config.toml'
$seoPython = 'D:\IT MART24\System_Programs\technical_seo_mcp\.venv-candidate\Scripts\python.exe'
Test-Path -LiteralPath $seoPython -PathType Leaf
& $seoPython --version
```

On December 7 the version was Python 3.14.10. If the executable is missing, stop and inspect the configured path and existing installation before considering an authorized repair. If it runs, the following displays only the relevant configuration fields using Python's built-in TOML reader:

```powershell
@'
import pathlib, tomllib, json
config = tomllib.loads(pathlib.Path(r"C:\Users\PRATIKSHAM\.codex\config.toml").read_text(encoding="utf-8-sig"))
server = config["mcp_servers"]["technical_seo"]
fields = ("command", "args", "cwd", "enabled", "required", "startup_readiness", "startup_timeout_sec", "tool_timeout_sec")
print(json.dumps({key: server[key] for key in fields if key in server}, indent=2))
'@ | & $seoPython -B -
```

Use the actual `command`, `args` and `cwd` shown by local inspection. The configured command currently has no secret arguments. Do not share output if a future configuration introduces secret arguments. Do not reinstall dependencies when the interpreter works and the actual exception identifies storage ownership.

## 3. Find current server processes and their parent application

Before starting another server, inspect existing processes. This filter reads command lines to identify the server but displays only process identity, executable path and creation time:

```powershell
$seoProcesses = @(Get-CimInstance Win32_Process | Where-Object {
    $_.Name -match '^python(w)?\.exe$' -and
    $_.CommandLine -match '(?i)(-m\s+technical_seo\.server\b|technical_seo[\\/]server\.py)'
})
$seoProcesses | Select-Object ProcessId, ParentProcessId, Name, ExecutablePath, CreationDate |
    Format-Table -AutoSize
```

A Windows virtual environment may have both a Python launcher and a Python runtime. The server's parent may therefore be another Python process before you reach Codex. A process being present does not prove it is abandoned or idle.

Choose one **freshly displayed** server PID and inspect its ancestor chain:

```powershell
[int]$seoServerPid = Read-Host 'Enter a current Technical SEO server PID from the table'
$seoSelected = @($seoProcesses | Where-Object ProcessId -eq $seoServerPid)
if ($seoSelected.Count -ne 1) { throw 'PID was not in the inspected server list. Refresh discovery.' }
$seoAncestors = @()
$seoSeen = @{}
$seoNextPid = $seoServerPid
$seoChildCreated = $null
while ($seoNextPid -gt 0 -and -not $seoSeen.ContainsKey($seoNextPid)) {
    $seoSeen[$seoNextPid] = $true
    $seoCurrent = Get-CimInstance Win32_Process -Filter "ProcessId = $seoNextPid"
    if ($null -eq $seoCurrent) { break }
    if ($null -ne $seoChildCreated -and $seoCurrent.CreationDate -gt $seoChildCreated) {
        throw 'Parent PID appears reused. Refresh process discovery.'
    }
    $seoAncestors += $seoCurrent
    $seoChildCreated = $seoCurrent.CreationDate
    $seoNextPid = [int]$seoCurrent.ParentProcessId
}
$seoAncestors | Select-Object ProcessId, ParentProcessId, Name, ExecutablePath, CreationDate |
    Format-Table -AutoSize
```

Identify the actual owning application from this evidence, rather than guessing from the presence of VS Code. If permissions hide the identity or parentage is uncertain, stop and ask the owner; do not elevate or terminate broad process groups.

## 4. Finish work and close the owning application gracefully

Save work. Check all affected Codex sessions and ask their owner whether any task, tool operation or crawl is active. Where an existing live MCP connection is available and retained-job inspection is authorized, use the existing `seo_list_crawls` and `seo_get_job` tools to inspect progress. Do not launch a competing server just to inspect jobs. Missing tools, low CPU usage or quiet logs do not prove there is no active work. If you cannot establish that the tree is idle, stop recovery and report that limitation.

Let active tasks finish or have their owner handle them through the normal application controls. Exit the owning Codex application/session and close VS Code where applicable. For a foreground manual server, press **Ctrl+C** in the terminal where it runs. Inspect processes again using step 3. Closing VS Code alone did not remove the retained Codex/Python tree during the recorded incident.

## 5. Terminate only a confirmed abandoned, idle tree if necessary

This is the fallback after graceful closure fails. Run it from a separate normal PowerShell window, never from the Codex session you intend to terminate. Preserve the currently working Codex session. Confirm that the selected Codex parent owns the retained server and that **every affected session, task and crawl is idle**. Do not terminate all Python, Codex or VS Code processes.

Choose the freshly inspected Codex ancestor, inspect its descendants, and keep its creation time and executable path so a reused PID is not mistaken for the old process:

```powershell
[int]$seoOwnerPid = Read-Host 'Enter the confirmed abandoned Codex ancestor PID'
$seoOwnerMatches = @($seoAncestors | Where-Object {
    $_.ProcessId -eq $seoOwnerPid -and $_.Name -ieq 'codex.exe'
})
if ($seoOwnerMatches.Count -ne 1) { throw 'Target is not the inspected Codex ancestor.' }
$seoOwnerIdentity = $seoOwnerMatches[0]
if ($seoOwnerPid -eq $PID) { throw 'Cannot target this PowerShell process.' }

# Refuse a target that owns the terminal running this command.
$seoShellPid = $PID
$seoShellSeen = @{}
while ($seoShellPid -gt 0 -and -not $seoShellSeen.ContainsKey($seoShellPid)) {
    $seoShellSeen[$seoShellPid] = $true
    if ($seoShellPid -eq $seoOwnerPid) { throw 'Use a separate terminal outside the target tree.' }
    $seoShellProcess = Get-CimInstance Win32_Process -Filter "ProcessId = $seoShellPid"
    if ($null -eq $seoShellProcess) { break }
    $seoShellPid = [int]$seoShellProcess.ParentProcessId
}

$seoSnapshot = @(Get-CimInstance Win32_Process)
$seoTree = @($seoOwnerIdentity)
$seoFrontier = @($seoOwnerPid)
while ($seoFrontier.Count -gt 0) {
    $seoChildren = @($seoSnapshot | Where-Object {
        $_.ParentProcessId -in $seoFrontier -and $_.ProcessId -notin $seoTree.ProcessId
    })
    $seoTree += $seoChildren
    $seoFrontier = @($seoChildren | ForEach-Object { [int]$_.ProcessId })
}
$seoTree | Select-Object ProcessId, ParentProcessId, Name, ExecutablePath, CreationDate |
    Format-Table -AutoSize
```

If this table includes any active work, stop. Only after confirming abandonment and no active tasks/crawls, run the following final identity check and explicit confirmation:

```powershell
$seoConfirm = Read-Host "Type IDLE $seoOwnerPid only after confirming the entire displayed tree is abandoned and idle"
if ($seoConfirm -cne "IDLE $seoOwnerPid") { throw 'Termination not confirmed.' }
$seoOwnerNow = Get-CimInstance Win32_Process -Filter "ProcessId = $seoOwnerPid"
if ($null -eq $seoOwnerNow -or
    $seoOwnerNow.CreationDate -ne $seoOwnerIdentity.CreationDate -or
    $seoOwnerNow.ExecutablePath -ne $seoOwnerIdentity.ExecutablePath) {
    throw 'Target changed or exited. Refresh discovery; do not reuse the PID.'
}
taskkill.exe /PID $seoOwnerPid /T /F
if ($LASTEXITCODE -ne 0) { throw 'Tree termination did not complete. Inspect; do not broaden the target or elevate.' }
```

Verify the captured identities have stopped; a new process with the same number is a different process:

```powershell
$seoRemaining = @(foreach ($seoOld in $seoTree) {
    $seoNow = Get-CimInstance Win32_Process -Filter "ProcessId = $($seoOld.ProcessId)"
    if ($null -ne $seoNow -and $seoNow.CreationDate -eq $seoOld.CreationDate) {
        $seoNow | Select-Object ProcessId, ParentProcessId, Name, ExecutablePath, CreationDate
    }
})
if ($seoRemaining.Count -gt 0) { $seoRemaining | Format-Table -AutoSize; throw 'Inspected processes remain.' }
'All captured process identities have stopped. Repeat step 3 to check for other server instances.'
```

## 6. Start the server manually to inspect the real error

Only do this after confirming no active tasks/crawls need the existing owner, and without an application simultaneously trying to start another instance. Use the configured executable, arguments and directory, currently:

```powershell
$seoPython = 'D:\IT MART24\System_Programs\technical_seo_mcp\.venv-candidate\Scripts\python.exe'
Push-Location -LiteralPath 'D:\IT MART24\System_Programs\technical_seo_mcp'
try {
    & $seoPython -B -m technical_seo.server
} finally {
    Pop-Location
}
```

Read any traceback in that terminal. If it ends with the ownership `StateError`, return to current process discovery rather than deleting a lock file. If no error appears and the terminal waits, this can be normal: an idle **stdio** MCP server waits for a client and may display no output. Remaining operational without the old exception is useful startup evidence, but is not an MCP handshake or full runtime test. Do not type arbitrary text into its protocol input.

Press **Ctrl+C** to stop the manual server. Confirm its launcher/runtime have exited before restarting Codex; otherwise the diagnostic server itself can become the competing owner. Manual server startup may open/recover local storage, so it is a controlled recovery action, not a purely passive listing.

## 7. Restart Codex normally and verify capability availability

After the manual server is stopped, reopen the normal Codex application/VS Code extension. Start one session first. Do not force a restart of a healthy working session merely to activate the optional-startup policy.

Ask Codex: "Use existing MCP capability discovery only. List the seven ITMart24 MCP server names and exposed tool counts. Do not call server operations, health tools, APIs or crawls." The recorded successful counts are in the [incident report](<TECHNICAL-SEO-MCP-STARTUP-2026-12-07.md#recovery-evidence-and-its-limits>).

`codex mcp list` or `codex mcp get technical_seo --json` can inspect configuration, but neither proves a live handshake or complete health. A subprocess may resolve a different `CODEX_HOME`; if a configured server appears missing, check the intended config home before diagnosing a failed connection. Do not print credentials. In CLI 0.160.1, `--strict-config` is not supported for the `mcp` management subcommand.

The local startup policy is now `required = false`, `enabled = true`, `startup_readiness = "connection"`. It is supported by the installed CLI and official documentation. Its activation and behavior when this server is unavailable remain pending the next normal restart; no controlled failure test was performed. Optional-server discovery can use a cached catalog, and actual tool calls still need a live connection.

## Preserve the ownership protection

Do not delete `controller.lock`, disable `FileLease`, weaken storage ownership, terminate all Python processes or reinstall working dependencies as a shortcut. A lock file's presence does not prove an active owner; the operating-system lock and the owning process matter. Multiple instances sharing the same exclusive storage may conflict even after this recovery. A permanent multi-session solution is deferred; do not build a proxy, shared-storage layer or alternative crawler during recovery.

If a task specifically requires `technical_seo` and it is unavailable, report that limitation rather than silently producing fabricated or incomplete results. Capability discovery is not complete downstream API or runtime health verification.
