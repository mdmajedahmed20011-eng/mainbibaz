/**
 * BIBAZ — Production Ready Database Seed Script
 * Seeds official PDF Categories & 18 Authentic Products from BIBAZ Designer Catalog
 *
 * Usage: npx tsx prisma/seed.ts
 */

import "dotenv/config";
import { prisma } from "../lib/db";

// 1. Official PDF Categories (9 Categories)
const CATEGORIES = [
  {
    name: "Kaftan",
    slug: "kaftan",
    image:
      "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961964/bibaz/products/0bcafce4-8d43-4f3e-a1c2-59642e51c611.png",
    sortOrder: 1,
  },
  {
    name: "Cord Set",
    slug: "cord-set",
    image:
      "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961963/bibaz/products/0417aaaa-da0e-4170-9955-ce2a591954c6.png",
    sortOrder: 2,
  },
  {
    name: "Abaya",
    slug: "abaya",
    image:
      "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961978/bibaz/products/72cd69a9-0f87-4b3e-b9a2-318c1f09538f.png",
    sortOrder: 3,
  },
  {
    name: "Cape",
    slug: "cape",
    image:
      "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961968/bibaz/products/1ca3cc49-6152-4f4c-b11c-f44fd63b37dc.png",
    sortOrder: 4,
  },
  {
    name: "Kamij Set",
    slug: "kamij-set",
    image:
      "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961972/bibaz/products/60224609-864e-45e5-a7e6-1f14b097f09f.png",
    sortOrder: 5,
  },
  {
    name: "Shari",
    slug: "shari",
    image:
      "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961964/bibaz/products/0bcafce4-8d43-4f3e-a1c2-59642e51c611.png",
    sortOrder: 6,
  },
  {
    name: "Blouse",
    slug: "blouse",
    image:
      "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961968/bibaz/products/1ca3cc49-6152-4f4c-b11c-f44fd63b37dc.png",
    sortOrder: 7,
  },
  {
    name: "Inner & Leggings",
    slug: "inner-leggings",
    image:
      "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961963/bibaz/products/0417aaaa-da0e-4170-9955-ce2a591954c6.png",
    sortOrder: 8,
  },
  {
    name: "Scarf / Hijab",
    slug: "scarf-hijab",
    image:
      "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961978/bibaz/products/72cd69a9-0f87-4b3e-b9a2-318c1f09538f.png",
    sortOrder: 9,
  },
  {
    name: "Eid & Festive Edit",
    slug: "eid-festive-edit",
    image:
      "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961972/bibaz/products/60224609-864e-45e5-a7e6-1f14b097f09f.png",
    sortOrder: 10,
  },
  {
    name: "Bridal & Trousseau",
    slug: "bridal-trousseau",
    image:
      "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961964/bibaz/products/0bcafce4-8d43-4f3e-a1c2-59642e51c611.png",
    sortOrder: 11,
  },
  {
    name: "Everyday Luxury",
    slug: "everyday-luxury",
    image:
      "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961963/bibaz/products/0417aaaa-da0e-4170-9955-ce2a591954c6.png",
    sortOrder: 12,
  },
];

