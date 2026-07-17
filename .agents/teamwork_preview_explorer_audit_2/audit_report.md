# BIBAZ E-Commerce Security Audit Report

This report documents the security audit findings for the BIBAZ E-Commerce frontend pages, components, and server actions, focusing on codebase integrity, authorization bypasses, payment gateway vulnerabilities, and sensitive data exposures.

---

## Executive Summary

The audit identified several security vulnerabilities ranging from **Critical** payment bypasses to **High** 2FA/RBAC authorization bypasses in server actions, along with hardcoded secret fallbacks and authentication oversights.

1. **Critical Vulnerabilities**:
   - Complete Payment Gateway Bypass via mocked sandbox verification webhooks active in production.
   - Administrative Two-Factor Authentication (2FA) and Account Deactivation Bypass in multiple Next.js Server Actions.
2. **High Vulnerabilities**:
   - Unprotected database reset and data deletion through an unprotected database seeding API endpoint relying on a hardcoded default secret.
   - Weak cryptographic signature fallback in the generation of session 2FA cookies.
3. **Medium Vulnerabilities**:
   - Spamming / email triggering risk through an unprotected abandoned cart cron API endpoint.
   - Credentials login and JWT session persistence for deactivated/soft-deleted users.
4. **Low / Functional Vulnerabilities**:
   - Non-functional promotion coupon form elements on the public `/cart` page.
   - Broken abandoned cart recovery integration due to lack of URL query parameter handling.

---

## Detailed Findings & Evidence Chains

### 1. [Critical] Payment Gateway Bypass via Mocked Sandbox Webhooks in Production

#### Vulnerability Description

The application contains sandbox checkout pages (`/payment/bkash/sandbox` and `/payment/nagad/sandbox`) in the compiled client build. When "Confirm Payment" is clicked on these pages, it makes a POST request to `/api/payment/webhook?gateway=bkash` (or `nagad`).
On the server side, the payment execution and verification logic (in `lib/payment/bkash.ts` and `lib/payment/nagad.ts`) is fully mocked to unconditionally return `success: true` with a generated fake transaction ID. The webhook handler updates the order's `paymentStatus` to `"PAID"` and transitions its status to `"PROCESSING"`. Because these routes and endpoints are active and accessible in the production environment, any user can construct the sandbox URL with their own order number and amount, execute the callback, and bypass payment validation completely.

#### Evidence Chain

- **File**: `lib/payment/bkash.ts` (Lines 49–64)
  ```typescript
  export async function executePayment(paymentID: string) {
    try {
      // Mock execution for sandbox
      return {
        success: true,
        trxID: `TRX${Date.now().toString(16).toUpperCase()}`,
        transactionStatus: "Completed",
        amount: "1000",
        currency: "BDT",
        paymentID,
      };
    } catch (error) { ... }
  }
  ```
- **File**: `lib/payment/nagad.ts` (Lines 23–36)
  ```typescript
  export async function verifyNagadPayment(_paymentRefId: string) {
    try {
      // Mock verification
      return {
        success: true,
        status: "Success",
        amount: "1000",
        trxId: `NTRX${Date.now().toString(16).toUpperCase()}`,
      };
    } catch (error) { ... }
  }
  ```
- **File**: `app/api/payment/webhook/route.ts` (Lines 36–65, 97–126)
  The POST handler verifies the payment status using these mocked integrations:
  ```typescript
  const result = await executeBkash(paymentID);
  if (result.success) {
    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: { paymentStatus: "PAID", status: "PROCESSING" },
      });
      // ... updates payment and creates timeline entries
  ```
- **File**: `app/payment/bkash/sandbox/page.tsx` (Lines 15–34) & `app/payment/nagad/sandbox/page.tsx`
  The frontend component calls the webhook directly with the client-supplied parameters:
  ```typescript
  const res = await fetch(`/api/payment/webhook?gateway=bkash`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ paymentID: `PAY-${Date.now()}`, orderId }),
  });
  ```

