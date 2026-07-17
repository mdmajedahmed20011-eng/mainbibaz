/* eslint-disable */
"use client";

/**
 * BIBAZ — Home UI Orchestrator (Refactored v4.0)
 * Lightweight orchestrator using next/dynamic for below-fold lazy loading.
 * Hero is eager-loaded (above-fold), all other sections are code-split.
 */

import dynamic from "next/dynamic";
import { HeroSlider, type HeroSlide } from "@/components/home/hero-slider";
import { TrustBadges } from "@/components/home/trust-badges";
import type { CategoryItem } from "@/components/home/category-grid";
import type { LookbookLook } from "@/components/home/lookbook-section";
import type { CollectionShowcaseItem } from "@/components/home/collections-showcase";
import type { ArrivalsProduct } from "@/components/home/new-arrivals-grid";
import type { Testimonial } from "@/components/home/testimonials-carousel";

/* ──────────────── Dynamic Imports with Loading Skeletons ──────────────── */

const CategoryGrid = dynamic(
  () => import("@/components/home/category-grid").then((mod) => mod.CategoryGrid),
  {
    loading: () => (
      <section className="py-16 md:py-24 bg-[#f8f5f0]">
        <div className="container mx-auto px-4 md:px-12 lg:px-16 max-w-7xl">
          <div className="h-6 w-48 skeleton-shimmer mx-auto mb-12 rounded" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="aspect-[3/4] skeleton-shimmer rounded-sm" />
            ))}
          </div>
        </div>
      </section>
    ),
    ssr: false,
  }
);

const NewArrivalsGrid = dynamic(
  () => import("@/components/home/new-arrivals-grid").then((mod) => mod.NewArrivalsGrid),
  {
    loading: () => (
      <section className="py-16 md:py-28 bg-white">
        <div className="container mx-auto px-4 md:px-12 lg:px-16 max-w-7xl">
          <div className="h-6 w-40 skeleton-shimmer mb-12 rounded" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-8 md:gap-x-6 md:gap-y-14">
            {[...Array(8)].map((_, i) => (
              <div key={i}>
                <div className="aspect-[3/4] skeleton-shimmer mb-3 rounded-sm" />
                <div className="h-3 w-3/4 skeleton-shimmer rounded mb-2" />
                <div className="h-3 w-1/2 skeleton-shimmer rounded" />
              </div>
            ))}
          </div>
        </div>
      </section>
    ),
    ssr: false,
  }
);

const LookbookSection = dynamic(
  () => import("@/components/home/lookbook-section").then((mod) => mod.LookbookSection),
  {
    loading: () => (
      <section className="py-16 md:py-24 bg-surface-warm">
        <div className="container mx-auto px-4 md:px-12 lg:px-16 max-w-7xl">
          <div className="grid grid-cols-12 gap-16 items-center">
            <div className="col-span-5 space-y-4">
              <div className="h-8 w-48 skeleton-shimmer rounded" />
              <div className="h-12 w-full skeleton-shimmer rounded" />
              <div className="h-12 w-full skeleton-shimmer rounded" />
            </div>
            <div className="col-span-7 aspect-[3/4] skeleton-shimmer rounded-sm" />
          </div>
        </div>
      </section>
    ),
    ssr: false,
  }
);

const CollectionsShowcase = dynamic(
  () => import("@/components/home/collections-showcase").then((mod) => mod.CollectionsShowcase),
  {
    loading: () => (
      <section className="py-16 md:py-24 bg-white">
        <div className="container mx-auto px-4 md:px-12 lg:px-16 max-w-7xl">
          <div className="h-6 w-48 skeleton-shimmer mx-auto mb-12 rounded" />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="aspect-[4/5] skeleton-shimmer rounded-sm" />
            ))}
          </div>
        </div>
      </section>
    ),
    ssr: false,
  }
);

const TestimonialsCarousel = dynamic(
  () => import("@/components/home/testimonials-carousel").then((mod) => mod.TestimonialsCarousel),
  {
    loading: () => (
      <section className="py-16 md:py-24 bg-[#f8f5f0]">
        <div className="container mx-auto px-4 md:px-12 lg:px-16 max-w-5xl">
          <div className="h-6 w-40 skeleton-shimmer mx-auto mb-10 rounded" />
          <div className="h-48 skeleton-shimmer rounded-sm" />
        </div>
      </section>
    ),
    ssr: false,
  }
);

