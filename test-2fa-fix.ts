// Set secure dummy secrets before importing modules to prevent NextAuth issues
process.env.AUTH_SECRET = "super-secure-test-secret-123456789";
process.env.NEXTAUTH_SECRET = "";

import { sign2FACookie, verify2FACookieValue } from "./lib/permissions";

async function runTests() {
  console.log("Starting 2FA Cookie Fix Verification Tests...");
  let passed = true;

  // Save original environment
  const origAuthSecret = process.env.AUTH_SECRET;
  const origNextAuthSecret = process.env.NEXTAUTH_SECRET;

  try {
    const userId = "user_12345";

    // Case 1: An un-HMAC-signed cookie value exactly matching userId should be rejected (return false)
    console.log("\n--- Executing Case 1 ---");
    const case1Result = verify2FACookieValue(userId, userId);
    console.log(`Case 1 (Unsigned matching userId): Expected false, Got ${case1Result}`);
    if (case1Result !== false) {
      console.error("FAIL: Case 1 did not return false!");
      passed = false;
    } else {
      console.log("PASS: Case 1");
    }

    // Case 2: A properly HMAC-signed cookie value should be accepted (return true)
    console.log("\n--- Executing Case 2 ---");
    const validCookie = sign2FACookie(userId);
    const case2Result = verify2FACookieValue(userId, validCookie);
    console.log(`Case 2 (Properly signed cookie): Expected true, Got ${case2Result}`);
    if (case2Result !== true) {
      console.error("FAIL: Case 2 did not return true!");
      passed = false;
    } else {
      console.log("PASS: Case 2");
    }

    // Case 3: An invalid signed cookie value should be rejected (return false)
    console.log("\n--- Executing Case 3 ---");
    const invalidCookie = validCookie + "extra";
    const case3Result = verify2FACookieValue(userId, invalidCookie);
    console.log(`Case 3 (Invalid signed cookie): Expected false, Got ${case3Result}`);
    if (case3Result !== false) {
      console.error("FAIL: Case 3 did not return false!");
      passed = false;
    } else {
      console.log("PASS: Case 3");
    }

    // Case 4: Verify default/missing secret throws Error
    console.log("\n--- Executing Case 4 ---");
    console.log("Testing secret validation...");

    // Test Case 4a: Missing secrets
    delete process.env.AUTH_SECRET;
    delete process.env.NEXTAUTH_SECRET;
    try {
      sign2FACookie(userId);
      console.error("FAIL: sign2FACookie did not throw Error when secret was missing");
      passed = false;
    } catch (e: unknown) {
      console.log(`PASS: Threw expected error when secret was missing: ${(e as Error).message}`);
    }

    // Test Case 4b: Default fallback secret
    process.env.AUTH_SECRET = "bibaz-default-secret";
    try {
      sign2FACookie(userId);
      console.error("FAIL: sign2FACookie did not throw Error when secret was default fallback");
      passed = false;
    } catch (e: unknown) {
      console.log(`PASS: Threw expected error when secret was default: ${(e as Error).message}`);
    }
  } catch (err) {
    console.error("Unexpected error running tests:", err);
    passed = false;
  } finally {
    // Restore original environment
    process.env.AUTH_SECRET = origAuthSecret;
    process.env.NEXTAUTH_SECRET = origNextAuthSecret;
  }

  if (passed) {
    console.log("\nALL TESTS PASSED SUCCESSFULLY.");
    process.exit(0);
  } else {
    console.error("\nSOME TESTS FAILED.");
    process.exit(1);
  }
}

runTests();
