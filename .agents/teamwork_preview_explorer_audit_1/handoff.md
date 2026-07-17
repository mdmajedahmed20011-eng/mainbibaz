# Forensic Security Audit Handoff Report

## 1. Observation

Direct observations from source code files in the repository:

- **Observation A (2FA Bypass in signature)**: In `lib/permissions.ts` lines 19-22:

  ```typescript
  export function verify2FACookieValue(userId: string, cookieValue?: string): boolean {
    if (!cookieValue) return false;
    // Backward compatibility check during active sessions or HMAC token check
    if (cookieValue === userId) return true;
  ```

- **Observation B (Negative Quantity logic bypass)**: In `actions/order.actions.ts` lines 79-87:

  ```typescript
    } else if (data.address) {
      // Legacy checkout form format
      items = (data.items || []).map(
        (item: { variantId?: string; id?: string; quantity: number }) => ({
          variantId: item.variantId || item.id || "",
          quantity: item.quantity,
        })
      );
  ```

  And lines 258-261:

  ```typescript
  tx.productVariant.updateMany({
    where: { id: item.variantId, stock: { gte: item.quantity } },
    data: { stock: { decrement: item.quantity } },
  });
  ```

- **Observation C (Admin Action 2FA bypass)**: In `actions/coupon.actions.ts` lines 120-132:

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
    if (!["ADMIN", "SUPER_ADMIN"].includes(role || "")) {
      return { authorized: false, error: "Insufficient permissions", userId: null };
    }
    return { authorized: true, error: null, userId: session.user.id };
  }
  ```

  Similar localized/custom implementations are duplicated in `actions/product.actions.ts`, `actions/homepage.actions.ts`, `actions/campaign.actions.ts`, `actions/customer.actions.ts`, `actions/staff.actions.ts`, `actions/settings.actions.ts`, and `actions/heatmap.actions.ts`. These custom checks do not call `verify2FASession`.

- **Observation D (Public Actions Exposed)**: In `actions/notification.actions.ts` lines 7 and 88, functions `createNotification` and `cleanupOldNotifications` do not check sessions or roles.

---

## 2. Logic Chain

- **Step 1 (2FA Bypass)**: By Observation A, a user can supply an `admin_2fa_verified` cookie containing their `userId`. Because `cookieValue === userId` evaluates to `true`, the function returns `true` immediately. Therefore, any admin can bypass the signature verification entirely.
- **Step 2 (Negative Quantity)**: By Observation B, the legacy checkout code block maps client-provided quantity values directly. Since this block does not execute Zod validation (which is only run for the new typed checkout format `shippingAddress`), a negative quantity (e.g. `-5`) is accepted. The system calculates a negative total price (reducing the overall order cost) and increments stock instead of decrementing it.
- **Step 3 (Custom Helpers & Missing 2FA checks)**: By Observation C, several server actions define their own local version of `requireAdmin()` or check roles inline without executing `verify2FASession` (which is present in the centralized `lib/permissions.ts` functions). Consequently, admins bypass 2FA checks for these sensitive operations.
- **Step 4 (Public notifications)**: By Observation D, because `createNotification` is exported from a `"use server"` action file without authentication, it compiles to an endpoint callable by unauthenticated users, leading to database spamming.

---

## 3. Caveats

- **External services (Stripe/Payment)**: We did not test dynamic payment gateway behavior (SSLCommerz, bKash Sandbox, etc.) because they are currently mocked out in the codebase.
- **NextAuth Session state**: We assume the runtime environment relies on standard Next.js cookie/session propagation.

---

## 4. Conclusion

The BIBAZ E-Commerce codebase contains two Critical and two High security/logical vulnerabilities:

1. **Critical 2FA Bypass** via hardcoded backward-compatibility `verify2FACookieValue` logic check.
2. **Critical Price & Inventory Manipulation** via legacy checkout schema validation bypass.
3. **High 2FA Bypass on admin actions** due to local implementation duplicates.
4. **High Public Notification Spamming** due to unauthorized server actions.

These findings are fully documented in `D:\d\bibaz-main\.agents\teamwork_preview_explorer_audit_1\audit_report.md`.

---

## 5. Verification Method

To verify the vulnerabilities independently:

1. **2FA Signature Bypass**: Set the cookie `admin_2fa_verified` to your current `userId` in the browser console. Observe that the admin panel layout `app/admin/layout.tsx` is bypassed and grants full access without prompting the 2FA UI.
2. **Negative Quantity**: Send an HTTP POST request to the `createOrder` Server Action, passing the legacy payload structure `{ address: { ... }, items: [{ variantId: "...", quantity: -10 }] }`. Observe that the order succeeds and the variant's database stock increments by `10`.
3. **Admin Actions without 2FA**: Enable 2FA on an admin account, but do not complete the 2FA verify process. Directly call the `getCoupons` action via code or console and check that it returns data successfully.
