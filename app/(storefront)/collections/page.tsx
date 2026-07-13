/**
 * BIBAZ — All Collections Page (DATABASE-DRIVEN)
 * Route: /collections
 */

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic"; // Always fresh from DB

export const metadata: Metadata = {
  title: "All Collections — BIBAZ",
  description:
    "Browse all BIBAZ collections — Kaftan, Cord Set, Abaya, Cape, Kamij Set and more premium women's fashion.",
};

export default async function CollectionsPage() {
  // Fetch ALL categories from database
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
        <Breadcrumb items={[{ label: "All Collections" }]} />

        {/* Header */}
        <div className="mt-8 mb-12 text-center">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#b8935a] uppercase mb-3">
            Explore Everything
          </p>
          <h1 className="text-4xl md:text-5xl font-serif font-light tracking-wide text-[#1a1a1a]">
            All Collections
          </h1>
          <div className="w-16 h-0.5 bg-[#b8935a] mx-auto mt-4" />
          <p className="text-[#666] mt-4 text-base">
            Discover our complete range of premium women&apos;s fashion
          </p>
        </div>

        {/* Collections Grid */}
        {categories.length === 0 ? (
          <div className="text-center py-20 text-[#999]">
            <p className="text-lg">No collections found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/collections/${cat.slug}`}
                className="group relative overflow-hidden rounded-xl shadow-sm hover:shadow-xl transition-all duration-500 bg-white"
              >
                {/* Image */}
                <div className="relative aspect-[3/4] overflow-hidden bg-[#f5f0ea]">
                  {cat.image ? (
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-700"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-[#f5f0ea] to-[#e8e0d5]">
                      <span className="text-5xl font-serif font-light text-[#b8935a]/40">
                        {cat.name.charAt(0)}
                      </span>
                    </div>
                  )}
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  {/* Product Count Badge */}
                  <div className="absolute top-3 right-3">
                    <span className="bg-white/90 text-[#1a1a1a] text-xs font-semibold px-2.5 py-1 rounded-full">
                      {cat._count.products} items
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                  <p className="text-xs font-medium tracking-[0.15em] uppercase text-[#e8c98a] mb-1">
                    Collection
                  </p>
                  <h2 className="text-lg font-serif font-medium leading-tight">
                    {cat.name}
                  </h2>
                  <div className="flex items-center mt-2 text-white/80 text-sm group-hover:text-white transition-colors">
                    <span>Shop Now</span>
                    <svg
                      className="ml-1.5 w-3.5 h-3.5 group-hover:translate-x-1 transition-transform"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* New Arrivals CTA */}
        <div className="mt-16 text-center p-10 rounded-2xl bg-gradient-to-r from-[#f5f0ea] to-[#e8e0d5]">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#b8935a] uppercase mb-3">
            Just In
          </p>
          <h2 className="text-2xl md:text-3xl font-serif font-light text-[#1a1a1a] mb-4">
            New Arrivals
          </h2>
          <p className="text-[#666] mb-6 max-w-md mx-auto">
            Fresh styles added weekly — be the first to discover our latest designs
          </p>
          <Link
            href="/collections/new-arrivals"
            className="inline-flex items-center gap-2 bg-[#1a1a1a] text-white px-8 py-3 rounded-full text-sm font-medium hover:bg-[#333] transition-colors"
          >
            Shop New Arrivals
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
}
