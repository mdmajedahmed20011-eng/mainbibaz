"use client";

/**
 * BIBAZ — Header (Premium v2.0)
 * Clean, minimal, luxury feel
 * Design Guide: 64px height, subtle border, backdrop-blur
 */

import Link from "next/link";
import Image from "next/image";
import { User, X } from "lucide-react";
import { useState, useEffect } from "react";
import { MobileNav } from "./mobile-nav";
import { CartButton } from "./cart-button";
import { SearchBar } from "./search-bar";
import { MegaMenu } from "../storefront/mega-menu";

const navLinks = [
  { href: "/collections/kaftan", label: "Kaftan" },
  { href: "/collections/cord-set", label: "Cord Set" },
  { href: "/collections/abaya", label: "Abaya" },
  { href: "/collections/cape", label: "Cape" },
  { href: "/collections/kamij-set", label: "Kamij Set" },
  { href: "/about", label: "About Us" },
];

const megaMenuData: Record<
  string,
  {
    categories: { label: string; href: string }[];
    styles: { label: string; href: string }[];
    featured: { title: string; subtitle: string; image: string; href: string };
  }
> = {
  Kaftan: {
    categories: [
      { label: "Shop All Kaftan", href: "/collections/kaftan" },
      { label: "Tye Dye Kaftan", href: "/collections/kaftan" },
      { label: "Silk Crape Kaftan", href: "/collections/kaftan" },
      { label: "Velvet Kaftan", href: "/collections/kaftan" },
    ],
    styles: [
      { label: "Long Length (52-54 inch)", href: "/collections/kaftan" },
      { label: "Mid Length (46-48 inch)", href: "/collections/kaftan" },
      { label: "Short Length (41-43 inch)", href: "/collections/kaftan" },
      { label: "Embroidered Luxury", href: "/collections/kaftan" },
    ],
    featured: {
      title: "Pink & Teal Ombre Kaftan",
      subtitle: "Premium Crape Silk Designer Wear",
      image:
        "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961964/bibaz/products/0bcafce4-8d43-4f3e-a1c2-59642e51c611.png",
      href: "/collections/kaftan",
    },
  },
  "Cord Set": {
    categories: [
      { label: "Shop All Cord Sets", href: "/collections/cord-set" },
      { label: "Rose Pink Cord Set", href: "/collections/cord-set" },
      { label: "Designer Tye Dye Cord Set", href: "/collections/cord-set" },
    ],
    styles: [
      { label: "2 Piece Co-ord Set", href: "/collections/cord-set" },
      { label: "Crape Silk Ensemble", href: "/collections/cord-set" },
    ],
    featured: {
      title: "Rose Pink Kaftan Cord Set",
      subtitle: "Effortless 2-Piece Designer Co-ord",
      image:
        "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961963/bibaz/products/0417aaaa-da0e-4170-9955-ce2a591954c6.png",
      href: "/collections/cord-set",
    },
  },
  Abaya: {
    categories: [
      { label: "Shop All Abaya", href: "/collections/abaya" },
      { label: "Luxury Modest Abaya", href: "/collections/abaya" },
    ],
    styles: [
      { label: "Front Open Abaya", href: "/collections/abaya" },
      { label: "Modest Designer Abaya", href: "/collections/abaya" },
    ],
    featured: {
      title: "Designer Modest Wear",
      subtitle: "Elegant Modest Fashion Collection",
      image:
        "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961978/bibaz/products/72cd69a9-0f87-4b3e-b9a2-318c1f09538f.png",
      href: "/collections/abaya",
    },
  },
  Cape: {
    categories: [
      { label: "Shop All Capes", href: "/collections/cape" },
      { label: "Designer Cape Sets", href: "/collections/cape" },
    ],
    styles: [{ label: "Flowing Layered Cape", href: "/collections/cape" }],
    featured: {
      title: "Bespoke Designer Cape",
      subtitle: "High Fashion Fusion Outerwear",
      image:
        "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961968/bibaz/products/1ca3cc49-6152-4f4c-b11c-f44fd63b37dc.png",
      href: "/collections/cape",
    },
  },
  "Kamij Set": {
    categories: [
      { label: "Shop All Kamij Sets", href: "/collections/kamij-set" },
      { label: "Embroidered Kamij", href: "/collections/kamij-set" },
    ],
    styles: [{ label: "Traditional Fusion Suit", href: "/collections/kamij-set" }],
    featured: {
      title: "Designer Kamij Set",
      subtitle: "Crafted Elegance for Every Occasion",
      image:
        "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961972/bibaz/products/60224609-864e-45e5-a7e6-1f14b097f09f.png",
      href: "/collections/kamij-set",
    },
  },
};