#### Remediation Recommendation

- Disable sandbox files and components in the production build (e.g., wrap them with environmental guards or completely delete the sandbox page files from the repository).
- Replace mock payment verification methods in `lib/payment/bkash.ts` and `lib/payment/nagad.ts` with authentic API queries to bKash and Nagad gateways using production credentials.
- Validate that the payment webhook endpoint only processes payloads whose cryptographic signatures match the gateway provider's public key or shared secret, and restrict input endpoints.

---

### 2. [Critical] Administrative 2FA & Account Deactivation Bypass in Server Actions

#### Vulnerability Description

The application maintains a centralized access control structure in `lib/permissions.ts` (using `requirePermission` and `requireAdmin` helpers) which forces checking user status (`deletedAt` check) and verifying 2FA session tokens (`verify2FASession`). However, multiple Next.js Server Actions (e.g., managing campaigns, categories, collections, coupons, homepage layouts, and staff roles) define local versions of `requireAdmin` or manually inspect the `session.user.role` object cached in the JWT session. Because these local routines bypass database calls, deactivated administrators (whose sessions have not expired) can still execute sensitive actions. Furthermore, administrators who have 2FA enabled can bypass the 2FA requirement entirely because Server Actions can be directly posted to, bypassing the layout-level `<Admin2FAVerify />` client component check.

#### Evidence Chain

- **File**: `lib/permissions.ts` (Lines 28–43, 105–143)
  The central handlers check for account deactivation (`deletedAt`) and enforce 2FA verification:
  ```typescript
  async function verify2FASession(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { isTwoFactorEnabled: true, deletedAt: true },
    });
    if (!user || user.deletedAt) {
      throw new Error("User account is disabled or deleted");
    }
    if (user.isTwoFactorEnabled) {
      const cookieStore = await cookies();
      const cookieValue = cookieStore.get("admin_2fa_verified")?.value;
      if (!verify2FACookieValue(userId, cookieValue)) {
        throw new Error("2FA verification required");
      }
    }
  }
  ```
- **File**: `actions/product.actions.ts` (Lines 365–379)
  Defines a local version of `requireAdmin` that completely ignores `verify2FASession`:
  ```typescript
  async function requireAdmin(): Promise<
    | { authorized: true; error: null; userId: string }
    | { authorized: false; error: string; userId: null }
  > {
    const session = await auth();
    if (!session?.user?.id) {
      return { authorized: false, error: "Not authenticated", userId: null };
    }
    const role = (session.user as { role?: string }).role;
    const adminRoles = ["ADMIN", "SUPER_ADMIN", "MANAGER"];
    if (!adminRoles.includes(role || "")) {
      return { authorized: false, error: "Insufficient permissions", userId: null };
    }
    return { authorized: true, error: null, userId: session.user.id };
  }
  ```
- **File**: `actions/coupon.actions.ts` (Lines 120–132) & `actions/homepage.actions.ts` (Lines 9–18)
  Implement identical local `requireAdmin` functions that skip 2FA verification.
- **File**: `actions/staff.actions.ts` (Lines 14–19, 37–42, 106–116)
  Performs direct inline checks on `session?.user` properties without calling the central permissions utility, allowing bypass of the 2FA requirement and soft-deletion constraints for staff operations (such as assigning roles or creating staff accounts).

#### Remediation Recommendation

- Remove all local `requireAdmin` helper functions and direct inline session role inspections inside the `actions/` files.
- Import and use the central `requirePermission` or `requireAdmin` handlers from `@/lib/permissions` in every administrative server action to ensure that 2FA verification (`verify2FASession`) and user deactivation checks are consistently enforced.

---

### 3. [High] Unprotected Database Seeding API Endpoint with Hardcoded Fallback Secret

#### Vulnerability Description

