/**
 * BIBAZ — Nagad Sandbox Payment Gateway Integration
 */

// interface removed

// config removed

export async function createNagadPayment(orderId: string, amount: number) {
  try {
    // Return mock Sandbox URL
    return {
      success: true,
      paymentRefId: `NAGAD-${Date.now()}`,
      nagadURL: `/payment/nagad/sandbox?order=${orderId}&amount=${amount}`,
    };
  } catch (error) {
    console.error("Nagad Create Payment Error:", error);
    return { success: false, error: "Failed to create Nagad payment" };
  }
}

export async function verifyNagadPayment(_paymentRefId: string) {
  try {
    if (process.env.NODE_ENV === "production" && process.env.PAYMENT_SANDBOX_MODE !== "true") {
      if (!process.env.NAGAD_MERCHANT_ID || !process.env.NAGAD_PUBLIC_KEY) {
        throw new Error("Production Nagad credentials missing and sandbox mode is disabled.");
      }
      // Production API implementation would go here
    }
    // Mock verification
    return {
      success: true,
      status: "Success",
      amount: "1000",
      trxId: `NTRX${Date.now().toString(16).toUpperCase()}`,
    };
  } catch (error) {
    console.error("Nagad Verify Payment Error:", error);
    return { success: false, error: "Failed to verify Nagad payment" };
  }
}
