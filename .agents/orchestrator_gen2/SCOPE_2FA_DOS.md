# Scope: 2FA Cookie Byte Length Validation & Formatting

## Objective

Apply robust byte-length validation to the 2FA Cookie verification function `verify2FACookieValue` to prevent potential DoS crashes (`RangeError: Input buffers must have the same byte length`), add a corresponding test case, and format the files using Prettier.

## Issues Identified

1. **RangeError in `crypto.timingSafeEqual`**: `verify2FACookieValue` compares string lengths rather than byte lengths before calling `timingSafeEqual`. A specially crafted cookie containing multibyte UTF-8 characters can match the expected string length but differ in byte length, throwing a fatal `RangeError` and crashing the process.
2. **Formatting Warnings**: Both `lib/permissions.ts` and `test-2fa-fix.ts` failed style validation check against Prettier.

## Fix Requirements

1. Modify `verify2FACookieValue` in `lib/permissions.ts` to compare buffer byte lengths and run timing-safe comparison:
   ```typescript
   export function verify2FACookieValue(userId: string, cookieValue?: string): boolean {
     if (!cookieValue) return false;
     try {
       const expected = sign2FACookie(userId);
       const cookieBuf = Buffer.from(cookieValue);
       const expectedBuf = Buffer.from(expected);
       if (cookieBuf.byteLength !== expectedBuf.byteLength) return false;
       return crypto.timingSafeEqual(cookieBuf, expectedBuf);
     } catch {
       return false;
     }
   }
   ```
2. Modify `test-2fa-fix.ts` to add Test Case 5:
   - Case 5: Verify that multi-byte characters of matching string length but differing byte length do not cause a crash and return `false`.
3. Format both modified files using Prettier (`npm run format` or `npx prettier --write lib/permissions.ts test-2fa-fix.ts`).
4. Execute `npx tsx test-2fa-fix.ts` to verify all 5 test cases pass successfully.
5. Verify that compilation, lint, and formatting checks pass completely:
   - `npm run typecheck`
   - `npm run lint`
   - `npm run format:check`
6. Write a completion report/handoff (`handoff.md`) in your working directory `D:\d\bibaz-main\.agents\teamwork_preview_worker_2\handoff.md`.
