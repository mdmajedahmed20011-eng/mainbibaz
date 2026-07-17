# Plan: BIBAZ E-Commerce Forensic Audit & Security Fortification

## Objectives

1. Perform forensic audit on `app/`, `components/`, `actions/`, `lib/`, and `prisma/`.
2. Generate `bibaz_audit_report.md` detailing all vulnerabilities.
3. Select one critical vulnerability and implement a server-side verified fix.
4. Programmatically verify the fix works and ensure all builds/lints pass.

## Milestones

### Milestone 1: Exploration & Forensic Audit

- Spawn three parallel `teamwork_preview_explorer` subagents to search and audit distinct scopes:
  - **Explorer 1**: Audits server logic (`actions/`, `lib/`, `prisma/`) focusing on database queries, server actions, authentication, authorization, and API contracts.
  - **Explorer 2**: Audits frontend logic (`app/`, `components/`) focusing on client-side state, pricing manipulation, input validation, and user flows.
  - **Explorer 3**: Audits configuration and general security practices (dependencies, prisma schemas, error handling).
- Synthesize all findings into a unified audit log.

### Milestone 2: Vulnerability Selection & Fix Strategy

- Analyze the findings from the audit.
- Select a critical vulnerability (e.g., checkout/pricing manipulation, authorization bypass).
- Formulate a clear fix strategy.
- Update `PROJECT.md` with the selected milestone fix plan and interface contracts.

### Milestone 3: Fix Implementation

- Spawn a `teamwork_preview_worker` to implement the fix.
- Ensure the worker runs `npm run typecheck` and `npm run lint` to verify that compilation and lint checks pass.
- Worker must write unit/integration tests to verify the fix.

### Milestone 4: Verification & Auditing

- Spawn two independent `teamwork_preview_reviewer` subagents to review correctness, completeness, and layout.
- Spawn a `teamwork_preview_challenger` to write an exploit or programmatic verification script showing that the exploit now fails.
- Spawn a `teamwork_preview_auditor` to check for integrity violations (e.g. hardcoded test results, facade implementations).

### Milestone 5: Final Report & Delivery

- Write the final `bibaz_audit_report.md` to the project root.
- Report completion back to the parent conversation.