The endpoint `/api/seed` provides a routing gateway to clear and reset the product database. Although it checks for an administration role, it allows bypassing this authorization check if a `secret` URL query parameter matches `process.env.SEED_SECRET`. Because this variable falls back to the hardcoded string `"bibaz2026"` in the codebase, any remote visitor can query `GET /api/seed?secret=bibaz2026` to wipe the database. This triggers immediate removal of all `ProductVariant`, `Product`, and `Category` records in the database, resulting in a Denial of Service (DoS) and data deletion event.

#### Evidence Chain

- **File**: `app/api/seed/route.ts` (Lines 11–16, 20–23)

  ```typescript
  const isAdmin = session?.user?.role === "ADMIN" || session?.user?.role === "SUPER_ADMIN";
  const expectedSecret = process.env.SEED_SECRET || "bibaz2026";

  if (!isAdmin && secret !== expectedSecret) {
    return NextResponse.json({ error: "Unauthorized seed request" }, { status: 401 });
  }

  // ... deletes all records:
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  ```

#### Remediation Recommendation

- Remove the `/api/seed` route file entirely from the production environment, or wrap the file inside a strict environment check (e.g. `if (process.env.NODE_ENV !== 'development') return ...`).
- Never define hardcoded fallback secrets in source code files. Ensure that sensitive administrative parameters are strictly derived from environment configurations.

---

### 4. [High] Weak Cryptographic Signature Fallback for 2FA Cookies

#### Vulnerability Description

When a user logs in and completes 2FA verification, the backend writes a signed authorization cookie (`admin_2fa_verified`) to maintain their 2FA authenticated state. The signing helper uses `process.env.AUTH_SECRET` or `process.env.NEXTAUTH_SECRET` as the cryptographic key, but falls back to the static string `"bibaz-default-secret"`. If these environment variables are missing or misconfigured in production, an attacker can generate a valid signed cookie for any user ID (including administrators) and bypass the 2FA verification challenge entirely.

#### Evidence Chain

- **File**: `lib/permissions.ts` (Lines 13–17)
  ```typescript
  export function sign2FACookie(userId: string): string {
    const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "bibaz-default-secret";
    const hmac = crypto.createHmac("sha256", secret).update(userId).digest("hex");
    return `${userId}.${hmac}`;
  }
  ```

#### Remediation Recommendation

- Remove the hardcoded fallback secret `"bibaz-default-secret"`.
- If the secret environment variables are not set at startup, throw a fatal initialization error to prevent the server from running in a insecure state.

---

### 5. [Medium] Unauthorized Spam/Triggering of Abandoned Cart Notifications

#### Vulnerability Description

The `/api/cron/abandoned-carts` route allows cron services to trigger the abandoned cart email dispatch system. The endpoint validates requests against `process.env.CRON_SECRET`, falling back to `"bibaz_cron_secret_2026"`. Because the fallback secret is stored in plaintext in the codebase, any remote caller can send `GET /api/cron/abandoned-carts?secret=bibaz_cron_secret_2026`. This triggers the email delivery loop and marks all matching pending checkouts as notified. An attacker can repeatedly invoke this URL to spam customers with emails.

#### Evidence Chain

- **File**: `app/api/cron/abandoned-carts/route.ts` (Lines 9–14)
  ```typescript
  const expectedSecret = process.env.CRON_SECRET || "bibaz_cron_secret_2026";
  const authHeader = request.headers.get("authorization");
  const querySecret = new URL(request.url).searchParams.get("secret");
  if (authHeader !== `Bearer ${expectedSecret}` && querySecret !== expectedSecret) {
    return NextResponse.json({ error: "Unauthorized cron request" }, { status: 401 });
  }
  ```

#### Remediation Recommendation

- Remove the hardcoded fallback secret `"bibaz_cron_secret_2026"`.
- Require that `CRON_SECRET` be defined in the server environment, throwing a runtime exception if missing.

---

### 6. [Medium] Soft-Deleted/Deactivated User Authentication and Session Maintenance

