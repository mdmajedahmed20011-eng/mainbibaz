# BIBAZ E-Commerce server-side code audit report

This audit report documents the security and logical vulnerabilities identified during the server-side code review of the BIBAZ E-Commerce Next.js application, specifically focusing on `actions/`, `lib/`, and `prisma/`.

---

## Executive Summary

The codebase implements an e-commerce platform using Next.js Server Actions and Prisma ORM. While modern security controls like rate-limiting and inputs validation (using Zod) are used in some parts of the codebase, multiple severe security issues were discovered, including:

1. A logical signature verification bypass in 2FA.
2. A critical price and inventory manipulation vulnerability via negative quantities in checkout Server Actions.
3. Complete 2FA bypasses on multiple sensitive administrative server actions due to localized helper duplication.
4. Unauthenticated endpoints exposed directly via public Server Actions (e.g. notifications).

These vulnerabilities are categorized below by severity.

---

## Vulnerability Findings by Severity

### 🚨 CRITICAL SEVERITY

#### 1. 2FA Cookie Authentication Bypass (Signature Verification Flaw)

- **File**: `lib/permissions.ts`
- **Line Range**: 19-22 (in function `verify2FACookieValue`)
- **Impact**: Critical. Any user (including an admin or manager) can bypass the two-factor authentication signature verification by setting the cookie `admin_2fa_verified` to their `userId` (which is public or easily known/obtained). This renders the 2FA requirement completely ineffective.
- **Evidence Chain**:
  ```typescript
  // File: lib/permissions.ts
  export function verify2FACookieValue(userId: string, cookieValue?: string): boolean {
    if (!cookieValue) return false;
    // Backward compatibility check during active sessions or HMAC token check
    if (cookieValue === userId) return true; // <-- VULNERABILITY: Immediately bypasses signature check!
    const expected = sign2FACookie(userId);
  ```
- **Vulnerability Analysis**:
  The function `verify2FACookieValue` is designed to verify the cookie signature that proves a user successfully completed 2FA for the current session. However, the backward compatibility check on line 22 allows any request containing `admin_2fa_verified` cookie set exactly to the client's `userId` to return `true` immediately. An attacker who has compromised an administrator's credentials (email/password) can capture their `userId` or guess it (since it uses CUIDs or sequential identifiers), and inject the cookie `admin_2fa_verified=<userId>` to gain complete access to the administrative panel.
- **Remediation**:
  Remove the backward compatibility line completely:
  ```typescript
  export function verify2FACookieValue(userId: string, cookieValue?: string): boolean {
    if (!cookieValue) return false;
    const expected = sign2FACookie(userId);
    if (cookieValue.length !== expected.length) return false;
    return crypto.timingSafeEqual(Buffer.from(cookieValue), Buffer.from(expected));
  }
  ```

---

#### 2. Price and Inventory Manipulation via Negative Quantity (Missing Input Validation)

- **File**: `actions/order.actions.ts`
- **Line Range**: 79-99 (in function `createOrder`)
- **Impact**: Critical. Allows malicious users to checkout with negative quantities for product variants. This results in:
  1. Arbitrary reduction of the total order price (malicious users can buy expensive items for extremely cheap prices).
  2. Artificial inflation/restoration of variant stock values in the database (malicious users can arbitrarily increase the stock of items they want, or disrupt inventory).
- **Evidence Chain**:
  ```typescript
  // File: actions/order.actions.ts
  export async function createOrder(data: CreateOrderInput | any) {
  ...
      if (data.shippingAddress) {
        // New typed format (CreateOrderInput) - validated with Zod
        const parsed = createOrderSchema.safeParse(data);
        ...
      } else if (data.address) {
        // Legacy checkout form format - NO ZOD VALIDATION RUN
        items = (data.items || []).map(
          (item: { variantId?: string; id?: string; quantity: number }) => ({
            variantId: item.variantId || item.id || "",
            quantity: item.quantity, // <-- VULNERABILITY: Directly trusted quantity!
          })
        );
        ...
  ```
  Later in the stock deduction inside the transaction:
  ```typescript
  // File: actions/order.actions.ts (inside Prisma transaction)
  tx.productVariant.updateMany({
    where: { id: item.variantId, stock: { gte: item.quantity } },
    data: { stock: { decrement: item.quantity } }, // <-- Decrementing negative quantity increases stock!
  });
  ```
- **Vulnerability Analysis**:
  Next.js Server Actions are public RPC endpoints. Even if the UI frontend uses Zod and does not allow submitting negative values, an attacker can directly call `createOrder` using the legacy payload format (by supplying `address` instead of `shippingAddress`). Because the code maps `item.quantity` directly from client input without applying a Zod check or custom validation:
  - If `quantity` is `-5`, the stock check `variant.stock < item.quantity` (e.g. `10 < -5`) is skipped.
  - The variant's unit price is multiplied by the negative quantity, decreasing the calculated order subtotal.
  - The database query for stock deduction updates the database by decrementing a negative number (`stock - (-5)`), which increments the stock of the variant in the database by `5`.
