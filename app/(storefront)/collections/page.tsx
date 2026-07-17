/**
 * BIBAZ — All Collections Page (EXCLUSIVE ATELIER COLLECTIONS)
 * Route: /collections
 */

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Collections — BIBAZ",
  description:
    "Explore exclusive BIBAZ collections — Eid & Festive Edit, Bridal & Trousseau, Everyday Luxury, Signature Tye-Dye Series and more.",
};

export default async function CollectionsPage() {
  const curatedCollections = [
    {
      title: "Eid & Festive Edit",
      image:
        "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961972/bibaz/products/60224609-864e-45e5-a7e6-1f14b097f09f.png",
      href: "/collections/eid-festive-edit",
      tag: "FESTIVE COLLECTION 2026",
      desc: "Celebration-ready designer ensembles tailored with heritage craftsmanship",
    },
    {
      title: "Bridal & Trousseau",
      image:
        "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961964/bibaz/products/0bcafce4-8d43-4f3e-a1c2-59642e51c611.png",
      href: "/collections/bridal-trousseau",
      tag: "ROYAL BRIDAL LUXE",
      desc: "Regal silhouettes and luxurious drapery for brides and weddings",
    },
    {
      title: "Everyday Luxury",
      image:
        "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961963/bibaz/products/0417aaaa-da0e-4170-9955-ce2a591954c6.png",
      href: "/collections/everyday-luxury",
      tag: "DAILY ELEGANCE",
      desc: "Effortlessly elegant modest comfort for everyday sophistication",
    },
    {
      title: "Tye Dye Crape Silk Series",
      image:
        "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961978/bibaz/products/72cd69a9-0f87-4b3e-b9a2-318c1f09538f.png",
      href: "/collections/kaftan",
      tag: "SIGNATURE OMBRE EDIT",
      desc: "Artisanal hand-crafted ombre tye-dye pure crape silk kaftans",
    },
    {
      title: "Velvet Heritage Collection",
      image:
        "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961968/bibaz/products/1ca3cc49-6152-4f4c-b11c-f44fd63b37dc.png",
      href: "/collections/kaftan",
      tag: "SHIMMERY VELVET LUXE",
      desc: "Rich self-print shimmery velvet luxury silhouettes",
    },
    {
      title: "Bespoke Designer Cord Sets",
      image:
        "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961964/bibaz/products/0bcafce4-8d43-4f3e-a1c2-59642e51c611.png",
      href: "/collections/cord-set",
      tag: "MODERN CO-ORD EDIT",
      desc: "Contemporary coordinated 2-piece designer luxury wear",
    },
  ];

  // Also fetch DB categories so users can easily browse by category too
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="min-h-screen bg-[#fdfcfa]">
      <div className="container mx-auto px-4 py-8 md:py-12 max-w-7xl">
        <Breadcrumb items={[{ label: "All Collections" }]} />

        {/* Luxury Haute-Couture Header */}
        <div className="mt-10 mb-14 text-center">
          <span className="inline-block px-3.5 py-1 rounded-full border border-[#c9a96e]/50 bg-[#c9a96e]/10 text-[#0f0e0d] text-[10px] uppercase tracking-[0.28em] font-bold mb-4">
            ✦ EXCLUSIVE ATELIER EDITIONS ✦
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-[#0f0e0d] font-heading">
            All Collections
          </h1>
          <div className="w-20 h-[2px] bg-[#c9a96e] mx-auto mt-5" />
          <p className="text-neutral-600 mt-4 text-sm md:text-base max-w-xl mx-auto font-sans">
            Discover our curated seasonal edits, haute-couture bridal trousseau series, and luxury
            everyday silhouettes.
          </p>
        </div>

        {/* Curated Collections Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 md:gap-9 mb-24">
          {curatedCollections.map((col) => (
            <Link
              key={col.title}
              href={col.href}
              className="group relative overflow-hidden rounded-sm shadow-luxury hover:shadow-gold-glow transition-all duration-500 aspect-[4/5] bg-neutral-900 block border border-[#e8e6e1]/40"
            >
              <Image
                src={col.image}
                alt={col.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover group-hover:scale-110 transition-transform duration-[1200ms]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className="absolute inset-3.5 border border-[#c9a96e]/25 group-hover:border-[#c9a96e]/70 transition-all duration-500 pointer-events-none z-10" />

              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 z-20">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#c9a96e]/20 border border-[#c9a96e]/40 text-[#e8ce9e] text-[9.5px] uppercase tracking-[0.24em] font-bold mb-2.5">
                  ✦ {col.tag}
                </span>
                <h2 className="text-2xl md:text-3xl font-bold font-heading text-white group-hover:text-[#e8ce9e] transition-colors">
                  {col.title}
                </h2>
                <p className="text-xs md:text-sm text-neutral-300 mt-2 line-clamp-2 leading-relaxed">
                  {col.desc}
                </p>
                <span className="text-[11px] text-[#e8ce9e] uppercase tracking-[0.16em] font-bold mt-4 inline-flex items-center gap-1.5 group-hover:translate-x-1.5 transition-transform">
                  Explore Collection →
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Category Switcher */}
        <div className="border-t border-black/10 pt-12 pb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-serif text-[#1a1a1a]">Shop by Category</h3>
            <Link
              href="/categories"
              className="text-xs uppercase tracking-widest font-bold text-[#b8935a] hover:underline"
            >
              View All Categories →
            </Link>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/collections/${cat.slug}`}
                className="px-4 py-2 rounded-sm border border-black/15 bg-white hover:bg-[#1a1a1a] hover:text-white transition-colors text-xs font-semibold uppercase tracking-wider"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
