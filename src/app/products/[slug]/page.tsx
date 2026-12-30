import { Suspense } from "react";
import { notFound } from "next/navigation";
import { and, desc, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import ProductDetailClient from "@/components/ProductDetailClient";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

async function ProductContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await db.query.products.findFirst({
    where: and(eq(products.slug, slug), eq(products.visibility, "ACTIVE")),
    with: { variants: true },
  });

  if (!product) {
    notFound();
  }

  const relatedProducts = await db.query.products.findMany({
    where: and(
      eq(products.visibility, "ACTIVE"),
      ne(products.id, product.id)
    ),
    with: { variants: true },
    orderBy: [desc(products.createdAt)],
    limit: 4,
  });

  return (
    <ProductDetailClient
      product={product}
      relatedProducts={relatedProducts}
    />
  );
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 text-xs tracking-[0.16em] uppercase text-foreground/50">
          Loading product...
        </div>
      }
    >
      <ProductContent params={params} />
    </Suspense>
  );
}
