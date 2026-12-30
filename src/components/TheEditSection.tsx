"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { ProductWithVariants } from "@/db/schema";
import ProductCard from "./ProductCard";

type SortOption = "featured" | "price-asc" | "price-desc";

interface TheEditSectionProps {
  products: ProductWithVariants[];
  itemsPerPage?: number;
}

export default function TheEditSection({
  products,
  itemsPerPage = 8,
}: TheEditSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);

  // Dynamically derive categories from live Neon DB products
  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(products.map((p) => p.category.toUpperCase()))
    );
    return ["ALL", ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const min = minPrice.trim() ? Number(minPrice) : null;
    const max = maxPrice.trim() ? Number(maxPrice) : null;

    const filtered = products.filter((p) => {
      if (
        selectedCategory !== "ALL" &&
        p.category.toUpperCase() !== selectedCategory
      ) {
        return false;
      }
      if (min !== null && !Number.isNaN(min) && p.basePriceKes < min) {
        return false;
      }
      if (max !== null && !Number.isNaN(max) && p.basePriceKes > max) {
        return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...filtered].sort((a, b) => a.basePriceKes - b.basePriceKes);
    }
    if (sortBy === "price-desc") {
      return [...filtered].sort((a, b) => b.basePriceKes - a.basePriceKes);
    }
    return filtered;
  }, [products, selectedCategory, sortBy, minPrice, maxPrice]);

  const totalProducts = filteredProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalProducts / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);

  const startIndex = (safePage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  const hasPriceFilter = minPrice.trim() !== "" || maxPrice.trim() !== "";

  return (
    <section id="the-edit" className="w-full py-12 sm:py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Top Controls Row */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 mb-6">
          {/* Left: Title + Filter Pills */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-foreground">
                The Edit
              </h2>

              {/* Mobile Sort Dropdown */}
              <div className="relative sm:hidden">
                <select
                  aria-label="Sort products"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="appearance-none bg-transparent pr-5 text-[10px] font-medium tracking-[0.14em] uppercase text-foreground/80 focus:outline-none"
                >
                  <option value="featured">SORT: FEATURED</option>
                  <option value="price-asc">PRICE: LOW TO HIGH</option>
                  <option value="price-desc">PRICE: HIGH TO LOW</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-foreground/70 pointer-events-none absolute right-0 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1 sm:pb-0">
              {categories.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleCategoryChange(category)}
                    className={`shrink-0 px-4 py-1.5 rounded-full text-[11px] font-medium tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                      isActive
                        ? "bg-foreground text-background"
                        : "bg-transparent border border-foreground/15 text-foreground/80 hover:border-foreground"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Two-Input KES Price Filter + Desktop Sort */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            {/* Min / Max Price Inputs */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-foreground/55">
                KES
              </span>
              <input
                type="number"
                min="0"
                inputMode="numeric"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Min"
                aria-label="Minimum price in KES"
                className="w-20 sm:w-24 border border-foreground/20 bg-white px-2.5 py-1.5 text-xs text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-foreground"
              />
              <span className="text-foreground/40 text-xs">–</span>
              <input
                type="number"
                min="0"
                inputMode="numeric"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Max"
                aria-label="Maximum price in KES"
                className="w-20 sm:w-24 border border-foreground/20 bg-white px-2.5 py-1.5 text-xs text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-foreground"
              />
              {hasPriceFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setMinPrice("");
                    setMaxPrice("");
                    setCurrentPage(1);
                  }}
                  className="text-[10px] font-medium tracking-[0.12em] uppercase text-camel underline underline-offset-4 hover:text-espresso cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Desktop Sort Dropdown */}
            <div className="hidden sm:block relative">
              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="appearance-none bg-transparent pr-5 text-[11px] font-medium tracking-[0.15em] uppercase text-foreground/80 hover:text-foreground focus:outline-none cursor-pointer"
              >
                <option value="featured">SORT: FEATURED</option>
                <option value="price-asc">SORT: PRICE LOW - HIGH</option>
                <option value="price-desc">SORT: PRICE HIGH - LOW</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-foreground/70 pointer-events-none absolute right-0 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {paginatedProducts.length === 0 ? (
          <div className="py-16 text-center border border-foreground/10 bg-white/60">
            <p className="font-serif text-xl text-foreground mb-1">
              No pieces match your filter
            </p>
            <p className="text-xs text-foreground/60">
              Try adjusting your category or KES price range.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
            {paginatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {totalProducts > 0 && (
          <div className="mt-14 sm:mt-16">
            {/* Desktop Pagination */}
            <div className="hidden sm:flex flex-col items-center gap-3">
              <p className="text-xs text-foreground/60">
                Showing {startIndex + 1}–
                {Math.min(startIndex + itemsPerPage, totalProducts)} of{" "}
                {totalProducts} products
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3.5 h-9 border border-foreground/20 text-xs text-foreground/80 hover:border-foreground disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                  (page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`w-9 h-9 text-xs font-medium transition-colors cursor-pointer ${
                        safePage === page
                          ? "bg-foreground text-background"
                          : "border border-foreground/20 text-foreground/80 hover:border-foreground"
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}

                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  className="px-3.5 h-9 border border-foreground/20 text-xs text-foreground/80 hover:border-foreground disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>

            {/* Mobile Pagination */}
            <div className="flex sm:hidden items-center justify-center gap-6">
              <button
                type="button"
                aria-label="Previous page"
                disabled={safePage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="w-11 h-11 rounded-full border border-foreground/20 flex items-center justify-center text-foreground/70 disabled:opacity-35 transition-colors"
              >
                <ChevronLeft className="w-5 h-5 stroke-[1.5]" />
              </button>

              <span className="text-sm font-medium text-foreground">
                Page {safePage} of {totalPages}
              </span>

              <button
                type="button"
                aria-label="Next page"
                disabled={safePage === totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="w-11 h-11 rounded-full bg-camel text-foreground flex items-center justify-center disabled:opacity-40 transition-colors"
              >
                <ChevronRight className="w-5 h-5 stroke-[1.75]" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
