# Codebase Context: BIBAZ E-Commerce Audit & Fortification (Gen 2)

## Directories to Audit & Fortify

- `app/`: Next.js page components, routing, client-side rendering, sandbox payment bypass, seed endpoint.
- `components/`: Reusable UI elements, checkout components, buttons.
- `actions/`: Server Actions, checkout operations, payment processing, database mutations (contains critical 2FA bypasses and price/stock manipulation).
- `lib/`: Utility libraries, database client connection (Prisma), validation helpers (contains 2FA signature check logic in `permissions.ts`).
- `prisma/`: Prisma schema files, migrations, database design.

## Target Architecture & Technologies

- Frontend/Backend: Next.js (App Router, containing actions/ and app/)
- ORM: Prisma (database interactions)
- Language: TypeScript / JavaScript
- Verification commands: `npm run typecheck` and `npm run lint`

## Consolidated Audit Summary

From the three Explorer reports:

1. **Critical:** 2FA Cookie Authentication Bypass (Signature Verification Flaw) in `lib/permissions.ts`.
2. **Critical:** Price & Inventory Manipulation via Negative Quantity (Missing Input Validation) in `actions/order.actions.ts`.
3. **Critical:** Payment Gateway Bypass via Mocked Sandbox Webhooks in Production in `lib/payment/bkash.ts`, `lib/payment/nagad.ts` and `/api/payment/webhook`.
4. **High:** Complete 2FA Bypass in Admin Server Actions (Local Permission Helpers Misuse) in `actions/coupon.actions.ts`, etc.
5. **High:** Unprotected Database Seeding API Endpoint with Hardcoded Fallback Secret in `app/api/seed/route.ts`.
6. **High:** Weak Cryptographic Signature Fallback for 2FA Cookies in `lib/permissions.ts`.
7. **High:** Disabled Global Middleware Protection due to Mismatched Filename (`proxy.ts` instead of `middleware.ts`).
8. **Medium:** Unauthenticated Notification spamming & Cleanup (Missing Authorization) in `actions/notification.actions.ts`.
9. **Medium:** Rate Limit Bypass via Header Spoofing in `lib/rate-limit.ts`.
10. **Medium:** Sensitive Data Leakage via `resolveSmartCollectionRules` in `actions/collection.actions.ts`.
11. **Medium:** Cart Quantity Manipulation via `syncCart` & `updateFullCart` in `actions/cart.actions.ts`.
12. **Medium:** Soft-Deleted/Deactivated User Authentication and Session Maintenance in `lib/auth.ts`.
13. **Low:** Missing Stock Constraints on Manual Stock Updates in `actions/product.actions.ts`.
14. **Low:** Broken Abandoned Cart Recovery URL Integration in `app/api/cron/abandoned-carts/route.ts`.
15. **Low:** Dummy Coupon Form on Shopping Cart Page in `components/cart/cart-page-content.tsx`.
