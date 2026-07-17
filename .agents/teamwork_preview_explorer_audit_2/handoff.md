# Handoff Report — Explorer 2 (Frontend Code Audit)

This report summarizes the security audit findings for the BIBAZ E-Commerce frontend pages, components, and server actions.

## 1. Observation

We observed the following exact code paths, parameters, and defaults:

1. **Mocked Payment Verification**:
   - In `lib/payment/bkash.ts` (lines 49–64), `executePayment(paymentID)` returns `success: true` unconditionally.
   - In `lib/payment/nagad.ts` (lines 23–36), `verifyNagadPayment(_paymentRefId)` returns `success: true` unconditionally.
   - In `app/api/payment/webhook/route.ts` (lines 36–65, 97–126), the POST handler queries the DB for `orderId`, runs the mock verify functions, and then executes database updates setting `paymentStatus: "PAID"` and `status: "PROCESSING"`.
   - In `app/payment/bkash/sandbox/page.tsx` (lines 15–34) and `app/payment/nagad/sandbox/page.tsx`, the client triggers a POST fetch request to the webhook directly.
2. **Local Administrator Check Bypassing 2FA**:
   - In `lib/permissions.ts` (lines 28–43, 105–143), the central checks (`requirePermission` and `requireAdmin`) call `verify2FASession` which queries the database for `deletedAt` and checks the cookie `admin_2fa_verified`.
   - In `actions/product.actions.ts` (lines 365–379), `actions/coupon.actions.ts` (lines 120–132), and `actions/homepage.actions.ts` (lines 9–18), a custom local `requireAdmin()` helper is defined that bypasses the cookie validation and deactivation check entirely.
   - In `actions/staff.actions.ts` (lines 14–19, 37–42, 106–116), direct role checking is performed without importing permission helpers, bypassing 2FA checks for staff and role modifications.
3. **Seeding Database Route**:
   - In `app/api/seed/route.ts` (lines 11–16, 20–23), the database deletion is guarded by a secret parameter defaulting to `"bibaz2026"`: `const expectedSecret = process.env.SEED_SECRET || "bibaz2026";`.
4. **Weak Cryptographic Signature Fallback**:
   - In `lib/permissions.ts` (lines 13–17), `sign2FACookie` falls back to the static string `"bibaz-default-secret"`.
5. **Abandoned Cart Cron API**:
   - In `app/api/cron/abandoned-carts/route.ts` (lines 8–15), authentication falls back to `"bibaz_cron_secret_2026"`.
6. **Soft-Deleted User Authentication**:
   - In `lib/auth.ts` (lines 47–59, 136–154), deactivation/soft-deletion (`deletedAt`) is not verified during credential login. In the JWT session callback, soft-deleted users are merely demoted to `"CUSTOMER"`, remaining authenticated.
7. **Broken Cart Recovery Integration**:
   - The email recovery URL in `app/api/cron/abandoned-carts/route.ts` (line 45) points to `/cart?recover=${cart.recoveryToken}`. No frontend code in `app/(storefront)/cart/page.tsx` or `components/cart/cart-page-content.tsx` handles this parameter.
8. **Dummy Cart Page Promo Code Form**:
   - In `components/cart/cart-page-content.tsx` (lines 204–213), the promo code form has no input bindings or click triggers.

## 2. Logic Chain

- **Observation 1** shows that the payment webhook processes POST requests using mock functions that return success unconditionally, while sandbox pages allow initiating these webhooks with arbitrary order parameters. Therefore, an attacker can bypass payments in production by invoking the sandbox URL with their own order number.
- **Observation 2** shows that although a central 2FA verification system is implemented, several server actions rely on private helpers or direct checks that do not run `verify2FASession`. Therefore, logged-in admins or attackers with stolen admin session cookies can execute sensitive server actions directly via HTTP requests, bypassing 2FA validation entirely.
- **Observation 3** shows that the database-wipe seeding endpoint accepts `"bibaz2026"` as a fallback secret in plain text. Therefore, an unauthenticated user can wipe and reset the categories, products, and variants by making a GET request.
- **Observation 4** shows that cookie signing falls back to a public key `"bibaz-default-secret"`. Therefore, if environmental secrets are missing, any client can construct a valid 2FA bypass cookie.
- **Observation 5** shows that cron triggers fall back to `"bibaz_cron_secret_2026"`, enabling unauthorized email spam triggers.
- **Observation 6** shows that user deactivation is missing in authorization adapters. Therefore, soft-deleted users continue to maintain valid sessions.
- **Observation 7** shows that cart recovery parameters are omitted on the front end, leading to a broken customer recovery experience.
- **Observation 8** shows that the promotion coupon form in `/cart` is not wired to any handler, leaving it completely non-functional.

## 3. Caveats

No live exploitation testing was conducted against production systems, and we assume standard Next.js routing and NextAuth middleware behaviors.

## 4. Conclusion

The BIBAZ e-commerce frontend contains critical payment and authorization bypasses (including a 2FA bypass and database deletion route) that must be addressed before deployment. All server actions must consume central validation utilities, and payment callbacks must communicate with real gateway providers.

## 5. Verification Method

1. Inspect the written report at `/D:/d/bibaz-main/.agents/teamwork_preview_explorer_audit_2/audit_report.md`.
2. Inspect the codebase paths identified in Section 1 to confirm verbatim patterns.
