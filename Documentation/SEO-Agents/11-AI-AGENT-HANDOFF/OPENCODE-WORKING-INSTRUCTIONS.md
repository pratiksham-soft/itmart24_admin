# Opencode working instructions

Documentation version: 2.5.0 | Updated: 2026-12-13 | Last verified: local evidence inspection 2026-12-13 (previous 2026-12-12); provider observations retain their own dates.

Evidence: Current local source/configuration metadata and retained evidence, inspected without provider calls. Related phases: Phase 1 through Phase 3D.2 as identified below. Limitations: source/configuration presence is not a fresh connection or hosted-rendering test. This documentation grants no execution permission.

## Level 1 - Your role

Under the permanent risk-based hybrid model (approved 2026-12-13), you are the default implementation agent unless an assignment explicitly routes otherwise. Lead low- and medium-risk development (styling, presentation, ordinary copy/docs, ordinary features, analytics integration, moderate backend changes) and perform independent read-only focused QA for high-risk work. Reuse existing editorial, analytics and comparison systems before adding functionality. ChatGPT supports strategy, priorities, requirements, risk classification and business decisions. Do not make both coding agents implement the same task independently.

## Level 2 - Start and finish one task

Read README -> QUICK-CONTEXT -> PROJECT_STATE.json -> TOOL_REGISTRY.json -> relevant implementation history and task router. Confirm the actual requested outcome and authorization. Search existing reports/source first. Preserve all 39 backlog IDs/priorities and dirty changes. Document missing evidence honestly. Do not replace implementation with endless reviews or expand a focused fix into a full audit.

Use sequential implementation then independent verification. Never edit the same files concurrently with another agent. A verifier identifies concrete findings and prepares a precise correction handoff; it does not make source corrections under the permanent policy. The owner controls business facts, deployment and provider-write permissions.

Authoritative permanent policy (2026-12-13 risk-based hybrid model): ChatGPT manages architecture, strategy, assignment scope, risk classification and acceptance decisions. The owner holds business facts, final milestone acceptance and deployment/provider permissions. OpenCode is the default implementer and also performs independent read-only QA when assigned. Codex independently verifies medium/high-risk work in read-only mode and is the preferred implementer for high-risk work only when the assignment explicitly authorizes it. Codex implementation is never implied by a risk classification, and an earlier exception does not authorize future implementation.

## Level 3 - Tool and release rules

Current server names and schemas are in TOOL_REGISTRY. Examples are not execution permission. Do not duplicate analytics-mcp because google-analytics-mcp has another executable name. Do not enable held Clarity or unsafe browser tools. Respect sandbox/interception gates, API quotas, credential privacy and source/production distinctions. No SEO refresh, product synchronization, real registrations/payments, affiliate navigation or production changes without explicit scope.

Current business: zero direct-selling products; no inferred seller, currency, stock or policy. Preserve intentional empty-collection noindex. A passing fixture is not platform parity; an uploaded file is not hosted behavior. Update relevant docs, state, registry if capabilities changed, history/changelog/handoff after meaningful work. Keep historical evidence immutable.

## Read-Only Verification Policy (permanent agent responsibility)

Independent verification is strictly read-only. The verifier may inspect source code, analyze implementation, execute safely isolated existing tests, perform non-mutating type checks, and prepare verification reports, but MUST NOT modify application source files, test source files, configurations, dependencies, security rules, or deployment scripts.

The verifier must NOT implement corrections itself. For every genuine defect discovered, the verifier must prepare a precise correction handoff containing: defect description; severity and practical consequence; exact affected files, functions, and line references; evidence demonstrating the defect; recommended correction; required regression tests; acceptance criteria. Corrections are routed to the designated implementation agent for that task (OpenCode by default, or Codex only under explicit owner authorization for high-risk work). After one focused correction cycle, reassess stubborn issues and seek explicit authorization before switching agents.

Verification reports and authorized permanent project documentation may be created/updated; this does not authorize application source-code editing. No production modifications or deployments are authorized. Future verification after corrections must focus only on affected areas and necessary regression checks to conserve Codex credits while maintaining enterprise-level implementation quality.

## Permanent risk-based hybrid working model (approved 2026-12-13)

This is the active normative policy. It supersedes the earlier fixed-role wording and the 2026-12-12 assignment-specific trial, whose history is preserved below.

- ChatGPT: business strategy, requirements, architecture, risk classification, roadmap, and acceptance recommendations/decisions. Owner: business facts, final milestone acceptance, deployment and provider permissions.
- Risk is assessed per assignment, not solely by file type or agent name.
- Low risk (visual styling, responsive presentation, ordinary copy/docs without sensitive behavior): OpenCode implements and tests; owner acceptance as applicable.
- Medium risk (ordinary features, analytics integration, moderate backend changes): OpenCode implements; Codex targeted independent read-only verification; owner acceptance.
- High risk (state machines, synchronization, concurrency/transaction correctness, authentication/authorization architecture, publication coordination, financial correctness): Codex preferred when explicitly authorized for that assignment; OpenCode independent read-only focused QA; owner acceptance.
- Codex implementation is never implied by a risk classification. It requires a separate explicit owner assignment-specific authorization. OpenCode remains the default implementation agent unless the assignment explicitly routes otherwise. Never have two agents implement the same task simultaneously.
- Independent verifier (either agent): read-only. Does not edit source/tests/config/dependencies/security/deployment scripts. May read, run approved isolated tests, write evidence/reports, and a precise correction handoff routed to the designated implementation agent. One focused correction cycle, then reassess. Owner testing appropriate to risk. No deployment/production/paid-provider permission is inferred.

