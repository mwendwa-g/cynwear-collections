"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";

const shopLinks = [
  { label: "New Arrivals", href: "#the-edit" },
  { label: "Shoes", href: "#the-edit" },
  { label: "Bags", href: "#the-edit" },
  { label: "Sale", href: "#the-edit", highlight: true },
];

const helpLinks = [
  { label: "Shipping", href: "#footer" },
  { label: "Returns", href: "#footer" },
  { label: "Size Guide", href: "#footer" },
  { label: "Contact", href: "#footer" },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer id="footer" className="w-full bg-foreground text-background mt-auto">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 pb-10 sm:pt-20 sm:pb-12">
        {/* Top Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 sm:pb-16 border-b border-background/10">
          {/* Brand Column */}
          <div className="lg:col-span-6 space-y-4">
            <Link
              href="/"
              className="inline-block font-serif text-xl sm:text-2xl font-medium tracking-[0.22em] text-background uppercase"
            >
              CYNWEAR
            </Link>
            <p className="text-xs sm:text-sm leading-relaxed text-background/60 max-w-xs">
              Curating luxury essentials with a focus on timeless design and
              superior Italian craftsmanship.
            </p>
          </div>

          {/* SHOP & HELP Columns (Side-by-side on mobile, 2 columns on desktop) */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-8">
            <div>
              <h3 className="text-[11px] font-semibold tracking-[0.18em] text-camel uppercase mb-5">
                SHOP
              </h3>
              <ul className="space-y-3.5">
                {shopLinks.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className={`text-xs sm:text-sm transition-colors ${
                        item.highlight
                          ? "text-camel hover:text-camel/80"
                          : "text-background/75 hover:text-background"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold tracking-[0.18em] text-camel uppercase mb-5">
                HELP
              </h3>
              <ul className="space-y-3.5">
                {helpLinks.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-xs sm:text-sm text-background/75 hover:text-background transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* NEWSLETTER Column 
          <div className="lg:col-span-4">
            <h3 className="text-[11px] font-semibold tracking-[0.18em] text-camel uppercase mb-5">
              NEWSLETTER
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed text-background/60 mb-5 max-w-sm">
              Receive updates on new collections and exclusive events.
            </p>

            <form onSubmit={handleSubscribe} className="space-y-3 max-w-sm">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                aria-label="Email Address"
                className="w-full bg-transparent border border-background/20 px-4 py-3 text-xs sm:text-sm text-background placeholder:text-background/45 focus:outline-none focus:border-camel transition-colors"
              />
              <button
                type="submit"
                className="w-full bg-camel text-foreground text-[11px] font-semibold tracking-[0.18em] uppercase py-3.5 hover:bg-camel/90 transition-colors cursor-pointer"
              >
                {subscribed ? "SUBSCRIBED" : "SUBSCRIBE"}
              </button>
            </form>
          </div>*/}
        </div> 

        {/* Bottom Legal & Social Row */}
        <div className="pt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-[10px] tracking-[0.16em] text-background/45 uppercase">
          <div className="flex items-center gap-6">
            <span>© 2025 CYNWEAR</span>
            <Link href="#footer" className="hover:text-background transition-colors">
              PRIVACY
            </Link>
            <Link href="#footer" className="hover:text-background transition-colors">
              TERMS
            </Link>
          </div>

          <div className="flex items-center gap-6">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-background transition-colors"
            >
              INSTAGRAM
            </a>
            <a
              href="https://pinterest.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-background transition-colors"
            >
              PINTEREST
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-background transition-colors"
            >
              FACEBOOK
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