#### Vulnerability Description

The credentials login provider in NextAuth does not query the user database to check if a user is deactivated or soft-deleted (`deletedAt !== null`) during login verification. This allows soft-deleted users to log in successfully. Additionally, while the `jwt` callback demotes soft-deleted users to the `"CUSTOMER"` role in the session token, it does not invalidate their token, allowing them to remain logged in and place orders or update account settings.

#### Evidence Chain

- **File**: `lib/auth.ts` (Lines 47–59)
  The authorize handler lacks checks on the `deletedAt` field:
  ```typescript
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    select: { ... }, // No deletedAt checked or selected
  });
  ```
- **File**: `lib/auth.ts` (Lines 136–154)
  The JWT callback filters out deactivated users by setting role to `"CUSTOMER"` instead of destroying the session:
  ```typescript
  const dbUser = await prisma.user.findFirst({
    where: {
      OR: [ ... ],
      deletedAt: null,
    },
  });
  if (!dbUser) {
    token.role = "CUSTOMER"; // Bypasses deactivation by converting role to CUSTOMER
    return token;
  }
  ```

#### Remediation Recommendation

- Add a check for `deletedAt: null` in the `authorize` credential lookup function to block deactivated users at login.
- In the `jwt` callback, if the user is found to be soft-deleted, return `null` (or throw an error) to invalidate the session cookie and terminate the session.

---

### 7. [Low] Broken Abandoned Cart Recovery URL Integration

#### Vulnerability Description

The automated email notifications for abandoned checkouts invite the user to recover their items by redirecting them to `/cart?recover=${cart.recoveryToken}`. However, the client-side cart page content and layout do not extract, validate, or handle the `recover` query parameter. Consequently, the recovery link functions as a standard redirect to an empty cart page, failing to restore the user's abandoned items.

#### Evidence Chain

- **File**: `app/api/cron/abandoned-carts/route.ts` (Line 45)
  Generates the recovery link using `recoveryToken`:
  ```typescript
  const recoveryUrl = `${process.env.NEXT_PUBLIC_APP_URL || "https://majedahmed.space"}/cart?recover=${cart.recoveryToken}`;
  ```
- **File**: `app/(storefront)/cart/page.tsx` & `components/cart/cart-page-content.tsx`
  No search parameters or hook components (`useSearchParams`) are used to check for the `recover` parameter, meaning the token is ignored and the cart remains empty.

#### Remediation Recommendation

- Implement URL parameter detection on `/cart`.
- If the `recover` parameter is detected, invoke a server action to query the `AbandonedCart` table by `recoveryToken`, fetch the associated `cartData`, and populate the client-side Zustand store using `setItems()`.

---

### 8. [Low] Dummy Coupon Form on Shopping Cart Page

#### Vulnerability Description

The shopping cart page summary panel contains a promo code input box and an "Apply" button. However, these elements are static HTML controls. They are not bound to any state variables (`value` or `onChange`), and the button does not trigger any action handler. This creates a misleading interface where customers cannot apply promotion codes on the cart page.

#### Evidence Chain

- **File**: `components/cart/cart-page-content.tsx` (Lines 204–213)
  ```typescript
  {/* Luxury Coupon Form */}
  <div className="flex gap-2">
    <input
      type="text"
      placeholder="PROMO CODE"
      className="flex-1 h-11 px-4 border border-border/60 bg-white text-xs tracking-wider placeholder:text-muted-foreground focus:outline-none focus:border-foreground uppercase font-semibold"
    />
    <button className="h-11 px-6 bg-foreground text-background text-xs font-bold uppercase tracking-wider hover:bg-foreground/90 transition-colors cursor-pointer">
      Apply
    </button>
  </div>
  ```

#### Remediation Recommendation

- Integrate state variables to track the coupon input and bind the "Apply" button to the existing `validateCoupon` server action, similar to the checkout page's coupon validation mechanism.
