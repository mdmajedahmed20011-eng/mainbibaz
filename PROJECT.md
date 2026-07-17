# Project: BIBAZ E-Commerce Forensic Audit & Security Fortification

## Architecture

BIBAZ is a Next.js e-commerce application using Prisma for ORM, with client-side UI, server actions, and shared libraries.

- Frontend: Next.js pages and reusable components (`app/`, `components/`)
- Backend/Server Logic: Next.js Server Actions (`actions/`)
- Data Layer: Prisma Schema and Client (`prisma/`, `lib/`)

## Milestones

| #   | Name                    | Scope                                                              | Dependencies | Status      |
| --- | ----------------------- | ------------------------------------------------------------------ | ------------ | ----------- |
| 1   | Forensic Audit          | Codebase scan across app, components, actions, lib, prisma         | None         | DONE        |
| 2   | Vulnerability Selection | Review audit findings and select a critical vulnerability          | 1            | DONE        |
| 3   | Fix Implementation      | Implement robust server-side verified fix                          | 2            | IN_PROGRESS |
| 4   | Verification & Auditing | Run reviewers, challenger exploit verification, and auditor checks | 3            | PLANNED     |
| 5   | Final Report & Delivery | Generate bibaz_audit_report.md and complete request                | 4            | PLANNED     |

## Code Layout

- `.agents/orchestrator_gen2/` - Orchestrator's workspace for coordination
- `app/` - Next.js App router and pages
- `components/` - React components
- `actions/` - Server Actions
- `lib/` - Libraries, Prisma Client instantiation
- `prisma/` - Database schema and migration scripts
