"use client";

/**
 * BIBAZ — Footer (Premium v2.0)
 * Clean, organized, generous spacing
 * Design Guide: 5 columns, payment icons, premium layout
 */

import Link from "next/link";
import Image from "next/image";
import { BUSINESS } from "@/lib/constants";

const shopLinks = [
  { href: "/collections/kaftan", label: "Kaftan" },
  { href: "/collections/cord-set", label: "Cord Set" },
  { href: "/collections/abaya", label: "Abaya" },
  { href: "/collections/cape", label: "Cape" },
  { href: "/collections/kamij-set", label: "Kamij Set" },
];

const helpLinks = [
  { href: "/track-order", label: "Track Order" },
  { href: "/contact", label: "Contact Us" },
  { href: "/refund-policy", label: "Pre-Order & Policy" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/about", label: "About Us" },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function Footer({ settings = {} }: { settings?: Record<string, any> }) {
  return (
    <footer className="bg-[#faf9f6] border-t border-[#e8e6e1]">
      {/* 1. Global Haute-Couture Integrated Newsletter Section */}
      <div className="bg-[#0f0e0d] text-white py-16 md:py-20 border-y border-[#c9a96e]/30 relative overflow-hidden">
        {/* Subtle gold radial glow background */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[600px] h-48 bg-[#c9a96e]/10 blur-3xl pointer-events-none rounded-full" />

        <div className="container mx-auto px-6 md:px-12 relative z-10">
          <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10">
            <div className="space-y-3 text-center md:text-left max-w-lg">
              <span className="inline-block px-3 py-1 rounded-full border border-[#c9a96e]/40 bg-[#c9a96e]/10 text-[#e8ce9e] text-[9.5px] uppercase tracking-[0.28em] font-bold">
                PRIVATE ATELIER CIRCLE
              </span>
              <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-white font-heading">
                Subscribe for Exclusive Access
              </h3>
              <p className="text-xs md:text-sm text-neutral-300 leading-relaxed font-sans">
                Be the first to experience new seasonal drops, limited-edition bridal trousseau
                edits, and private VIP previews.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                alert("Thank you for subscribing to the BIBAZ Atelier Circle!");
              }}
              className="w-full md:w-auto flex flex-col sm:flex-row gap-3 items-stretch max-w-md shrink-0"
            >
              <input
                type="email"
                required
                placeholder="Enter your email address"
                className="h-12 px-5 bg-neutral-900/90 border border-neutral-700/80 text-white text-xs placeholder:text-neutral-500 rounded-sm focus:outline-none focus:border-[#c9a96e] w-full sm:w-72 transition-colors"
              />
              <button
                type="submit"
                className="h-12 px-7 bg-gradient-gold hover:opacity-95 text-[#0f0e0d] text-xs font-bold uppercase tracking-[0.16em] rounded-sm transition-all shadow-gold-glow active:scale-[0.98] cursor-pointer"
              >
                Join Now
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* 2. Main Footer Links Columns */}
      <div className="container mx-auto px-6 md:px-8 py-16 md:py-20">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 md:gap-12">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-1 lg:col-span-2 space-y-4">
            <Link href="/" className="inline-block">
              <Image
                src={
                  settings.store_logo ||
                  "/images/logo/348254398_927747708509948_4192295653740697805_n.jpg"
                }
                alt="BIBAZ"
                width={40}
                height={40}
                className="h-10 w-auto"
              />
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Premium women&apos;s fashion. Elegant designs crafted with quality fabrics for the
              modern Bangladeshi woman.
            </p>
            {/* Social Icons */}
            <div className="flex items-center gap-4 pt-2">
              <a
                href={settings.social_facebook || BUSINESS.FACEBOOK}
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground/40 hover:text-foreground transition-colors"
                aria-label="Facebook"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              <a
                href={settings.social_instagram || BUSINESS.INSTAGRAM}
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground/40 hover:text-foreground transition-colors"
                aria-label="Instagram"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-foreground mb-4">
              Shop
            </h4>
            <ul className="space-y-2.5">
              {shopLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-foreground mb-4">
              Help
            </h4>
            <ul className="space-y-2.5">
              {helpLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-foreground mb-4">
              Contact
            </h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground font-medium">
              <li>
                <a
                  href={`tel:${settings.store_phone || BUSINESS.PHONE}`}
                  className="hover:text-foreground transition-colors"
                >
                  {settings.store_phone || BUSINESS.PHONE}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.store_email || BUSINESS.EMAIL}`}
                  className="hover:text-foreground transition-colors"
                >
                  {settings.store_email || BUSINESS.EMAIL}
                </a>
              </li>
              <li className="leading-relaxed pt-1 text-[13px]">
                {settings.store_address || BUSINESS.ADDRESS}
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-border/50">
        <div className="container mx-auto px-6 md:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground font-medium">
          <p>© {new Date().getFullYear()} BIBAZ. All rights reserved.</p>
          <p>
            Cash on Delivery &nbsp;|&nbsp; Dhaka: ৳{settings.shipping_dhaka || 80} &nbsp;|&nbsp;
            Outside: ৳{settings.shipping_outside || 150} &nbsp;|&nbsp; Secured SSL Checkout
          </p>
        </div>
      </div>
    </footer>
  );
}
