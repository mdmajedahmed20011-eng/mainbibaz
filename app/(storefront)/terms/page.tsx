/**
 * BIBAZ — Terms & Conditions Page
 * SOP §২ — Frontend Plan F6.3
 */

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "BIBAZ terms and conditions of service.",
};

export default function TermsPage() {
  return (
    <div className="container mx-auto px-4 py-12 md:py-16">
      <div className="max-w-3xl mx-auto prose prose-neutral prose-sm">
        <h1 className="text-3xl font-bold tracking-tight mb-8">Terms & Conditions</h1>

        <p className="text-muted-foreground">Official BIBAZ Policy & Order Terms</p>

        <h2 className="text-lg font-semibold mt-8 mb-3">1. Business Model & Order Policy</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          BIBAZ operates primarily as a <strong>Pre-order based business</strong> with dedicated
          designer collections. To place an order, customers must provide their full address, active
          contact number, and product picture/details.
        </p>

        <h2 className="text-lg font-semibold mt-8 mb-3">2. Advance Payment Requirements</h2>
        <ul className="text-sm text-muted-foreground leading-relaxed list-disc pl-5 space-y-1">
          <li>
            <strong>Regular Orders:</strong> A mandatory <strong>1,020 TK Advance</strong> is
            required for confirming delivery both Inside & Outside Dhaka.
          </li>
          <li>
            <strong>Customization Orders:</strong> Any customization order requires{" "}
            <strong>100% Advance Payment</strong> prior to production.
          </li>
          <li>
            <strong>Official bKash Numbers:</strong> 01860744181, 01871919159
          </li>
        </ul>

        <h2 className="text-lg font-semibold mt-8 mb-3">
          3. Return, Exchange & Cancellation Policy
        </h2>
        <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border-l-4 border-amber-500 my-4 text-sm font-semibold">
          NO RETURN | NO EXCHANGE | NO CANCELLATION once an order is confirmed.
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Customers must inspect and check the product in front of the delivery man at the time of
          delivery. Once accepted, no claims for return or exchange will be entertained.
        </p>

        <h2 className="text-lg font-semibold mt-8 mb-3">4. Customization & Sizing</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Customization is available on our designer dress collections. Please communicate specific
          body measurements and length preferences accurately before order confirmation.
        </p>

        <h2 className="text-lg font-semibold mt-8 mb-3">5. Contact Information</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          For any inquiries regarding orders or terms, reach out via Email:{" "}
          <strong>bibaznew463@gmail.com</strong> or Cell/WhatsApp:{" "}
          <strong>+88 01860744181, +88 01871919159</strong>.
          <br />
          Display Center: Nest Mega Mall, House #60, Block #B, Road #10, Banani, Dhaka.
        </p>
      </div>
    </div>
  );
}
