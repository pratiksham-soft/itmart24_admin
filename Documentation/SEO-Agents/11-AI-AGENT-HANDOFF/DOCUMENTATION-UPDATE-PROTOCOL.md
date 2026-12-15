# Documentation update protocol

Documentation version: 1.0.0 | Updated: 2026-12-07 | Last verified: local evidence inspection 2026-12-07; provider observations retain their own dates.

Evidence: Current local source/configuration metadata and retained evidence, inspected without provider calls. Related phases: Phase 1 through Phase 3D.2 as identified below. Limitations: source/configuration presence is not a fresh connection or hosted-rendering test. This documentation grants no execution permission.

## Level 1 - Leave a clear note for the next person

When something important changes, update its one main document and the short project state. Do not rewrite the entire library after every small task.

## Level 2 - Required updates

| Change | Update |
|---|---|
| Tool/server added, removed, enabled or deprecated | Server guide, registry/schema counts, inventory, state, router |
| Configuration/auth/capability change | Server guide, sanitized metadata, recovery/security, registry |
| Source correction | Implementation history, affected technical guide, state and rollback reference |
| Production deployment | Dated receipt reference, production state, implementation history; distinguish readback/HTML/runtime |
| New report or significant issue | Report catalog, authority/limitation note, roadmap/status overlay |
| Roadmap phase completed | State, roadmap, handoff, quick context |

Every meaningful change updates CHANGELOG, MASTER-HANDOFF and PROJECT_STATE; update QUICK-CONTEXT when its facts change. TOOL_REGISTRY changes only when tool/config/contracts/status evidence changes, not because a content paragraph changed. Retain all original report files, historical classifications and39 IDs/priorities.

## Level 3 - Validation and versioning

Each major document records documentation version, update date, evidence and actual verification date. Use explicit configured/historically verified/currently verified/local/deployed/held/unknown states. Preserve null for unknown values. A new readback does not establish rendered output. JSON inventory inputs must match source or exposed declarations; mark unestablished output schemas instead of inventing them.

Run the documentation validator from this directory only after reviewing its documentation-only scope. It checks required files, JSON/schema shape, links, tool identifiers and secret patterns; full preservation hashing is a separate local check. These scripts do not connect providers, launch browsers or import application servers. Inspect generated diffs before accepting. Do not run all collectors automatically: installed schema/source changes need review, and existing helper examples are not an invitation to reinstall/requalify integrations.

Use a minor documentation version for meaningful capability/state additions and a patch version for corrections; record evidence. A major schema change requires schemaVersion update and migration notes. Never replace unknown historical dates with filesystem timestamps. Keep one authoritative technical subject document, link elsewhere, and fix stale summaries.
