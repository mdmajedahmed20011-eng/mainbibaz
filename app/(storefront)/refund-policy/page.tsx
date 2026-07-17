/**
 * BIBAZ — Refund & Return Policy Page
 * SOP §২ — Frontend Plan F6.4
 */

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Refund & Return Policy",
  description: "BIBAZ refund and return policy.",
};

export default function RefundPolicyPage() {
  return (
    <div className="container mx-auto px-4 py-12 md:py-16">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight mb-8">Refund & Return Policy</h1>

        <p className="text-sm text-muted-foreground mb-8">
          Official BIBAZ Pre-Order & Return Policy
        </p>

        <div className="space-y-8">
          <div className="p-5 bg-red-50 dark:bg-red-950/30 border-l-4 border-red-600 rounded-r text-base font-bold text-red-900 dark:text-red-200">
            NO RETURN | NO EXCHANGE | NO CANCELLATION ONCE ORDER IS CONFIRMED
          </div>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">1. Delivery Inspection Policy</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Every customer is required to inspect and verify their dress in front of the delivery
              agent upon arrival. Once the product is received and accepted from the delivery
              person, no claims for return, refund, or exchange will be entertained.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">2. Pre-Order & Customization Terms</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Because BIBAZ creates exclusive designer wear and customized pieces based on
              individual orders, all pre-orders require advance confirmation (1,020 TK for regular
              orders, 100% advance for custom tailoring). Orders cannot be cancelled after
              confirmation.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">3. Damaged or Defective Items at Delivery</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              In the rare event that an item has a manufacturing defect or shipping damage
              discovered while inspecting in front of the delivery agent, please immediately return
              it with the delivery person and notify us at{" "}
              <strong>+88 01860744181, +88 01871919159</strong> or email{" "}
              <strong>bibaznew463@gmail.com</strong>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
