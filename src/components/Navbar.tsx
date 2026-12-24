"use client";

import { useState } from "react";
import Link from "next/link";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useBag } from "@/context/BagContext";

const navLinks = [
  { label: "NEW ARRIVALS", href: "/#the-edit" },
  { label: "SHOES", href: "/#the-edit" },
  { label: "BAGS", href: "/#the-edit" },
  { label: "ABOUT", href: "/#footer" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalCount, openBag } = useBag();

  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur-sm border-b border-foreground/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 md:h-20 flex items-center justify-between">
        {/* Left: Mobile Hamburger + Brand Wordmark */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            className="md:hidden p-1 text-foreground hover:text-camel transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link
            href="/"
            className="font-serif text-lg md:text-xl font-semibold tracking-[0.22em] text-foreground uppercase"
          >
            CYNWEAR
          </Link>
        </div>

        {/* Center: Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-8 lg:gap-10">
          {navLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-xs font-medium tracking-[0.15em] text-foreground/85 hover:text-camel transition-colors uppercase"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right: Shopping Bag Icon with Camel Badge */}
        <button
          type="button"
          onClick={openBag}
          aria-label="Shopping bag"
          className="relative p-1.5 text-foreground hover:text-camel transition-colors cursor-pointer"
        >
          <ShoppingBag className="w-5 h-5 stroke-[1.75]" />
          <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-camel text-background text-[10px] font-semibold flex items-center justify-center">
            {totalCount}
          </span>
        </button>
      </div>

      {/* Mobile Collapsible Navigation */}
      {mobileOpen && (
        <nav className="md:hidden border-t border-foreground/10 bg-background px-5 py-5 flex flex-col gap-4">
          {navLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="text-xs font-medium tracking-[0.16em] text-foreground hover:text-camel transition-colors uppercase py-1"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