const EditorialSection = dynamic(
  () => import("@/components/home/editorial-section").then((mod) => mod.EditorialSection),
  {
    loading: () => (
      <section className="py-16 md:py-24 bg-[#faf9f6]">
        <div className="container mx-auto px-4 md:px-12 lg:px-16 max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
            <div className="col-span-5 aspect-[4/5] skeleton-shimmer rounded-sm" />
            <div className="col-span-7 space-y-4">
              <div className="h-6 w-32 skeleton-shimmer rounded" />
              <div className="h-10 w-3/4 skeleton-shimmer rounded" />
              <div className="h-20 w-full skeleton-shimmer rounded" />
            </div>
          </div>
        </div>
      </section>
    ),
    ssr: false,
  }
);

/* ──────────────── Static Data ──────────────── */

const heroSlides: HeroSlide[] = [
  {
    image:
      "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783962103/bibaz/banners/Biba_NXT-D.jpg",
    title: "TYE DYE CRAPE SILK KAFTANS",
    subtitle: "Discover our luxury handcrafted Tye Dye Kaftans & Designer Dresses.",
    link: "/collections/kaftan",
    overline: "NEW SEASON",
    color: "from-black/60",
  },
  {
    image:
      "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783962104/bibaz/banners/Flat-50-D.jpg",
    title: "EXQUISITE CORD SETS & CAPES",
    subtitle: "Rose Pink & Designer 2-Piece Co-ord Sets for effortlessly elegant silhouettes.",
    link: "/collections/cord-set",
    overline: "DESIGNER EDIT",
    color: "from-[#2b2118]/60",
  },
  {
    image:
      "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783962105/bibaz/banners/Flat-50_Girls-D.jpg",
    title: "MODEST ABAYA & KAMIJ SETS",
    subtitle: "Curated modest designer ensembles blending timeless heritage with comfort.",
    link: "/collections/abaya",
    overline: "FESTIVE CELEBRATIONS",
    color: "from-[#1c2420]/60",
  },
];

const testimonials: Testimonial[] = [
  {
    quote:
      "The fabric quality and intricate embroidery on the Kurta set are simply outstanding. It draped elegantly and felt extremely premium. BIBAZ has completely elevated my festive wardrobe.",
    author: "Ananya Rahman",
    designation: "Verified Buyer — Dhaka",
    stars: 5,
  },
  {
    quote:
      "I am amazed by the butterfly abaya. The fluid silhouette, fine stitch work, and breathable fabric represent the highest level of craftsmanship. Highly recommend their luxury modest wear.",
    author: "Farhana Islam",
    designation: "Verified Buyer — Sylhet",
    stars: 5,
  },
  {
    quote:
      "Their single-page checkout is incredibly fast, and customer support guided me dynamically with sizing. The block print cotton saree is beautiful and so easy to drape. Exceeded my expectations!",
    author: "Nusrat Jahan",
    designation: "Verified Buyer — Chittagong",
    stars: 5,
  },
];

/* ──────────────── Main Component ──────────────── */

