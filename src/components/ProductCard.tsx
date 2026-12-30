"use client";

import Image from "next/image";
import Link from "next/link";
import { ProductWithVariants } from "@/db/schema";
import { useBag } from "@/context/BagContext";

interface ProductCardProps {
  product: ProductWithVariants;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useBag();
  const badge = product.tags[0];
  const coverImage = product.images[0] || "/images/hero.webp";
  const hasMultipleOptions = product.variants.length > 1;

  return (
    <article className="group flex flex-col">
      {/* Image Mat Container */}
      <Link
        href={`/products/${product.slug}`}
        className="relative block bg-[#EFECE6] p-3.5 sm:p-5 aspect-square overflow-hidden mb-3.5"
      >
        {badge && (
          <span className="absolute top-0 left-0 z-10 bg-camel text-background text-[9px] sm:text-[10px] font-semibold tracking-[0.14em] uppercase px-2.5 py-1">
            {badge}
          </span>
        )}

        <div className="relative w-full h-full overflow-hidden">
          <Image
            src={coverImage}
            alt={product.name}
            fill
            sizes="(max-width: 1024px) 50vw, 25vw"
            className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />
        </div>
      </Link>

      {/* Category Eyebrow */}
      <span className="text-[10px] font-medium tracking-[0.14em] text-foreground/50 uppercase mb-1">
        {product.category}
      </span>

      {/* Product Title */}
      <Link
        href={`/products/${product.slug}`}
        className="text-xs sm:text-sm font-medium text-foreground hover:text-espresso transition-colors truncate mb-1"
      >
        {product.name}
      </Link>

      {/* Price in KES */}
      <p className="text-xs sm:text-sm font-semibold text-foreground mb-3.5">
        KES {product.basePriceKes.toLocaleString()}
      </p>

      {/* CTA Button */}
      {hasMultipleOptions ? (
        <Link
          href={`/products/${product.slug}`}
          className="mt-auto w-full border border-foreground/75 bg-transparent text-foreground text-center text-[10px] sm:text-[11px] font-medium tracking-[0.16em] uppercase py-2.5 sm:py-3 hover:bg-foreground hover:text-background transition-colors"
        >
          SELECT OPTIONS
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => addItem(product, 1)}
          className="mt-auto w-full border border-foreground/75 bg-transparent text-foreground text-[10px] sm:text-[11px] font-medium tracking-[0.16em] uppercase py-2.5 sm:py-3 hover:bg-foreground hover:text-background transition-colors cursor-pointer"
        >
          QUICK ADD
        </button>
      )}
    </article>
  );
}
