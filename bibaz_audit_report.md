# BIBAZ E-Commerce Codebase Forensic Audit & Security Fortification Report

This document consolidates the findings of the forensic security audit of the BIBAZ E-Commerce codebase. The audit covers Server Actions, frontend components, configuration files, and database integrations.

---

## Executive Summary

The BIBAZ E-Commerce application relies on Next.js Server Actions and Prisma ORM. A comprehensive multi-agent security audit has identified 15 vulnerabilities, ranging from **Critical** payment and authentication bypasses to **High** administrative authorization flaws and **Medium/Low** logic defects.

The most critical findings include:

1. **Critical Payment Gateway Bypass:** Active sandbox webhook endpoints in production allow external callers to bypass actual payment verification by triggering mocked sandbox webhooks, marking unpaid orders as paid.
2. **Critical 2FA Cookie Authentication Bypass:** A logical flaw in `verify2FACookieValue` (intended for backward compatibility) allows anyone to bypass the 2FA requirement by manually setting a cookie to the user's `userId`.
3. **Critical Price and Inventory Manipulation:** Unchecked quantities in legacy checkout payloads inside Server Actions allow checking out negative quantities, arbitrarily reducing the order subtotal and inflating stock values.
4. **Disabled Middleware Security:** The global middleware file is misnamed as `proxy.ts` instead of `middleware.ts`, disabling all request-level route guards (protecting `/admin` and `/account`) and Content Security Policy (CSP) headers.

---

## Consolidated Vulnerability Audit Log

### 🚨 CRITICAL SEVERITY

#### 1. 2FA Cookie Authentication Bypass (Signature Verification Flaw)

- **File Path:** `lib/permissions.ts`
- **Line Range:** 19-22
- **Impact:** Critical. Allows any user (including admins/managers) to bypass signature verification of the `admin_2fa_verified` cookie by setting the cookie value directly to their `userId`.
- **Evidence:**
  ```typescript
  export function verify2FACookieValue(userId: string, cookieValue?: string): boolean {
    if (!cookieValue) return false;
    // Backward compatibility check during active sessions or HMAC token check
    if (cookieValue === userId) return true; // <-- VULNERABILITY
    const expected = sign2FACookie(userId);
  ```
- **Remediation:** Remove the line `if (cookieValue === userId) return true;` to ensure all cookies undergo cryptographically secure HMAC validation.

#### 2. Price and Inventory Manipulation via Negative Quantity

- **File Path:** `actions/order.actions.ts`
- **Line Range:** 79-99
- **Impact:** Critical. Missing server-side Zod validation on legacy checkout payloads allows checkout with negative quantities. This reduces order subtotals and increases database stock values during the stock decrement transaction (`stock - negativeQuantity = stock + positiveQuantity`).
- **Evidence:**
  ```typescript
  } else if (data.address) {
    // Legacy checkout form format - NO ZOD VALIDATION RUN
    items = (data.items || []).map(
      (item: { variantId?: string; id?: string; quantity: number }) => ({
        variantId: item.variantId || item.id || "",
        quantity: item.quantity, // <-- Untrusted client quantity!
      })
    );
  ```
- **Remediation:** Normalize legacy payloads to match `createOrderSchema` and run validation using `safeParse` on all checkout inputs.

#### 3. Payment Gateway Bypass via Mocked Sandbox Webhooks in Production

- **File Paths:** `lib/payment/bkash.ts`, `lib/payment/nagad.ts`, `app/api/payment/webhook/route.ts`
- **Impact:** Critical. Sandbox checkout components and webhook handlers are active in the production environment. Since the `executeBkash` and `verifyNagadPayment` helpers return mocked successful statuses, any external user can send a POST request to `/api/payment/webhook` to mark any order as paid.
- **Evidence:**
  ```typescript
  // lib/payment/bkash.ts
  export async function executePayment(paymentID: string) {
    try {
      // Mock execution for sandbox
      return { success: true, trxID: `TRX${Date.now().toString(16).toUpperCase()}`, ... };
  ```
- **Remediation:** Remove sandbox routes from the production build. Replace mocks with genuine gateway API queries. Secure the webhook with payload signature verification or provider IP restrictions.

---

### 🔥 HIGH SEVERITY

#### 4. Complete 2FA Bypass in Admin Server Actions (Local Permission Helpers Misuse)

- **File Paths:** `actions/coupon.actions.ts`, `actions/product.actions.ts`, `actions/homepage.actions.ts`, `actions/campaign.actions.ts`, `actions/customer.actions.ts`, `actions/staff.actions.ts`, `actions/settings.actions.ts`, `actions/heatmap.actions.ts`
- **Impact:** High. Administrative Server Actions implement local versions of `requireAdmin` or perform direct session checks that inspect the JWT role property but ignore 2FA verification (`verify2FASession`). This allows staff/admins to execute actions without 2FA verification.
- **Evidence:**
  ```typescript
  // actions/coupon.actions.ts
  async function requireAdmin(): Promise<...> {
    const session = await auth();
    ...
    // Authorized directly without checking verify2FASession!
    return { authorized: true, error: null, userId: session.user.id };
  }
  ```