export function HomeUI({ dbProducts, dbCategories }: { dbProducts: any[]; dbCategories: any[] }) {
  /* ── Map ALL database categories to UI ── */
  const mappedCategories: CategoryItem[] = dbCategories.map((c, i) => {
    const fallbackImages = [
      "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961964/bibaz/products/0bcafce4-8d43-4f3e-a1c2-59642e51c611.png",
      "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961963/bibaz/products/0417aaaa-da0e-4170-9955-ce2a591954c6.png",
      "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961978/bibaz/products/72cd69a9-0f87-4b3e-b9a2-318c1f09538f.png",
      "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961968/bibaz/products/1ca3cc49-6152-4f4c-b11c-f44fd63b37dc.png",
    ];
    return {
      name: c.name,
      slug: c.slug,
      productCount: c._count?.products || 0,
      image: c.image || fallbackImages[i % 4],
    };
  });

  /* ── Map database products to UI ── */
  const mappedProducts: ArrivalsProduct[] = dbProducts.slice(0, 8).map((p) => {
    const variantPrice = p.variants?.[0]?.price ? Number(p.variants[0].price) : Number(p.basePrice);
    const variantImages = p.variants?.[0]?.images;
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: variantPrice,
      compareAtPrice: Math.round(variantPrice * 1.2),
      image:
        Array.isArray(variantImages) && variantImages.length > 0
          ? variantImages[0]
          : "/images/products/placeholder.jpg",
      category: p.category?.name || "Uncategorized",
      isNew: true,
    };
  });

  /* ── Lookbook looks ── */
  const lookbookLooks: LookbookLook[] =
    dbProducts.length >= 3
      ? dbProducts.slice(0, 3).map((p, i) => {
          const variantPrice = p.variants?.[0]?.price
            ? Number(p.variants[0].price)
            : Number(p.basePrice);
          const variantImages = p.variants?.[0]?.images;
          const tags = ["EVERYDAY LUXE", "HERITAGE PRINT", "FESTIVE EID"];
          return {
            id: p.id,
            image:
              Array.isArray(variantImages) && variantImages.length > 0
                ? variantImages[0]
                : "/images/products/placeholder.jpg",
            title: p.category?.name || "Exclusive",
            subtitle: p.name,
            slug: p.slug,
            price: variantPrice,
            tag: tags[i % 3] as string,
          };
        })
      : [
          {
            id: "look1",
            image: "/images/products/borka/borka 2.jpg",
            title: "Borka & Abaya",
            subtitle: "Premium Winter Jacket",
            slug: "premium-winter-jacket",
            price: 5000,
            tag: "EVERYDAY LUXE",
          },
          {
            id: "look2",
            image: "/images/products/boutique/bouthik 2.webp",
            title: "Boutique",
            subtitle: "Black & White Zebra",
            slug: "black-white-zebra",
            price: 4500,
            tag: "HERITAGE PRINT",
          },
          {
            id: "look3",
            image: "/images/products/borka/borka 4.jpg",
            title: "Borka & Abaya",
            subtitle: "Black & White Zebra Print Open Abaya",
            slug: "black-white-zebra-print-open-abaya",
            price: 2500,
            tag: "FESTIVE EID",
          },
        ];

  /* ── Collections showcase ── */
  const allCollections: CollectionShowcaseItem[] = [
    {
      title: "Eid & Festive Edit",
      image:
        "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961972/bibaz/products/60224609-864e-45e5-a7e6-1f14b097f09f.png",
      href: "/collections/eid-festive-edit",
      tag: "FESTIVE COLLECTION 2026",
    },
    {
      title: "Bridal & Trousseau",
      image:
        "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961964/bibaz/products/0bcafce4-8d43-4f3e-a1c2-59642e51c611.png",
      href: "/collections/bridal-trousseau",
      tag: "ROYAL BRIDAL LUXE",
    },
    {
      title: "Everyday Luxury",
      image:
        "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961963/bibaz/products/0417aaaa-da0e-4170-9955-ce2a591954c6.png",
      href: "/collections/everyday-luxury",
      tag: "DAILY ELEGANCE",
    },
    {
      title: "Tye Dye Crape Silk Series",
      image:
        "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961978/bibaz/products/72cd69a9-0f87-4b3e-b9a2-318c1f09538f.png",
      href: "/collections/kaftan",
      tag: "SIGNATURE OMBRE EDIT",
    },
    {
      title: "Velvet Heritage Collection",
      image:
        "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961968/bibaz/products/1ca3cc49-6152-4f4c-b11c-f44fd63b37dc.png",
      href: "/collections/kaftan",
      tag: "SHIMMERY VELVET LUXE",
    },
    {
      title: "Bespoke Designer Cord Sets",
      image:
        "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961964/bibaz/products/0bcafce4-8d43-4f3e-a1c2-59642e51c611.png",
      href: "/collections/cord-set",
      tag: "MODERN CO-ORD EDIT",
    },
  ];

  return (
    <div className="flex flex-col bg-[#fdfcfa] overflow-hidden">
      {/* 1. HERO — Eager loaded (above fold) */}
      <HeroSlider slides={heroSlides} />

      {/* 2. TRUST BADGES — Lightweight, eager */}
      <TrustBadges />

      {/* 3. CATEGORY GRID — Lazy loaded */}
      <CategoryGrid categories={mappedCategories} />

      {/* 4. NEW ARRIVALS — Lazy loaded */}
      <NewArrivalsGrid products={mappedProducts} />

      {/* 5. LOOKBOOK — Lazy loaded */}
      <LookbookSection looks={lookbookLooks} />

      {/* 6. ALL COLLECTIONS — Lazy loaded */}
      <CollectionsShowcase collections={allCollections} />

      {/* 7. TESTIMONIALS — Lazy loaded */}
      <TestimonialsCarousel testimonials={testimonials} />

      {/* 8. SHORT BRAND STORY — Lazy loaded */}
      <EditorialSection />
    </div>
  );
}
