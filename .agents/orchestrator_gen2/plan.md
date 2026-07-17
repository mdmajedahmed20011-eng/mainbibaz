# Plan: BIBAZ E-Commerce Forensic Audit & Security Fortification (Gen 2)

## Objectives

1. Initialize the workspace and recover state from the previous orchestrator.
2. Read the completed forensic audit reports from the three Explorer subagents.
3. Consolidate these findings into a unified audit log and write the final `bibaz_audit_report.md` to the project root.
4. Select a critical vulnerability to fix (specifically: 2FA Cookie Authentication Bypass / Signature Verification Flaw).
5. Spawn a `teamwork_preview_worker` to implement a robust server-side PoC fix.
6. Verify the fix using a multi-agent verification pipeline (Reviewer, Challenger, Auditor).
7. Generate and deliver the final status report.

## Milestones

### Milestone 1: State Recovery & Audit Synthesis

- [x] Initialize workspace in `.agents/orchestrator_gen2/` and read previous state.
- [x] Read audit reports from Explorer 1, 2, and 3.
- [ ] Consolidate all findings into `bibaz_audit_report.md` and write to the project root.

### Milestone 2: Vulnerability Selection & Fix Specification

- [ ] Select 2FA Cookie Authentication Bypass (Signature Verification Flaw) in `lib/permissions.ts` as the target critical vulnerability.
- [ ] Write a detailed specification for the fix, including interface contracts, and update `PROJECT.md`.

### Milestone 3: Fix Implementation

- [ ] Spawn a `teamwork_preview_worker` to implement the fix.
- [ ] Require the worker to run `npm run typecheck` and `npm run lint` to verify that compilation and lint checks pass.
- [ ] Worker must write unit/integration tests to verify the fix.

### Milestone 4: Verification & Auditing

- [ ] Spawn two independent `teamwork_preview_reviewer` subagents to review correctness, completeness, and layout.
- [ ] Spawn a `teamwork_preview_challenger` to write an exploit/verification script.
- [ ] Spawn a `teamwork_preview_auditor` to check for integrity violations.

### Milestone 5: Final Delivery

- [ ] Update `progress.md` regularly and verify everything passes.
- [ ] Report completion to the parent conversation.
