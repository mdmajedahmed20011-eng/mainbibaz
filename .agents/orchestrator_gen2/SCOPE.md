# Scope: 2FA Cookie Authentication Bypass Fix

## Objective

Implement a robust server-side fix for the 2FA Cookie Authentication Bypass (Signature Verification Flaw) in `lib/permissions.ts`.

## Vulnerability Details

In `lib/permissions.ts`, the function `verify2FACookieValue` has a logic bypass check:

```typescript
if (cookieValue === userId) return true;
```

This allows anyone to bypass the signature check by setting the cookie value directly to their user ID.

Additionally, `sign2FACookie` falls back to a hardcoded signature secret `"bibaz-default-secret"`.

## Fix Requirements

1. Remove the line `if (cookieValue === userId) return true;` from `verify2FACookieValue` to ensure all cookies are validated using the HMAC signature.
2. In `sign2FACookie`, check if the cryptographic secret is configured. If the environment variables `AUTH_SECRET` and `NEXTAUTH_SECRET` are both missing or set to the fallback `"bibaz-default-secret"`, throw a clear error to prevent insecure session signature operations in production.
3. Write a test script `test-2fa-fix.ts` in the project root that imports `verify2FACookieValue` and `sign2FACookie` from `./lib/permissions`. Test that:
   - Calling `verify2FACookieValue` with a cookie equal to `userId` (unsigned) returns `false`.
   - Calling `verify2FACookieValue` with a valid signed cookie returns `true`.
   - Calling `verify2FACookieValue` with an invalid signed cookie returns `false`.
4. Run `npx tsx test-2fa-fix.ts` to execute the test script and verify that all test cases pass.
5. Run `npm run typecheck` and `npm run lint` to verify that there are no compilation errors or lint issues.
6. Copy `D:\d\bibaz-main\.agents\orchestrator_gen2\bibaz_audit_report.md` to `D:\d\bibaz-main\bibaz_audit_report.md` at the project root.
7. Also update the `PROJECT.md` at the project root to match `D:\d\bibaz-main\.agents\orchestrator_gen2\PROJECT.md`.
