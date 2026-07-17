# BIBAZ E-Commerce Application — Configuration & Global Security Audit Report

This report documents the security audit findings for the BIBAZ E-Commerce application, focusing on configuration, dependencies, environment variable handling, global error handling, logging, and architectural security patterns.

---

## Executive Summary

A comprehensive forensic security audit of the BIBAZ E-Commerce codebase was performed. The investigation revealed several critical security flaws that compromise database integrity, payment workflow security, admin role access, and overall application security.

Key findings include:

- **Unauthenticated Database Deletion:** A public API endpoint allows database reset and deletion using a default hardcoded fallback secret.
- **Payment Webhook Bypass:** The bKash and Nagad payment webhooks lack signatures, verification, and authentication, allowing anyone to mark any order as paid.
- **Disabled Middleware:** The global Next.js middleware is misnamed as `proxy.ts`, which prevents it from being executed. Consequently, Content Security Policy (CSP) headers and route guards are completely inactive.
- **Administrative 2FA Bypass:** The two-factor authentication checking logic contains a hardcoded logic bypass and is missing in almost all administrative server actions.

---

## Detailed Findings

### 1. Critical Severity Issues

#### 1.1 Unauthenticated Database Deletion and Reset (Seed API Endpoint)

- **File Path:** `app/api/seed/route.ts`
- **Line Numbers:** 12-16, 21-23
- **Evidence Snippet:**

  ```typescript
  const expectedSecret = process.env.SEED_SECRET || "bibaz2026";

  if (!isAdmin && secret !== expectedSecret) {
    return NextResponse.json({ error: "Unauthorized seed request" }, { status: 401 });
  }

  console.log("🌱 Starting Production Seed via API...");

  // 1. Delete old demo data (all categories, products, variants)
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  ```

- **Description & Risk:**
  The `/api/seed` API endpoint is used to seed the database. If a user is not logged in as an admin, they can bypass authorization by supplying a query parameter `secret` that matches `SEED_SECRET`. If `SEED_SECRET` is not set in the environment variables, the code defaults to `"bibaz2026"`.
  When triggered, the endpoint deletes all products, variants, and categories from the database before re-inserting default demo products. An attacker can execute a simple HTTP GET request to `/api/seed?secret=bibaz2026` to destroy the entire product catalog of the live storefront.

---

#### 1.2 Unauthenticated Payment Webhook Bypass (Order Status Manipulation)

- **File Path:** `app/api/payment/webhook/route.ts`
- **Line Numbers:** 14-20, 36-39, 75-81, 97-100
- **Evidence Snippet:**

  ```typescript
  if (gateway === "bkash") {
    const paymentID = data.paymentID;
    const orderId = data.orderId; // Passed via callback

    if (!paymentID || !orderId) { ... }
    ...
    const result = await executeBkash(paymentID);

    if (result.success) {
      await prisma.$transaction(async (tx) => {
        await tx.order.update({
          where: { id: order.id },
          data: { paymentStatus: "PAID", status: "PROCESSING" },
        });
  ```

- **Description & Risk:**
  The payment gateway callback endpoint receives webhooks from payment providers. However, there is no signature verification, verification token check, or source IP restriction.
  Furthermore, the callback executes the payment via `executeBkash` or `verifyNagadPayment` helpers, which currently use sandbox mocks that return `success: true` unconditionally. Any external user can submit a POST request to `/api/payment/webhook?gateway=bkash` with an arbitrary `paymentID` and a targeted `orderId` to bypass the payment gateway entirely, marking any order as paid and transitioning it to the `PROCESSING` state in the database.

---

#### 1.3 Disabled Global Middleware Protection due to Mismatched Filename

- **File Path:** `proxy.ts` (At root of project)
- **Line Numbers:** Whole file.
- **Evidence Snippet:**
  - Filename is `proxy.ts`.
  - Excluded from compilations in `tsconfig.json` at line 40:
    ```json
    "exclude": ["node_modules", "make-admin.ts", "test-cloudinary.ts", "e2e-test.ts", "proxy.ts"]
    ```
