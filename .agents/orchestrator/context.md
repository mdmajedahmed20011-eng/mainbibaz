# Codebase Context: BIBAZ E-Commerce Audit

## Directories to Audit

- `app/`: Next.js page components, routing, client-side rendering.
- `components/`: Reusable UI elements, checkout components, buttons.
- `actions/`: Server Actions, checkout operations, payment processing, database mutations.
- `lib/`: Utility libraries, database client connection (Prisma), validation helpers.
- `prisma/`: Prisma schema files, migrations, database design.

## Target Architecture & Technologies

- Frontend/Backend: Next.js (App Router likely, containing actions/ and app/)
- ORM: Prisma (database interactions)
- Language: TypeScript / JavaScript
- Verification commands: `npm run typecheck` and `npm run lint`

## Objectives

- Perform security audit across these directories.
- Find critical vulnerabilities (e.g. checkout pricing logic, authentication flaws, missing input validation).
- Address one critical issue with a server-side verified fix.
- Ensure type safety and lint checks pass perfectly.
