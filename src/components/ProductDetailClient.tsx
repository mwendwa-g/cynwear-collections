"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ArrowRight } from "lucide-react";
import { ProductWithVariants, ProductVariantRecord } from "@/db/schema";
import { useBag } from "@/context/BagContext";
import ProductCard from "./ProductCard";

interface ProductDetailClientProps {
  product: ProductWithVariants;
  relatedProducts: ProductWithVariants[];
}

export default function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const { addItem, checkoutViaWhatsApp, isCheckingOut } = useBag();

  const images =
    product.images && product.images.length > 0
      ? product.images
      : ["/images/hero.webp"];

  const initialVariant =
    product.variants.find((v) => v.inStock) ?? product.variants[0] ?? null;

  const [selectedVariant, setSelectedVariant] =
    useState<ProductVariantRecord | null>(initialVariant);
  const [activeImage, setActiveImage] = useState<string>(
    initialVariant?.imageUrl || images[0]
  );
  const [quantity, setQuantity] = useState(1);

  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomPos({ x, y });
  };

  const activePriceKes =
    selectedVariant?.priceOverrideKes ?? product.basePriceKes;
  const isOutOfStock = selectedVariant ? !selectedVariant.inStock : false;

  const hasColorVariants = product.variants.some((v) => Boolean(v.colorHex));
  const hasSizeVariants = product.variants.some((v) => Boolean(v.size));

  const handleVariantSelect = (variant: ProductVariantRecord) => {
    setSelectedVariant(variant);
    if (variant.imageUrl) {
      setActiveImage(variant.imageUrl);
    }
  };

  const handleThumbnailClick = (imgUrl: string) => {
    setActiveImage(imgUrl);
    const matchingVariant = product.variants.find((v) => v.imageUrl === imgUrl);
    if (matchingVariant) {
      setSelectedVariant(matchingVariant);
    }
  };

  return (
    <main className="flex-1">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-6 pb-16 sm:pt-8 sm:pb-24">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="text-[10px] sm:text-[11px] font-medium tracking-[0.16em] uppercase text-foreground/50 mb-6 sm:mb-8 flex items-center gap-2 flex-wrap"
        >
          <Link href="/" className="hover:text-foreground transition-colors">
            HOME
          </Link>
          <span>/</span>
          <Link
            href="/#the-edit"
            className="hover:text-foreground transition-colors"
          >
            {product.category.toUpperCase()}
          </Link>
          <span>/</span>
          <span className="text-foreground">{product.name.toUpperCase()}</span>
        </nav>

        {/* Main 2-Column Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* Left: Main Image + Thumbnails */}
          <div className="lg:col-span-6 space-y-3.5">
                        <div
              onMouseEnter={() => setIsZoomed(true)}
              onMouseLeave={() => setIsZoomed(false)}
              onMouseMove={handleMouseMove}
              className="relative w-full aspect-square bg-[#EFECE6] overflow-hidden cursor-crosshair select-none"
            >
              <Image
                src={activeImage}
                alt={product.name}
                fill
                preload
                sizes="(max-width: 1024px) 100vw, 50vw"
                style={{
                  transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                }}
                className={`object-cover object-center transition-transform duration-200 ease-out ${
                  isZoomed ? "scale-[2.2]" : "scale-100"
                }`}
              />

              {/* Subtle Square Lens Indicator Following Cursor */}
              {isZoomed && (
                <div
                  aria-hidden="true"
                  style={{
                    left: `${zoomPos.x}%`,
                    top: `${zoomPos.y}%`,
                  }}
                  className="hidden lg:block pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-28 h-28 border border-foreground/45 bg-white/10 shadow-sm"
                />
              )}
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {images.map((img, index) => {
                  const isSelected = activeImage === img;
                  return (
                    <button
                      key={`${img}-${index}`}
                      type="button"
                      onClick={() => handleThumbnailClick(img)}
                      className={`relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 bg-[#EFECE6] overflow-hidden border transition-all cursor-pointer ${
                        isSelected
                          ? "border-foreground ring-1 ring-foreground"
                          : "border-transparent opacity-75 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={img}
                        alt={`${product.name} view ${index + 1}`}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Product Details, Variants, Quantity & CTAs */}
          <div className="lg:col-span-6 lg:pl-4">
            <span className="block text-[10px] sm:text-[11px] font-medium tracking-[0.18em] text-foreground/50 uppercase mb-2">
              {product.category.toUpperCase()}
            </span>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal leading-[1.15] text-foreground mb-3">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 mb-6">
              <p className="text-base sm:text-lg font-semibold text-foreground">
                KES {activePriceKes.toLocaleString()}
              </p>
              {isOutOfStock && (
                <span className="bg-foreground/10 text-foreground/70 text-[10px] font-semibold tracking-[0.14em] uppercase px-2.5 py-1">
                  OUT OF STOCK
                </span>
              )}
            </div>

            {/* Editorial Description + Feature Bullets */}
            {(product.description || product.features.length > 0) && (
              <div className="py-6 border-y border-foreground/10 mb-6 space-y-4">
                {product.description && (
                  <p className="text-xs sm:text-sm leading-relaxed text-foreground/75">
                    {product.description}
                  </p>
                )}

                {product.features.length > 0 && (
                  <ul className="space-y-1.5 text-xs sm:text-sm text-foreground/80">
                    {product.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-camel font-bold">•</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Color Swatch Selector (when color variants exist) */}
            {hasColorVariants && selectedVariant && (
              <div className="mb-6">
                <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-foreground mb-3">
                  COLOR:{" "}
                  <span className="font-normal text-foreground/70">
                    {selectedVariant.colorName}
                  </span>
                </p>

                <div className="flex items-center gap-3 flex-wrap">
                  {product.variants
                    .filter((v) => Boolean(v.colorHex))
                    .map((variant) => {
                      const isActive = selectedVariant.id === variant.id;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          aria-label={`Select color ${variant.colorName}`}
                          onClick={() => handleVariantSelect(variant)}
                          className={`relative w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                            isActive
                              ? "ring-1 ring-foreground ring-offset-2 ring-offset-background"
                              : "opacity-85 hover:opacity-100"
                          } ${!variant.inStock ? "opacity-35" : ""}`}
                          style={{
                            backgroundColor: variant.colorHex || "#4A3525",
                          }}
                        />
                      );
                    })}
                </div>
              </div>
            )}

            {/* Size / Option Pills (when size variants exist) */}
            {hasSizeVariants && selectedVariant && (
              <div className="mb-6">
                <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-foreground mb-3">
                  SIZE / OPTION:{" "}
                  <span className="font-normal text-foreground/70">
                    {selectedVariant.size}
                  </span>
                </p>

                <div className="flex items-center gap-2.5 flex-wrap">
                  {product.variants
                    .filter((v) => Boolean(v.size))
                    .map((variant) => {
                      const isActive = selectedVariant.id === variant.id;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => handleVariantSelect(variant)}
                          className={`px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                            isActive
                              ? "bg-foreground text-background border-foreground"
                              : "bg-transparent text-foreground border-foreground/20 hover:border-foreground"
                          } ${!variant.inStock ? "opacity-40 line-through" : ""}`}
                        >
                          {variant.size}
                        </button>
                      );
                    })}
                </div>
              </div>
            )}

            {/* Quantity Stepper */}
            <div className="mb-8">
              <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-foreground mb-3">
                QUANTITY
              </p>

              <div className="inline-flex items-center border border-foreground/20 h-11">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-11 h-full flex items-center justify-center text-foreground/70 hover:text-foreground transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-11 text-center text-xs sm:text-sm font-medium text-foreground">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-11 h-full flex items-center justify-center text-foreground/70 hover:text-foreground transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => addItem(product, quantity, selectedVariant)}
                className="w-full bg-foreground text-background text-[11px] font-medium tracking-[0.18em] uppercase py-4 hover:bg-espresso transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                {isOutOfStock ? "OUT OF STOCK" : "ADD TO BAG"}
              </button>

              <button
                type="button"
                disabled={isOutOfStock || isCheckingOut}
                onClick={() =>
                  void checkoutViaWhatsApp([
                    {
                      productId: product.id,
                      variantId: selectedVariant?.id ?? null,
                      quantity,
                    },
                  ])
                }
                className="w-full border border-foreground bg-transparent text-foreground text-[11px] font-medium tracking-[0.18em] uppercase py-4 flex items-center justify-center gap-2.5 hover:bg-foreground hover:text-background transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="w-4 h-4 fill-none stroke-current stroke-[1.75]"
                >
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
                <span>
                  {isCheckingOut ? "PREPARING ORDER..." : "ORDER VIA WHATSAPP"}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* You May Also Like Section */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 sm:mt-28 pt-12 border-t border-foreground/10">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-serif text-2xl sm:text-3xl font-normal text-foreground">
                You May Also Like
              </h2>

              <Link
                href="/#the-edit"
                className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.16em] uppercase text-foreground hover:text-camel transition-colors"
              >
                <span>VIEW ALL</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
