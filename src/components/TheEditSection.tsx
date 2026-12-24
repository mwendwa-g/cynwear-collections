"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Product } from "@/data/products";
import ProductCard from "./ProductCard";

const CATEGORIES = ["ALL", "HEELS", "SNEAKERS", "TOTES", "CROSSBODY"] as const;
type CategoryFilter = (typeof CATEGORIES)[number];
type SortOption = "featured" | "price-asc" | "price-desc";

interface TheEditSectionProps {
  products: Product[];
  itemsPerPage?: number;
}

export default function TheEditSection({
  products,
  itemsPerPage = 8,
}: TheEditSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("ALL");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredProducts = useMemo(() => {
    const byCategory =
      selectedCategory === "ALL"
        ? products
        : products.filter((p) => p.category === selectedCategory);

    if (sortBy === "price-asc") {
      return [...byCategory].sort((a, b) => a.priceKes - b.priceKes);
    }
    if (sortBy === "price-desc") {
      return [...byCategory].sort((a, b) => b.priceKes - a.priceKes);
    }
    return byCategory;
  }, [products, selectedCategory, sortBy]);

  const totalProducts = filteredProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalProducts / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);

  const startIndex = (safePage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const handleCategoryChange = (category: CategoryFilter) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  return (
    <section id="the-edit" className="w-full py-12 sm:py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Top Controls Row */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 mb-8 sm:mb-10">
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

            {/* Category Filter Pills (Horizontally scrollable on mobile) */}
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
              {CATEGORIES.map((category) => {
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

          {/* Right: Desktop Sort Dropdown */}
          <div className="hidden sm:block relative self-end lg:self-auto">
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

        {/* Product Grid: 2 Columns Mobile, 4 Columns Desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
          {paginatedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Pagination Controls */}
        <div className="mt-14 sm:mt-16">
          {/* Desktop Pagination */}
          <div className="hidden sm:flex flex-col items-center gap-3">
            <p className="text-xs text-foreground/60">
              Showing {totalProducts === 0 ? 0 : startIndex + 1}–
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
      </div>
    </section>
  );
}
