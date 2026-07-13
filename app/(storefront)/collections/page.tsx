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
      image: "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961972/bibaz/products/60224609-864e-45e5-a7e6-1f14b097f09f.png",
      href: "/collections/eid-festive-edit",
      tag: "FESTIVE COLLECTION 2026",
      desc: "Celebration-ready designer ensembles tailored with heritage craftsmanship",
    },
    {
      title: "Bridal & Trousseau",
      image: "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961964/bibaz/products/0bcafce4-8d43-4f3e-a1c2-59642e51c611.png",
      href: "/collections/bridal-trousseau",
      tag: "ROYAL BRIDAL LUXE",
      desc: "Regal silhouettes and luxurious drapery for brides and weddings",
    },
    {
      title: "Everyday Luxury",
      image: "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961963/bibaz/products/0417aaaa-da0e-4170-9955-ce2a591954c6.png",
      href: "/collections/everyday-luxury",
      tag: "DAILY ELEGANCE",
      desc: "Effortlessly elegant modest comfort for everyday sophistication",
    },
    {
      title: "Tye Dye Crape Silk Series",
      image: "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961978/bibaz/products/72cd69a9-0f87-4b3e-b9a2-318c1f09538f.png",
      href: "/collections/kaftan",
      tag: "SIGNATURE OMBRE EDIT",
      desc: "Artisanal hand-crafted ombre tye-dye pure crape silk kaftans",
    },
    {
      title: "Velvet Heritage Collection",
      image: "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961968/bibaz/products/1ca3cc49-6152-4f4c-b11c-f44fd63b37dc.png",
      href: "/collections/kaftan",
      tag: "SHIMMERY VELVET LUXE",
      desc: "Rich self-print shimmery velvet luxury silhouettes",
    },
    {
      title: "Bespoke Designer Cord Sets",
      image: "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961964/bibaz/products/0bcafce4-8d43-4f3e-a1c2-59642e51c611.png",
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

        {/* Header */}
        <div className="mt-8 mb-12 text-center">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#b8935a] uppercase mb-3">
            ATELIER EDITIONS
          </p>
          <h1 className="text-4xl md:text-5xl font-serif font-light tracking-wide text-[#1a1a1a]">
            All Collections
          </h1>
          <div className="w-16 h-0.5 bg-[#b8935a] mx-auto mt-4" />
          <p className="text-[#666] mt-4 text-base">
            Discover our curated seasonal edits and signature design series
          </p>
        </div>

        {/* Curated Collections Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mb-20">
          {curatedCollections.map((col) => (
            <Link
              key={col.title}
              href={col.href}
              className="group relative overflow-hidden rounded-sm shadow-sm hover:shadow-xl transition-all duration-500 aspect-[4/5] bg-neutral-100 block"
            >
              <Image
                src={col.image}
                alt={col.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="absolute inset-3 border border-white/10 group-hover:border-white/25 transition-colors pointer-events-none z-10" />

              <div className="absolute bottom-0 left-0 right-0 p-5 md:p-7 z-20">
                <span className="text-[10px] tracking-widest text-[#b8935a] uppercase font-bold block mb-1.5">
                  {col.tag}
                </span>
                <h2 className="text-xl md:text-2xl font-serif text-white group-hover:text-[#b8935a] transition-colors">
                  {col.title}
                </h2>
                <p className="text-xs text-white/75 mt-1.5 line-clamp-2">
                  {col.desc}
                </p>
                <span className="text-[11px] text-white uppercase tracking-wider font-semibold mt-3 inline-block group-hover:translate-x-1 transition-transform">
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