- **Remediation**:
  Ensure all payloads are validated with Zod, regardless of format. Convert the legacy payload format to match `createOrderSchema` and run `safeParse` on the result:

  ```typescript
  // Convert legacy format to new format, then validate:
  const normalizedData = data.address
    ? {
        items: (data.items || []).map((i: any) => ({
          variantId: i.variantId || i.id,
          quantity: Number(i.quantity),
        })),
        shippingAddress: {
          name: data.address.name,
          phone: data.address.phone,
          street: data.address.street,
          city: data.address.city,
          area: data.address.area,
          postalCode: data.address.postalCode || "0000",
        },
        paymentMethod: data.paymentMethod || "COD",
        guestEmail: data.address.email || undefined,
        couponCode: data.couponCode || undefined,
        note: data.note || undefined,
      }
    : data;

  const parsed = createOrderSchema.safeParse(normalizedData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Invalid input" };
  }
  // Use parsed.data values exclusively
  ```

---

### 🔥 HIGH SEVERITY

#### 3. Complete 2FA Bypass in Admin Server Actions (Local Permission Helpers Misuse)

- **Files**: `actions/coupon.actions.ts`, `actions/product.actions.ts`, `actions/homepage.actions.ts`, `actions/campaign.actions.ts`, `actions/customer.actions.ts`, `actions/staff.actions.ts`, `actions/settings.actions.ts`, `actions/heatmap.actions.ts`
- **Impact**: High. Allows users with administrative roles (STAFF, MANAGER, ADMIN, SUPER_ADMIN) to invoke critical administrative Server Actions (e.g., creating coupons, importing products via CSV, banning customers, assigning roles, updating settings) without verifying their 2FA, completely bypassing the two-factor authentication requirement.
- **Evidence Chain**:
  ```typescript
  // File: actions/coupon.actions.ts
  async function requireAdmin(): Promise<...> {
    const session = await auth();
    if (!session?.user?.id) { return { authorized: false, error: "Not authenticated", userId: null }; }
    const role = (session.user as { role?: string }).role;
    if (!["ADMIN", "SUPER_ADMIN"].includes(role || "")) { return { authorized: false, error: "Insufficient permissions", userId: null }; }
    return { authorized: true, error: null, userId: session.user.id }; // <-- VULNERABILITY: No 2FA verification check!
  }
  ```
  Similar functions and inline authorization checks exist in other administrative action files.
- **Vulnerability Analysis**:
  The central permission module `lib/permissions.ts` provides secure helpers `requireAdmin()` and `requirePermission()` which correctly call `verify2FASession(userId)` to enforce 2FA verification. However, multiple Server Action files duplicate `requireAdmin` or use inline session role validation rather than using the centralized helpers. Consequently, they skip the `verify2FASession` step. If an administrator has 2FA enabled but has not verified their session, they are still allowed to execute these Server Actions.
- **Remediation**:
  Delete local `requireAdmin()` functions and replace all inline checks and custom validations in actions files with the centralized helpers imported from `@/lib/permissions`:
  ```typescript
  import { requireAdmin, requirePermission } from "@/lib/permissions";
  // In actions:
  const { userId, role } = await requireAdmin();
  ```

---

#### 4. Unauthenticated Notification spamming & Cleanup (Missing Authorization)

- **File**: `actions/notification.actions.ts`
- **Line Range**: 7-28 (`createNotification`) and 88-104 (`cleanupOldNotifications`)
- **Impact**: High. Any client (including completely unauthenticated users) can trigger the creation of notifications or clean up (delete) old notifications in the admin notifications system. This can lead to database pollution, UI spamming, phishing attempts directed at admin panel users, or denial of service (DoS) via storage exhaustion.
- **Evidence Chain**:
  ```typescript
  // File: actions/notification.actions.ts
  // Create a notification
  export async function createNotification(data: {
    type: string;
    title: string;
    message: string;
    data?: Record<string, unknown>;
  }) {
    try {
      // VULNERABILITY: Direct write without session check!
      await prisma.notification.create({ ... });
  ```
- **Vulnerability Analysis**:
  Because Next.js Server Actions compile to HTTP POST endpoints, exporting `createNotification` and `cleanupOldNotifications` without authenticating the sender exposes these actions to public callers. An attacker can write a script to execute these actions thousands of times, polluting the database.
- **Remediation**:
  Ensure that only authorized users or internal components can call these actions. For example, add session role checks:
  ```typescript
  import { requireAdmin } from "@/lib/permissions";
  // In actions:
  export async function createNotification(...) {
    // If only admins can create notification manually, or check authenticated session:
    await requireAdmin();
    ...
  }
  ```

---

### ⚠️ MEDIUM SEVERITY

#### 5. Rate Limit Bypass via Header Spoofing (Trusting Untrusted Client IP Headers)

- **File**: `lib/rate-limit.ts`
- **Line Range**: 150-154 (in function `getClientIP`)
- **Impact**: Medium. Allows attackers to completely bypass rate limits (such as checkout rate limiting) by spoofing IP headers like `x-forwarded-for` or `x-real-ip`.
- **Evidence Chain**:
  ```typescript
  // File: lib/rate-limit.ts
  export function getClientIP(headers: Headers): string {
    return (
      headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "unknown"
    );
  }
  ```