// 2. Official PDF Products (18 Authentic Products)
const PRODUCTS = [
  {
    name: "Pink & Teal Ombre Tye Dye Kaftan",
    slug: "pink-teal-ombre-tye-dye-kaftan",
    categorySlug: "kaftan",
    description:
      "Exclusive handcrafted designer Kaftan in stunning Pink & Teal ombre tye-dye. Crafted from luxurious Crape Silk fabric with a fluid drape and comfortable fit. Designed for elegance and bespoke style. Note: 1,020 TK advance required for order confirmation.",
    basePrice: 7050,
    status: "ACTIVE",
    isFeatured: true,
    variants: [
      {
        size: "Free Size (52-54 inch)",
        color: "Pink & Teal Ombre",
        price: 7050,
        stock: 15,
        images: [
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961964/bibaz/products/0bcafce4-8d43-4f3e-a1c2-59642e51c611.png",
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961968/bibaz/products/1ca3cc49-6152-4f4c-b11c-f44fd63b37dc.png",
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961978/bibaz/products/72cd69a9-0f87-4b3e-b9a2-318c1f09538f.png",
        ],
      },
    ],
  },
  {
    name: "Royal Blue & Sky Blue Tye Dye Kaftan",
    slug: "royal-blue-sky-blue-tye-dye-kaftan",
    categorySlug: "kaftan",
    description:
      "Artisanal Crape Silk Kaftan featuring vibrant Royal Blue and Sky Blue tye-dye patterns. Offers a sophisticated silhouette with free-flowing comfort. Length: 52-54 inches.",
    basePrice: 7050,
    status: "ACTIVE",
    isFeatured: true,
    variants: [
      {
        size: "Free Size (52-54 inch)",
        color: "Royal & Sky Blue",
        price: 7050,
        stock: 12,
        images: [
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961968/bibaz/products/1ca3cc49-6152-4f4c-b11c-f44fd63b37dc.png",
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961972/bibaz/products/60224609-864e-45e5-a7e6-1f14b097f09f.png",
        ],
      },
    ],
  },
  {
    name: "Black & Yellow Tye Dye Kaftan",
    slug: "black-yellow-tye-dye-kaftan",
    categorySlug: "kaftan",
    description:
      "Striking Black & Yellow designer tye-dye Kaftan made from pure Crape Silk. Perfect for festive gatherings and luxury evening wear. Free size with customizable length.",
    basePrice: 7050,
    status: "ACTIVE",
    isFeatured: true,
    variants: [
      {
        size: "Free Size (52-54 inch)",
        color: "Black & Yellow",
        price: 7050,
        stock: 10,
        images: [
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961972/bibaz/products/60224609-864e-45e5-a7e6-1f14b097f09f.png",
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961964/bibaz/products/0bcafce4-8d43-4f3e-a1c2-59642e51c611.png",
        ],
      },
    ],
  },
  {
    name: "Premium Magenta Embroidered Kaftan",
    slug: "premium-magenta-embroidered-kaftan",
    categorySlug: "kaftan",
    description:
      "Royal Magenta Crape Silk Kaftan embellished with exquisite handcrafted neckline detailing and artisanal tye-dye accents. Length: 52-54 inches.",
    basePrice: 8550,
    status: "ACTIVE",
    isFeatured: true,
    variants: [
      {
        size: "Free Size (52-54 inch)",
        color: "Magenta",
        price: 8550,
        stock: 8,
        images: [
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961978/bibaz/products/72cd69a9-0f87-4b3e-b9a2-318c1f09538f.png",
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961966/bibaz/products/0db43fd3-7115-4582-a9a7-d839ec8f9208.png",
        ],
      },
    ],
  },
  {
    name: "Short Length Tye Dye Crape Kaftan",
    slug: "short-length-tye-dye-crape-kaftan",
    categorySlug: "kaftan",
    description:
      "Contemporary Short Length (46-48 inch) Tye Dye Kaftan in soft pastel hues. Made with breathable Crape Silk for everyday luxury and effortless styling.",
    basePrice: 6550,
    status: "ACTIVE",
    isFeatured: false,
    variants: [
      {
        size: "Free Size (46-48 inch)",
        color: "Multi Tye Dye",
        price: 6550,
        stock: 14,
        images: [
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961966/bibaz/products/0db43fd3-7115-4582-a9a7-d839ec8f9208.png",
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961981/bibaz/products/7347ee17-d386-417c-b510-db9ccada9ab2.png",
        ],
      },
    ],
  },
  {
    name: "Teal & Black Striped Tye Dye Kaftan",
    slug: "teal-black-striped-tye-dye-kaftan",
    categorySlug: "kaftan",
    description:
      "Bold Teal & Black designer Kaftan with vertical tye-dye stripes creating an elongating, flattering silhouette. Handcrafted Crape Silk.",
    basePrice: 7550,
    status: "ACTIVE",
    isFeatured: true,
    variants: [
      {
        size: "Free Size (52-54 inch)",
        color: "Teal & Black",
        price: 7550,
        stock: 11,
        images: [
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961981/bibaz/products/7347ee17-d386-417c-b510-db9ccada9ab2.png",
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961984/bibaz/products/767d75a3-18ec-42a0-ba7a-5e87ca7f469f.png",
        ],
      },
    ],
  },
  {
    name: "Powder Blue Tye Dye Kaftan",
    slug: "powder-blue-tye-dye-kaftan",
    categorySlug: "kaftan",
    description:
      "Serene Powder Blue tye-dye Kaftan crafted from premium Crape Silk. Designed with subtle shimmer and handcrafted finish. Length: 52-54 inches.",
    basePrice: 7550,
    status: "ACTIVE",
    isFeatured: false,
    variants: [
      {
        size: "Free Size (52-54 inch)",
        color: "Powder Blue",
        price: 7550,
        stock: 12,
        images: [
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961984/bibaz/products/767d75a3-18ec-42a0-ba7a-5e87ca7f469f.png",
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961977/bibaz/products/6b7d9442-a77a-4b91-8be8-848e72284bfb.png",
        ],
      },
    ],
  },
  {
    name: "Beige & Lilac Ombre Tye Dye Kaftan",
    slug: "beige-lilac-ombre-tye-dye-kaftan",
    categorySlug: "kaftan",
    description:
      "Elegant Beige and Lilac Ombre Kaftan offering sophisticated charm. Soft Crape Silk fabric that drapes effortlessly. Free size.",
    basePrice: 7550,
    status: "ACTIVE",
    isFeatured: false,
    variants: [
      {
        size: "Free Size (52-54 inch)",
        color: "Beige & Lilac",
        price: 7550,
        stock: 9,
        images: [
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961977/bibaz/products/6b7d9442-a77a-4b91-8be8-848e72284bfb.png",
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961971/bibaz/products/5d381e23-cc37-4257-873f-674821b0d7f7.png",
        ],
      },
    ],
  },
  {
    name: "Yellow & Magenta Geometric Tye Dye Kaftan",
    slug: "yellow-magenta-geometric-tye-dye-kaftan",
    categorySlug: "kaftan",
    description:
      "Vibrant Yellow and Magenta geometric tye-dye Kaftan. A standout statement dress handcrafted by BIBAZ master artisans.",
    basePrice: 7550,
    status: "ACTIVE",
    isFeatured: true,
    variants: [
      {
        size: "Free Size (52-54 inch)",
        color: "Yellow & Magenta",
        price: 7550,
        stock: 15,
        images: [
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961971/bibaz/products/5d381e23-cc37-4257-873f-674821b0d7f7.png",
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961974/bibaz/products/60abc5f8-c5b3-44c2-ab1b-27b8e8e0c852.png",
        ],
      },
    ],
  },
  {
    name: "White & Black Ombre Tye Dye Kaftan",
    slug: "white-black-ombre-tye-dye-kaftan",
    categorySlug: "kaftan",
    description:
      "Monochrome White & Black Ombre Kaftan in pure Crape Silk. Timeless fusion design suitable for formal and casual occasions.",
    basePrice: 7550,
    status: "ACTIVE",
    isFeatured: false,
    variants: [
      {
        size: "Free Size (52-54 inch)",
        color: "Monochrome Ombre",
        price: 7550,
        stock: 10,
        images: [
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961974/bibaz/products/60abc5f8-c5b3-44c2-ab1b-27b8e8e0c852.png",
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783962027/bibaz/products/77faf0e1-a3c6-4a78-9341-618d5c29d43f.png",
        ],
      },
    ],
  },
  {
    name: "Classic Tye Dye Crape Silk Kaftan",
    slug: "classic-tye-dye-crape-silk-kaftan",
    categorySlug: "kaftan",
    description:
      "Classic BIBAZ signature Tye Dye Kaftan in luxurious Crape Silk. Length: 52-54 inches. Free size comfortable fit.",
    basePrice: 7050,
    status: "ACTIVE",
    isFeatured: false,
    variants: [
      {
        size: "Free Size (52-54 inch)",
        color: "Classic Dye",
        price: 7050,
        stock: 12,
        images: [
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783962027/bibaz/products/77faf0e1-a3c6-4a78-9341-618d5c29d43f.png",
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783962046/bibaz/products/8f6e1b27-d523-4663-a5a9-a9a3c2548cd2.png",
        ],
      },
    ],
  },
  {
    name: "Elegant Tye Dye Designer Kaftan",
    slug: "elegant-tye-dye-designer-kaftan",
    categorySlug: "kaftan",
    description:
      "Graceful designer Kaftan showcasing handcrafted tye-dye artistry on fluid Crape Silk. A true expression of modern modest fashion.",
    basePrice: 7050,
    status: "ACTIVE",
    isFeatured: false,
    variants: [
      {
        size: "Free Size (52-54 inch)",
        color: "Designer Palette",
        price: 7050,
        stock: 14,
        images: [
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783962046/bibaz/products/8f6e1b27-d523-4663-a5a9-a9a3c2548cd2.png",
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783962049/bibaz/products/a2b64349-d0a3-4b90-afbb-1a7a72005d0e.png",
        ],
      },
    ],
  },
  {
    name: "Casual Tye Dye Crape Kaftan (41-43 inch)",
    slug: "casual-tye-dye-crape-kaftan-41-43",
    categorySlug: "kaftan",
    description:
      "Casual short-length (41-43 inch) Kaftan tunic in Crape Silk. Ideal to pair with trousers or leggings for a chic day-to-evening look.",
    basePrice: 5550,
    status: "ACTIVE",
    isFeatured: false,
    variants: [
      {
        size: "Free Size (41-43 inch)",
        color: "Casual Dye",
        price: 5550,
        stock: 16,
        images: [
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783962049/bibaz/products/a2b64349-d0a3-4b90-afbb-1a7a72005d0e.png",
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783962053/bibaz/products/a2c4691b-ae77-4cc4-bf1c-0ef7f68b452c.png",
        ],
      },
    ],
  },
  {
    name: "Mid Length Tye Dye Crape Kaftan (46-48 inch)",
    slug: "mid-length-tye-dye-crape-kaftan-46-48",
    categorySlug: "kaftan",
    description:
      "Versatile Mid-Length Kaftan (46-48 inch) crafted in Crape Silk. Combines modest elegance with modern ease of wear.",
    basePrice: 5550,
    status: "ACTIVE",
    isFeatured: false,
    variants: [
      {
        size: "Free Size (46-48 inch)",
        color: "Mid Length Dye",
        price: 5550,
        stock: 15,
        images: [
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783962053/bibaz/products/a2c4691b-ae77-4cc4-bf1c-0ef7f68b452c.png",
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783962056/bibaz/products/b554d6ff-cd2a-4fa7-9956-ba929effc5f6.png",
        ],
      },
    ],
  },
  {
    name: "Daily Wear Tye Dye Kaftan Top (41-43 inch)",
    slug: "daily-wear-tye-dye-kaftan-top",
    categorySlug: "kaftan",
    description:
      "Lightweight Daily Wear Kaftan Top (41-43 inch) in soft Crape Silk. Accessible luxury for everyday comfort and style.",
    basePrice: 2750,
    status: "ACTIVE",
    isFeatured: true,
    variants: [
      {
        size: "Free Size (41-43 inch)",
        color: "Daily Dye",
        price: 2750,
        stock: 25,
        images: [
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783962056/bibaz/products/b554d6ff-cd2a-4fa7-9956-ba929effc5f6.png",
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961963/bibaz/products/0417aaaa-da0e-4170-9955-ce2a591954c6.png",
        ],
      },
    ],
  },
  {
    name: "Rose Pink Kaftan Cord Set (2 Piece)",
    slug: "rose-pink-kaftan-cord-set-2-piece",
    categorySlug: "cord-set",
    description:
      "Gorgeous 2-Piece Designer Co-ord Set in Rose Pink. Includes Kaftan Top (Length: 35-36 inch) and matching tailored trousers (Length: 39-40 inch). Crafted in Crape Silk.",
    basePrice: 6550,
    status: "ACTIVE",
    isFeatured: true,
    variants: [
      {
        size: "Free Size (Top 35-36 / Pant 39-40)",
        color: "Rose Pink",
        price: 6550,
        stock: 12,
        images: [
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961963/bibaz/products/0417aaaa-da0e-4170-9955-ce2a591954c6.png",
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783962061/bibaz/products/b9f573fa-dfb2-4cf4-95f9-c9ec78bd553e.png",
        ],
      },
    ],
  },
  {
    name: "Designer Tye Dye Kaftan Cord Set",
    slug: "designer-tye-dye-kaftan-cord-set",
    categorySlug: "cord-set",
    description:
      "Luxury 2-Piece Kaftan Co-ord Set featuring signature BIBAZ Tye Dye patterns. Top length 35-36 inches with coordinated trouser pant 39-40 inches.",
    basePrice: 6550,
    status: "ACTIVE",
    isFeatured: true,
    variants: [
      {
        size: "Free Size (Top 35-36 / Pant 39-40)",
        color: "Designer Tye Dye",
        price: 6550,
        stock: 14,
        images: [
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783962061/bibaz/products/b9f573fa-dfb2-4cf4-95f9-c9ec78bd553e.png",
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961963/bibaz/products/0417aaaa-da0e-4170-9955-ce2a591954c6.png",
        ],
      },
    ],
  },
  {
    name: "Self Print Shimmery Velvet Kaftan",
    slug: "self-print-shimmery-velvet-kaftan",
    categorySlug: "kaftan",
    description:
      "Exquisite Self-Print Shimmery Velvet Kaftan designed for premium celebrations. Offers rich texture, subtle luster, and royal drape. Length: 52-54 inches.",
    basePrice: 7550,
    status: "ACTIVE",
    isFeatured: true,
    variants: [
      {
        size: "Free Size (52-54 inch)",
        color: "Shimmery Velvet",
        price: 7550,
        stock: 10,
        images: [
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783962067/bibaz/products/c0f7236d-6288-44bb-9c5d-c39fbaca88fe.png",
          "https://res.cloudinary.com/dnbol4pey/image/upload/f_auto,q_auto/v1783961964/bibaz/products/0bcafce4-8d43-4f3e-a1c2-59642e51c611.png",
        ],
      },
    ],
  },
];

