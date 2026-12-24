"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ArrowRight } from "lucide-react";
import { Product } from "@/data/products";
import { useBag, WHATSAPP_NUMBER } from "@/context/BagContext";
import ProductCard from "./ProductCard";

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
}

export default function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const { addItem } = useBag();

  const images =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : [product.image];

  const [activeImage, setActiveImage] = useState(images[0]);
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants[0] ?? null
  );
  const [quantity, setQuantity] = useState(1);

  const handleVariantSelect = (variant: (typeof product.variants)[number]) => {
    setSelectedVariant(variant);
    if (variant.image) {
      setActiveImage(variant.image);
    }
  };

  const handleOrderWhatsApp = () => {
    const totalKes = product.priceKes * quantity;
    const message = [
      `Hello CYNWEAR! I would like to order:`,
      `• Product: ${product.name}`,
      selectedVariant ? `• Color: ${selectedVariant.name}` : null,
      `• Quantity: ${quantity}`,
      `• Total: KES ${totalKes.toLocaleString()}`,
    ]
      .filter(Boolean)
      .join("\n");

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank"
    );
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
            {product.group.toUpperCase()}
          </Link>
          <span>/</span>
          <span className="text-foreground">{product.name.toUpperCase()}</span>
        </nav>

        {/* Main 2-Column Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* Left: Main Image + Thumbnails */}
          <div className="lg:col-span-6 space-y-3.5">
            <div className="relative w-full aspect-square bg-[#B8B6B3] overflow-hidden">
              <Image
                src={activeImage}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-3">
                {images.map((img, index) => {
                  const isSelected = activeImage === img;
                  return (
                    <button
                      key={`${img}-${index}`}
                      type="button"
                      onClick={() => setActiveImage(img)}
                      className={`relative w-20 h-20 sm:w-24 sm:h-24 bg-[#EFECE6] overflow-hidden border transition-all cursor-pointer ${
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

          {/* Right: Product Details, Swatches, Quantity & CTAs */}
          <div className="lg:col-span-6 lg:pl-4">
            <span className="block text-[10px] sm:text-[11px] font-medium tracking-[0.18em] text-foreground/50 uppercase mb-2">
              {product.group.toUpperCase()}
            </span>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal leading-[1.15] text-foreground mb-3">
              {product.name}
            </h1>

            <p className="text-base sm:text-lg font-semibold text-foreground mb-6">
              KES {product.priceKes.toLocaleString()}
            </p>

            <div className="py-6 border-y border-foreground/10 mb-6">
              <p className="text-xs sm:text-sm leading-relaxed text-foreground/75">
                {product.description}
              </p>
            </div>

            {/* Conditional Color Swatches */}
            {product.variants.length > 0 && selectedVariant && (
              <div className="mb-6">
                <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-foreground mb-3">
                  COLOR:{" "}
                  <span className="font-normal text-foreground/70">
                    {selectedVariant.name}
                  </span>
                </p>

                <div className="flex items-center gap-3">
                  {product.variants.map((variant) => {
                    const isActive = selectedVariant.name === variant.name;
                    return (
                      <button
                        key={variant.name}
                        type="button"
                        aria-label={`Select color ${variant.name}`}
                        onClick={() => handleVariantSelect(variant)}
                        className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                          isActive
                            ? "ring-1 ring-foreground ring-offset-2 ring-offset-background"
                            : "opacity-85 hover:opacity-100"
                        }`}
                        style={{ backgroundColor: variant.hex }}
                      />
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
                onClick={() =>
                  addItem(product, quantity, selectedVariant?.name)
                }
                className="w-full bg-foreground text-background text-[11px] font-medium tracking-[0.18em] uppercase py-4 hover:bg-espresso transition-colors cursor-pointer"
              >
                ADD TO BAG
              </button>

              <button
                type="button"
                onClick={handleOrderWhatsApp}
                className="w-full border border-foreground bg-transparent text-foreground text-[11px] font-medium tracking-[0.18em] uppercase py-4 flex items-center justify-center gap-2.5 hover:bg-foreground hover:text-background transition-colors cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="w-4 h-4 fill-none stroke-current stroke-[1.75]"
                >
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
                <span>ORDER VIA WHATSAPP</span>
              </button>
            </div>
          </div>
        </div>

        {/* You May Also Like Section */}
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
      </div>
    </main>
  );
}
