# Original User Request

## Initial Request — 2026-07-17T05:04:17+06:00

# Teamwork Project Prompt

Conduct a comprehensive codebase forensic audit, security fortification, and reliability overhaul of the BIBAZ E-Commerce application. The primary deliverable is a comprehensive report detailing the issues found, accompanied by a proof-of-concept fix for one critical issue.

Working directory: D:\d\bibaz-main
Integrity mode: development

## Requirements

### R1. Comprehensive Audit Report

Generate a detailed report documenting security vulnerabilities, reliability issues, state desynchronization bugs, and architectural flaws across the `app/`, `components/`, `actions/`, `lib/`, and `prisma/` directories. Categorize findings by severity.

### R2. Proof-of-Concept Fix

Select one critical issue identified in the audit (e.g., client-side price manipulation in the checkout flow) and implement a robust, server-side verified fix. The fix should demonstrate enterprise-grade security and reliability standards.

## Acceptance Criteria

### Audit Report

- [ ] The report exists as a markdown artifact named `bibaz_audit_report.md`.
- [ ] The report categorizes findings by severity (e.g., Critical, High, Medium, Low).
- [ ] The report covers, at minimum, issues related to authentication, checkout/pricing, and input validation.

### Proof-of-Concept Fix

- [ ] The codebase contains code changes addressing at least one critical vulnerability identified in the report.
- [ ] The fix can be verified programmatically (e.g., by attempting an exploit that previously succeeded, which now fails and returns the appropriate error or safe state).
- [ ] The application compiles without TypeScript or ESLint errors (`npm run typecheck && npm run lint`).