// Coupons
const COUPONS = [
  { code: "BIBAZ10", type: "PERCENTAGE" as const, value: 10, minOrder: 2000 },
  { code: "BIBAZ20", type: "PERCENTAGE" as const, value: 20, minOrder: 5000 },
  { code: "EID2026", type: "PERCENTAGE" as const, value: 15, minOrder: 3000 },
  { code: "WELCOME", type: "PERCENTAGE" as const, value: 5 },
  { code: "FLAT100", type: "FIXED" as const, value: 100, minOrder: 1500 },
  { code: "FLAT200", type: "FIXED" as const, value: 200, minOrder: 3000 },
];

async function main() {
  console.log("🌱 Starting BIBAZ Official Production Seed...\n");

  // 1. Clean ALL existing data (products, variants, categories)
  console.log("🧹 Cleaning all old demo data...");
  await prisma.orderItem.deleteMany({});
  await prisma.productVariant.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});
  console.log("  ✓ All old demo products, variants and categories cleared successfully");

  // 2. Seed Official Categories
  console.log("\n📁 Seeding official PDF categories...");
  const categoryMap = new Map<string, string>();

  for (const cat of CATEGORIES) {
    const category = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, image: cat.image, sortOrder: cat.sortOrder },
      create: {
        name: cat.name,
        slug: cat.slug,
        image: cat.image,
        sortOrder: cat.sortOrder,
        isActive: true,
      },
    });
    categoryMap.set(cat.slug, category.id);
    console.log(`  ✓ ${cat.name}`);
  }

  // 3. Seed 18 Authentic Products with Variants
  console.log("\n📦 Seeding 18 authentic PDF products...");
  let productCount = 0;
  let variantCount = 0;

  for (const prod of PRODUCTS) {
    const categoryId = categoryMap.get(prod.categorySlug);
    if (!categoryId) {
      console.error(`  ✗ Category not found: ${prod.categorySlug}`);
      continue;
    }

    const product = await prisma.product.create({
      data: {
        name: prod.name,
        slug: prod.slug,
        description: prod.description,
        basePrice: prod.basePrice,
        categoryId,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        status: prod.status as any,
        isFeatured: prod.isFeatured || false,
      },
    });

    for (const variant of prod.variants) {
      const skuBase = prod.slug.substring(0, 8).toUpperCase().replace(/-/g, "");
      const skuSuffix = `${(variantCount + 1).toString().padStart(3, "0")}`;
      const sku = `BBZ-${skuBase}-${skuSuffix}`;

      await prisma.productVariant.create({
        data: {
          productId: product.id,
          sku,
          size: variant.size,
          color: variant.color,
          price: variant.price,
          stock: variant.stock,
          images: variant.images,
          isActive: true,
        },
      });
      variantCount++;
    }

    productCount++;
    console.log(`  ✓ ${prod.name}`);
  }

  // 4. Seed Coupons
  console.log("\n🎟️ Seeding official coupons...");
  for (const coupon of COUPONS) {
    await prisma.coupon.upsert({
      where: { code: coupon.code },
      update: { value: coupon.value, minOrder: coupon.minOrder },
      create: {
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
        minOrder: coupon.minOrder,
        isActive: true,
      },
    });
    console.log(`  ✓ ${coupon.code}`);
  }

  // 5. Ensure Admin User
  console.log("\n👤 Verifying admin account...");
  const bcrypt = await import("bcryptjs");
  const adminEmail = "admin@bibaz.com";
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash("Admin@2026", 12);
    await prisma.user.create({
      data: {
        name: "BIBAZ Admin",
        email: adminEmail,
        passwordHash: hashedPassword,
        role: "SUPER_ADMIN",
      },
    });
    console.log(`  ✓ Admin account ready (admin@bibaz.com)`);
  } else {
    console.log(`  → Admin account verified`);
  }

  console.log(`\n✅ Production Seed Completed Successfully!`);
  console.log(`   Categories: ${CATEGORIES.length}`);
  console.log(`   Products: ${productCount}`);
  console.log(`   Variants: ${variantCount}`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