- **Remediation:** Replace all local authorization checks with the centralized helpers `requireAdmin` and `requirePermission` imported from `lib/permissions.ts`.

#### 5. Unprotected Database Seeding API Endpoint with Hardcoded Fallback Secret

- **File Path:** `app/api/seed/route.ts`
- **Impact:** High. The database seed endpoint clears and resets the product database. It permits bypassing role validation if a `secret` query parameter matches a hardcoded fallback value `"bibaz2026"`.
- **Evidence:**
  ```typescript
  const expectedSecret = process.env.SEED_SECRET || "bibaz2026";
  if (!isAdmin && secret !== expectedSecret) { ... }
  await prisma.productVariant.deleteMany();
  ```
- **Remediation:** Disable this route in production (e.g. check `process.env.NODE_ENV !== 'production'`) and remove all hardcoded fallback secrets.

#### 6. Disabled Global Middleware Protection due to Mismatched Filename

- **File Path:** `proxy.ts` (Project root)
- **Impact:** High. Next.js expects the middleware file to be named `middleware.ts`. Because it is named `proxy.ts` and excluded in `tsconfig.json`, all request-level page protections for `/admin` and `/account`, as well as CSP headers, are completely inactive.
- **Evidence:**
  - Filename is `proxy.ts` instead of `middleware.ts`.
  - Ignored in compilation and execution.
  * **Remediation:** Rename `proxy.ts` to `middleware.ts` and remove it from the TS compile exclusions.

#### 7. Weak Cryptographic Signature Fallback for 2FA Cookies

- **File Path:** `lib/permissions.ts`
- **Impact:** High. The 2FA cookie signer falls back to a hardcoded string `"bibaz-default-secret"` when `AUTH_SECRET` is missing. This allows offline pre-generation of valid 2FA cookies.
- **Evidence:**
  ```typescript
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "bibaz-default-secret";
  ```
- **Remediation:** Remove the hardcoded secret fallback and throw a fatal error on startup if cryptographic secrets are missing.

---

### ⚠️ MEDIUM SEVERITY

#### 8. Unauthenticated Notification Spamming & Cleanup

- **File Path:** `actions/notification.actions.ts`
- **Impact:** Medium. Public Next.js Server Actions `createNotification` and `cleanupOldNotifications` perform database operations without checking for an authenticated administrative session.
- **Remediation:** Enforce session role validation by calling `requireAdmin()` at the start of these functions.

#### 9. Rate Limit Bypass via Header Spoofing

- **File Path:** `lib/rate-limit.ts`
- **Impact:** Medium. The client IP lookup prioritizes user-controlled headers (e.g., `x-forwarded-for`) without validation, allowing attackers to bypass rate limiting by rotating headers.
- **Remediation:** Configure trusted proxy headers or use Next.js built-in request IP properties.

#### 10. Sensitive Data Leakage via `resolveSmartCollectionRules`

- **File Path:** `actions/collection.actions.ts`
- **Impact:** Medium. Allows any authenticated customer to search and retrieve product IDs of draft, hidden, or archived products by calling the collections endpoint.
- **Remediation:** Restrict the API to staff roles (e.g., MANAGER, ADMIN, SUPER_ADMIN).

#### 11. Cart Quantity Manipulation via `syncCart` & `updateFullCart`

- **File Path:** `actions/cart.actions.ts`
- **Impact:** Medium. Background cart synchronization accepts raw client-side quantities without checking bounds, allowing negative or excessive values in the database.
- **Remediation:** Validate and sanitize quantities before performing database batch inserts.

#### 12. Soft-Deleted/Deactivated User Session Maintenance

- **File Path:** `lib/auth.ts`
- **Impact:** Medium. Deactivated users can log in since the credentials provider does not check the `deletedAt` flag, and JWT callback demotes the user to CUSTOMER instead of terminating the session.
- **Remediation:** Verify `deletedAt` during login, and invalidate the session token inside the JWT callback if the user is soft-deleted.

---

### ℹ️ LOW SEVERITY

#### 13. Missing Stock Constraints on Manual Stock Updates

- **File Path:** `actions/product.actions.ts`
- **Impact:** Low. Allows staff to set variant stock to negative values manually.
- **Remediation:** Enforce `stock >= 0` verification.

#### 14. Broken Abandoned Cart Recovery URL Integration

- **File Path:** `app/api/cron/abandoned-carts/route.ts` & `components/cart/cart-page-content.tsx`
- **Impact:** Low. Abandoned cart emails contain recovery links that point to `/cart?recover=<token>`. However, the cart component does not extract or process the token, leading to an empty cart page.
- **Remediation:** Add search parameter extraction to populate the cart store from the recovery token.

#### 15. Dummy Coupon Form on Shopping Cart Page

- **File Path:** `components/cart/cart-page-content.tsx`
- **Impact:** Low. The coupon input field and apply button are static HTML elements not bound to any state or handler.
- **Remediation:** Bind elements to state and wire up to the coupon validation action.