- **Description & Risk:**
  Next.js uses a special file named `middleware.ts` at the root directory to intercept requests globally. The project has a file named `proxy.ts` containing the standard NextAuth middleware configuration, Content Security Policy (CSP) header injection, and route guards.
  Because the file is named `proxy.ts` instead of `middleware.ts`, it is completely ignored by Next.js. Consequently, no route guards are enforced at the HTTP request layer (meaning static files/pages under `/admin` and `/account` are not protected by the middleware), and the security headers (including CSP, X-Frame-Options, Referrer-Policy, and X-XSS-Protection) are never applied, making the app vulnerable to Clickjacking and Cross-Site Scripting (XSS).

---

### 2. High Severity Issues

#### 2.1 Complete Bypass of Administrative Two-Factor Authentication (2FA)

- **File Path:** `lib/permissions.ts`
- **Line Numbers:** 19-26
- **Evidence Snippet:**
  ```typescript
  export function verify2FACookieValue(userId: string, cookieValue?: string): boolean {
    if (!cookieValue) return false;
    // Backward compatibility check during active sessions or HMAC token check
    if (cookieValue === userId) return true;
    const expected = sign2FACookie(userId);
    ...
  ```
- **Description & Risk:**
  When checking if 2FA has been successfully verified, the verification function evaluates if the `admin_2fa_verified` cookie equals the user's `userId`. If it matches, the function returns `true`, completely bypassing the HMAC signature validation logic.
  Since user IDs are publicly visible or discoverable, an attacker with a hijacked admin/staff session (or access to an administrative browser) can completely bypass the 2FA requirement by manually creating an `admin_2fa_verified` cookie and setting its value to the admin's `userId`.

---

#### 2.2 Complete 2FA Bypass in Admin Server Actions (Architectural Bypass)

- **File Path:** Multiple administrative server actions in `actions/`
- **Evidence Snippets:**
  - `actions/product.actions.ts` (Lines 365-379):
    ```typescript
    async function requireAdmin(): Promise<...> {
      const session = await auth();
      if (!session?.user?.id) { return { authorized: false, error: "Not authenticated", userId: null }; }
      const role = (session.user as { role?: string }).role;
      const adminRoles = ["ADMIN", "SUPER_ADMIN", "MANAGER"];
      if (!adminRoles.includes(role || "")) {
        return { authorized: false, error: "Insufficient permissions", userId: null };
      }
      return { authorized: true, error: null, userId: session.user.id };
    }
    ```
  - `actions/category.actions.ts` (Lines 128-135):
    ```typescript
    export async function updateCategory(id: string, data: z.infer<typeof updateCategorySchema>) {
      const session = await auth();
      if (!session?.user) return { success: false, error: "Not authenticated" };
      const role = (session.user as { role?: string }).role;
      if (!["ADMIN", "SUPER_ADMIN"].includes(role || "")) {
        return { success: false, error: "Insufficient permissions" };
      }
    ```
- **Description & Risk:**
  The codebase has a centralized `requireAdmin()` and `verify2FASession()` check in `lib/permissions.ts` that enforces 2FA verification. However, almost all administrative Server Actions (including product creation/deletion, category updates, collection updates, and payment processing) bypass this check by implementing local, duplicate `requireAdmin()` functions or doing direct session checks (`await auth()`) that only check role membership.
  Thus, even if the user has 2FA enabled, an attacker with a session cookie but who has not completed the 2FA step can invoke these Server Actions directly to manage products, categories, collections, and configurations.

---

#### 2.3 Weak Fallback Secret for 2FA Cookie Signatures

- **File Path:** `lib/permissions.ts`
- **Line Numbers:** 13-17
- **Evidence Snippet:**
  ```typescript
  export function sign2FACookie(userId: string): string {
    const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "bibaz-default-secret";
    const hmac = crypto.createHmac("sha256", secret).update(userId).digest("hex");
    return `${userId}.${hmac}`;
  }
  ```
- **Description & Risk:**
  The HMAC signature for the `admin_2fa_verified` cookie falls back to the hardcoded string `"bibaz-default-secret"` if `AUTH_SECRET` and `NEXTAUTH_SECRET` are not set in the server environment.
  An attacker who knows this fallback string can pre-calculate valid 2FA verification cookies offline for any user ID, rendering the HMAC signature checks useless.

---

### 3. Medium Severity Issues

#### 3.1 Hardcoded Production Database Credentials and API Keys