- **Vulnerability Analysis**:
  The function prioritizing `x-forwarded-for` accepts the client-supplied header. Unless the application is configured behind a trusted reverse proxy (like Cloudflare or AWS CloudFront) that strips and replaces `X-Forwarded-For` before forwarding the request, attackers can arbitrary forge this header on every request to rotate their "IP address", rendering the rate limiter useless.
- **Remediation**:
  Make sure the proxy configuration is documented, or check if the hosting environment provides a verified header (e.g. Next.js `request.ip` or Vercel `x-vercel-forwarded-for`). Alternatively, bind rate limits to session identifiers or user accounts when available.

---

#### 6. Sensitive Data Leakage via resolveSmartCollectionRules (Missing Role Check)

- **File**: `actions/collection.actions.ts`
- **Line Range**: 278-315
- **Impact**: Medium. Any logged-in customer can invoke this Server Action to search the product catalog and return the IDs of products, including draft, hidden, or archived products that they should not be allowed to see.
- **Evidence Chain**:
  ```typescript
  // File: actions/collection.actions.ts
  export async function resolveSmartCollectionRules(rules: { ... }) {
    const session = await auth();
    if (!session?.user) return { success: false, productIds: [] }; // <-- VULNERABILITY: Allows any customer!
    // Database query execution for products matching rules (including status filter)
  ```
- **Vulnerability Analysis**:
  The action only checks if the user is authenticated (`session?.user`). It does not verify that the user's role belongs to administrative staff. Any customer user can call this endpoint with a body specifying `status: "DRAFT"` to find product IDs of unreleased products.
- **Remediation**:
  Change the authorization check to require a MANAGER, ADMIN, or SUPER_ADMIN role:
  ```typescript
  const role = (session?.user as { role?: string })?.role;
  if (!["MANAGER", "ADMIN", "SUPER_ADMIN"].includes(role || "")) {
    return { success: false, productIds: [], error: "Unauthorized" };
  }
  ```

---

#### 7. Cart Quantity Manipulation via syncCart & updateFullCart (Missing Quantity Sanitization)

- **File**: `actions/cart.actions.ts`
- **Line Range**: 211-290 (`syncCart`) and 295-331 (`updateFullCart`)
- **Impact**: Medium. Allows authenticated customers to set negative quantities or extremely high quantities inside their cart records. While this is sanitised in `updateCartQuantity`, these two background-sync actions fail to validate bounds.
- **Evidence Chain**:
  In `updateFullCart`:
  ```typescript
  // File: actions/cart.actions.ts
  if (localItems.length > 0) {
    await prisma.cartItem.createMany({
      data: localItems.map((item) => ({
        cartId: cart!.id,
        variantId: item.variantId,
        quantity: item.quantity, // <-- VULNERABILITY: Directly trusted client quantity!
      })),
    });
  }
  ```
- **Vulnerability Analysis**:
  Because client-side cart data from `localStorage` is synced using `syncCart` or `updateFullCart` upon login/background sync, the server trusts the quantities inside `localItems`. Since `createMany` inserts them directly without checks, negative/zero/excessive values can be persisted.
- **Remediation**:
  Sanitize and validate items using a schema or custom checks prior to insertion:
  ```typescript
  // Filter out any items with quantity < 1 or too high, or validate via Zod schema
  const cleanItems = localItems.filter(
    (item) => Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 10
  );
  ```

---

### ℹ️ LOW SEVERITY

#### 8. Missing Stock Constraints on Manual Stock Updates

- **File**: `actions/product.actions.ts`
- **Line Range**: 663-690 (`updateStock`) and 821-860 (`bulkUpdateStock`)
- **Impact**: Low. Allows staff/admins to update variant stock to negative values, which could lead to logical issues in the storefront or ordering logic.
- **Evidence Chain**:
  ```typescript
  // File: actions/product.actions.ts
  export async function updateStock(variantId: string, stock: number) {
    ...
    // VULNERABILITY: stock value is not verified >= 0
    const variant = await prisma.productVariant.update({
      where: { id: variantId },
      data: { stock },
    });
  ```
- **Vulnerability Analysis**:
  Although administrative users are trusted, standard data sanitization should enforce that stock cannot be updated below zero to prevent errors.
- **Remediation**:
  Use `updateStockSchema` or apply validation:
  ```typescript
  if (stock < 0) return { success: false, error: "Stock cannot be negative" };
  ```

---

## Conclusion & Verification Commands

To verify these issues, you can inspect the code at the given paths or simulate requests. Since this is a read-only audit, the project test commands (such as running local development/build tests if configured) should be reviewed:

- Review the code at:
  - `lib/permissions.ts:19-22` (2FA bypass check)
  - `actions/order.actions.ts:79-99` (Negative quantity check in legacy checkout block)
  - `actions/notification.actions.ts:7` & `88` (Notification public Server Actions)