export function Header({ settings = {} }: { settings?: Record<string, unknown> }) {
  const [showAnnouncement, setShowAnnouncement] = useState(false);

  useEffect(() => {
    const isDismissed = localStorage.getItem("bibaz_announcement_dismissed");
    if (!isDismissed) {
      // Use timeout to prevent synchronous setState in effect (lint error)
      const timer = setTimeout(() => setShowAnnouncement(true), 0);
      return () => clearTimeout(timer);
    }
  }, []);

  const dismissAnnouncement = () => {
    setShowAnnouncement(false);
    localStorage.setItem("bibaz_announcement_dismissed", "true");
  };

  const freeShippingThreshold = Number(settings.free_shipping_threshold || 0);
  const announcementText =
    freeShippingThreshold > 0
      ? `Complimentary Luxury Express Delivery on orders above ৳${freeShippingThreshold.toLocaleString()} | Nationwide Cash on Delivery`
      : "Complimentary Luxury Express Delivery on orders above ৳10,000 | Nationwide Cash on Delivery";

  return (
    <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-xl supports-[backdrop-filter]:bg-white/80 border-b border-[#e8e6e1] shadow-sm transition-all duration-300">
      {/* Editorial Announcement Bar */}
      {showAnnouncement && (
        <div className="bg-[#0f0e0d] text-[#e8ce9e] border-b border-[#c9a96e]/25 text-center text-[9.5px] md:text-[10.5px] font-semibold tracking-[0.14em] md:tracking-[0.18em] uppercase py-2 md:py-2.5 px-6 relative">
          <p className="flex items-center justify-center gap-1.5 md:gap-2 truncate">
            <span className="text-[#c9a96e] shrink-0">✦</span>
            <span className="md:hidden truncate">PRE-ORDER BASED • CASH ON DELIVERY</span>
            <span className="hidden md:inline">{announcementText}</span>
            <span className="text-[#c9a96e] shrink-0">✦</span>
          </p>
          <button
            onClick={dismissAnnouncement}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#e8ce9e]/70 hover:text-[#e8ce9e] transition-colors p-1"
            aria-label="Close announcement"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main Luxury Header — 72px */}
      <div className="relative">
        <div className="container mx-auto px-6 md:px-12 static">
          <div className="flex h-[72px] items-center justify-between">
            {/* Left: Mobile menu + Brand Logo */}
            <div className="flex items-center gap-5">
              <MobileNav links={navLinks} />
              <Link href="/" className="flex items-center group">
                <Image
                  src={
                    (settings.store_logo as string) ||
                    "/images/logo/348254398_927747708509948_4192295653740697805_n.jpg"
                  }
                  alt="BIBAZ"
                  width={42}
                  height={42}
                  className="h-10 w-auto group-hover:scale-105 transition-transform duration-300"
                />
              </Link>
            </div>

            {/* Center: Haute-Couture Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-9 static" aria-label="Main navigation">
              {navLinks.map((link) => {
                const hasMegaMenu = link.label in megaMenuData;
                const menu = megaMenuData[link.label];

                if (hasMegaMenu && menu) {
                  return (
                    <MegaMenu key={link.href} label={link.label} href={link.href} data={menu} />
                  );
                }

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    prefetch={true}
                    className="text-[12.5px] font-bold uppercase tracking-[0.14em] text-[#0f0e0d]/80 hover:text-[#c9a96e] py-6 block transition-colors relative after:absolute after:bottom-1.5 after:left-0 after:w-full after:h-[1.5px] after:bg-[#c9a96e] after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300"
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Search + Cart + User */}
            <div className="flex items-center gap-1.5">
              <SearchBar />
              <CartButton />
              <Link
                href="/account"
                className="flex items-center justify-center size-10 rounded-full text-[#0f0e0d]/70 hover:text-[#0f0e0d] hover:bg-[#f9f7f2] transition-all"
                aria-label="My account"
              >
                <User className="h-5 w-5" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