- **File Path:** `.env`, `.env.production`
- **Line Numbers:** 6, 10, 15, 21-22 in `.env.production`
- **Evidence Snippet:**
  ```env
  DATABASE_URL="mysql://u713214996_bibaz2010:Bibaz2010@127.0.0.1:3306/u713214996_Bibaz?connection_limit=10"
  DB_PASSWORD="Bibaz2010"
  NEXTAUTH_SECRET="production-secret-bibaz-2026-secure-key-do-not-share"
  CLOUDINARY_API_SECRET="zF8DH5_ohC_Y3ObKN9bZV-tinEU"
  AUTH_GOOGLE_SECRET="GOCSPX-Sbd2gN5XLPALJkOq2_vCkDGjsWM"
  ```
- **Description & Risk:**
  Production database passwords (`Bibaz2010`), Cloudinary API secrets, Google OAuth secrets, and NextAuth production secrets are hardcoded in configuration files.
  Even though these files are listed in `.gitignore`, hardcoding them in files present in the codebase poses a severe risk of accidental disclosure if they are committed, shared, or exposed via backups.

---

#### 3.2 Unauthenticated Cron Job Endpoint Execution

- **File Path:** `app/api/cron/abandoned-carts/route.ts`
- **Line Numbers:** 9-14
- **Evidence Snippet:**

  ```typescript
  const expectedSecret = process.env.CRON_SECRET || "bibaz_cron_secret_2026";
  const authHeader = request.headers.get("authorization");
  const querySecret = new URL(request.url).searchParams.get("secret");

  if (authHeader !== `Bearer ${expectedSecret}` && querySecret !== expectedSecret) {
    return NextResponse.json({ error: "Unauthorized cron request" }, { status: 401 });
  }
  ```

- **Description & Risk:**
  The cron trigger falls back to a hardcoded secret `"bibaz_cron_secret_2026"`. If `CRON_SECRET` is not set in the environment, anyone can call the endpoint at `/api/cron/abandoned-carts?secret=bibaz_cron_secret_2026` to send abandoned cart emails to clients. This could be abused by an attacker to spam users or consume email server resources.

---

#### 3.3 Insecure Database Connection (Lack of TLS and Public Key Retrieval Enabled)

- **File Path:** `lib/db.ts`
- **Line Numbers:** 165
- **Evidence Snippet:**
  ```typescript
  const adapter = new PrismaMariaDb({
    host,
    port,
    user,
    password,
    database,
    connectionLimit,
    connectTimeout: 15000,
    acquireTimeout: 15000,
    idleTimeout: 10000,
    allowPublicKeyRetrieval: true,
  } as any);
  ```
- **Description & Risk:**
  The database connection has `allowPublicKeyRetrieval: true` enabled and does not enforce TLS/SSL settings. This can expose database passwords over the network during database initialization if TLS is not configured correctly on the database server.

---

### 4. Low Severity Issues

#### 4.1 Information Leakage in Global Error Responses

- **File Path:** Multiple files under `actions/`
- **Evidence Snippet (e.g. `actions/account.actions.ts` at line 93):**
  ```typescript
  } catch (err) {
    return { success: false, error: (err as Error).message || "Failed to update profile." };
  }
  ```
- **Description & Risk:**
  Server actions catch blocks return the raw `(err as Error).message` string to the client. If a database query fails due to a unique constraint, syntax error, or database timeout, the raw error message will be returned to the user, potentially exposing database tables, field names, or database version details.

---

#### 4.2 NextAuth Beta Dependency Version

- **File Path:** `package.json`
- **Line Numbers:** 40
- **Evidence Snippet:**
  ```json
  "next-auth": "^5.0.0-beta.31",
  ```
- **Description & Risk:**
  The application relies on a beta release of NextAuth v5. Beta software may contain security bugs or change APIs unexpectedly. Upgrading to a stable version is recommended for production environments.

---

#### 4.3 Inconsistent Admin Recovery Email Action Implementation

- **File Path:** `actions/cart.actions.ts`
- **Line Numbers:** 508-510
- **Evidence Snippet:**
  ```typescript
  // In a real implementation, send actual email with cart.recoveryToken link
  // e.g. await sendEmail({ to: email, subject: "You left something behind", text: `Link: /recover?token=${cart.recoveryToken}` })
  ```
- **Description & Risk:**
  The administrative server action `sendRecoveryEmail` does not actually send an email (unlike the automated cron job endpoint which implements the email payload fully), only marking the cart database status as updated. This is an architectural inconsistency.