### Historical trial record (2026-12-12, ended)

The owner separately authorized a one-time Codex implementation of IV-04/IV-07/IV-09 on 2026-12-12; the prior A2 exception was not reused. Results: implementation-agent 534/534 (451 retained+83 new), TypeScript exit 0/zero diagnostics, reused frontend build. Independent OpenCode focused QA: 83/83 plus 4/4 probes and 16/16 CLI. Owner M01-M16: 16/16 PASS on 2026-12-13; B01/B02 BLOCKED. The owner then approved bounded local acceptance and the permanent hybrid model. The trial is ended; its outcome is recorded without a general superiority claim (time/credit savings were not measured). ChatGPT's earlier bounded local source acceptance of Phase4C.3A-2 (after OpenCode 183/183) is preserved; the 451 implementation-agent and 183 independent executions overlap and are not 634 unique tests. Original/Round1/Round2 independent failure history and the A2-02/T01/IV-02/Admin-IV-17 decisions remain preserved.

No roadmap advancement, production access, real provider initialization/mutation, deployment, migration, ownership activation, editorial publication or Git mutation is authorized. Publication remains uncertain/guarded; independent readback and reconciliation remain deferred. Evidence: `D:\IT MART24\System_Programs\itmart24_seo_audit\phase-4c3a-3-writer-safety`, `phase-4c3a-3-independent-qa`, `phase-4c3a-3-owner-acceptance`.

## Prior implementation status (2026-12-11) — preserved historical status

Documentation version 2.3.0. This entry updates current status only; the 2026-12-09 entry below is preserved as history.

- Independent failure history (preserved): the original and Round 1/Round 2 independent verifications failed IV-03, IV-05, the narrow IV-01 malformed-status contract and documentation. Round 2 report `phase-4c3a-2-correction-round-2-verification/INDEPENDENT_VERIFICATION_REPORT.md` is 32,300 bytes / SHA-256 `44f8706a2d78125a76148b19bb863b19bba9b30fe7974767251ee65ab87f4dec`. IV-03.A2-02 and IV-03-IV-05.A2-T01 were independently accepted. IV-02 and the Admin portion of IV-17 credential isolation remain preserved; full IV-17 is not resolved.
- Owner-authorized exceptional Codex implementation (2026-12-10): a one-time exception authorized Codex to implement the corrections. The exception has ended and normal permanent agent responsibilities are restored. It does not authorize future source modifications. OpenCode remains the normal implementation agent; ChatGPT and the owner retain roadmap and acceptance authority; production authorization remains separate and explicit.
- Reported local correction: Codex reports IV-03.A2-01, IV-03.A2-03, IV-03.A2-04 and IV-05.A2-01, plus the associated narrow IV-01 status restoration, locally corrected with zero remaining authorized source corrections.
- Implementation-agent verification (NOT independent): 451 unique passing tests (268 retained: Admin 165, Vendor 27, shared 59, UI 17; 183 new: 179 cross-application + 4 publication authority; final combined backend 348), zero failed/skipped/todo/cancelled/excluded/removed, backend TypeScript exit 0 with zero diagnostics, frontend build exit 0 with retained warnings. Test-first evidence covers 171 cases before their associated corrections; 12 cases were added after implementation.
- Independent targeted OpenCode review (2026-12-11): the four application files and directly affected interfaces were reviewed against the operation authority contract. IV-03.A2-01, IV-03.A2-03, IV-03.A2-04, IV-05.A2-01 and the associated narrow IV-01 PASS for the bounded local contract, with an independent 183/183 focused execution. Bounded local technical acceptance is recommended.
- Final ChatGPT/owner acceptance: PENDING.
- DOC.A2-01: locally corrected by this documentation update (version 2.3.0). Independent documentation verification is PENDING.
- Not implemented or certified: independent publication readback (publication remains uncertain and guarded), legacy recovery/migration, creation-policy redesign, security qualification, coordinated deployment, ownership activation or publication.

Required references: original 19-correction inventory; original seven-sub-correction inventory; Round 1 five-group remaining inventory; Round 2 independent verification report and remaining inventory; exceptional Codex implementation evidence; exceptional operation authority contract; exceptional regression results; exceptional remaining corrections; final source evidence reconciliation (`phase-4c3a-2-acceptance-and-documentation/FINAL_SOURCE_EVIDENCE_RECONCILIATION.json`); focused acceptance review (`phase-4c3a-2-acceptance-and-documentation/FOCUSED_ACCEPTANCE_REVIEW.md`).

## Earlier implementation status (2026-12-09, preserved)

Round 1 independent verification of the Phase 4C.3A-2 corrective work FAILED IV-03, IV-05 and the narrow IV-01 malformed-status contract; IV-03.A2-02 and IV-03-IV-05.A2-T01 were independently accepted. Corrective Implementation Round 2 addressed the five remaining groups (IV-03.A2-01, IV-03.A2-03, IV-03.A2-04, IV-05.A2-01, DOC.A2-01) with a persisted operation lifecycle, retired standalone guard creation, complete context fencing and schema-derived ownership validity. Local implementation-agent checks: Admin 149/149, Round 2 focused suite 16/16, Vendor 27/27, shared parity 59/59, UI status 17/17, backend TypeScript exit 0, frontend production build exit 0. IV-03 and IV-05 are NOT accepted until independent re-verification. IV-02 and Admin IV-17 isolation remain preserved; full IV-17 is not resolved. Deferred, not implemented: IV-04, IV-07, IV-09, IV-12, IV-14. Read PROJECT_STATE.json and the Round 2 evidence before resuming; do not activate ownership or publish.
