/**
 * BIBAZ — Related Products Section
 * "You may also like" — same category products
 * SOP §২ — Frontend Plan F3.12
 *
 * TODO: Replace with server action query (Phase 3)
 */

import { SectionHeading } from "@/components/ui/section-heading";
import { ProductCard, type ProductCardProps } from "./product-card";
import { prisma } from "@/lib/db";

interface RelatedProductsProps {
  categorySlug: string;
  currentProductId?: string;
}

export async function RelatedProducts({ categorySlug, currentProductId }: RelatedProductsProps) {
  const dbProducts = await prisma.product.findMany({
    where: {
      category: { slug: categorySlug },
      status: "ACTIVE",
      ...(currentProductId ? { id: { not: currentProductId } } : {}),
    },
    include: {
      variants: {
        select: { price: true, images: true },
      },
      category: { select: { name: true } },
    },
    take: 4,
    orderBy: { createdAt: "desc" },
  });

  if (dbProducts.length === 0) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const relatedProducts: ProductCardProps[] = dbProducts.map((p: any) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const prices = p.variants.map((v: any) => Number(v.price));
    const minPrice = prices.length > 0 ? Math.min(...prices) : Number(p.basePrice);
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const firstVariant: any = p.variants[0];
    const variantImages = firstVariant?.images;
    const image =
      Array.isArray(variantImages) && variantImages.length > 0
        ? (variantImages[0] as string)
        : "/images/products/placeholder.svg";

    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: minPrice,
      image,
      category: p.category?.name || "Uncategorized",
      isNew: false,
    };
  });

  return (
    <section className="mt-16 md:mt-20">
      <SectionHeading
        title="You May Also Like"
        subtitle="More from this collection"
        viewAllHref={`/collections/${categorySlug}`}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {relatedProducts.map((product) => (
          <ProductCard key={product.id} {...product} />
        ))}
      </div>
    </section>
  );
}
