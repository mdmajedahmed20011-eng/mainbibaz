/**
 * BIBAZ — All Categories Page (DATABASE-DRIVEN)
 * Route: /categories
 */

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Categories — BIBAZ",
  description:
    "Browse all BIBAZ clothing categories — Kaftans, Cord Sets, Abayas, Capes, Kamij Sets, Sharis and more.",
};

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    include: {
      _count: { select: { products: true } },
    },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="min-h-screen bg-[#fdfcfa]">
      <div className="container mx-auto px-4 py-8 md:py-12 max-w-7xl">
        <Breadcrumb items={[{ label: "All Categories" }]} />

        {/* Header */}
        <div className="mt-8 mb-12 text-center">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#b8935a] uppercase mb-3">
            SHOP BY CATEGORY
          </p>
          <h1 className="text-4xl md:text-5xl font-serif font-light tracking-wide text-[#1a1a1a]">
            All Categories
          </h1>
          <div className="w-16 h-0.5 bg-[#b8935a] mx-auto mt-4" />
          <p className="text-[#666] mt-4 text-base">
            Explore our complete range of categories curated for every occasion
          </p>
        </div>

        {/* Categories Grid */}
        {categories.length === 0 ? (
          <div className="text-center py-20 text-[#999]">
            <p className="text-lg">No categories found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-8">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/collections/${cat.slug}`}
                className="group relative overflow-hidden rounded-sm shadow-sm hover:shadow-xl transition-all duration-500 aspect-[3/4] bg-neutral-100 block"
              >
                <Image
                  src={
                    cat.image ||
                    "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961964/bibaz/products/0bcafce4-8d43-4f3e-a1c2-59642e51c611.png"
                  }
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute inset-3 border border-white/10 group-hover:border-white/25 transition-colors pointer-events-none z-10" />

                <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 z-20">
                  <span className="text-[10px] tracking-widest text-[#b8935a] uppercase font-bold block mb-1">
                    {cat._count.products} Products
                  </span>
                  <h2 className="text-lg md:text-xl font-serif text-white group-hover:text-[#b8935a] transition-colors">
                    {cat.name}
                  </h2>
                  <span className="text-[11px] text-white/80 uppercase tracking-wider font-semibold mt-2 inline-block group-hover:translate-x-1 transition-transform">
                    Explore Category →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
