"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { X, Plus, Minus, Trash2 } from "lucide-react";
import { ProductWithVariants, ProductVariantRecord } from "@/db/schema";

export interface BagItem {
  key: string;
  productId: number;
  variantId: number | null;
  name: string;
  image: string;
  variantLabel?: string;
  unitPriceKes: number;
  quantity: number;
}

interface BagContextValue {
  items: BagItem[];
  totalCount: number;
  subtotalKes: number;
  isOpen: boolean;
  isCheckingOut: boolean;
  openBag: () => void;
  closeBag: () => void;
  addItem: (
    product: ProductWithVariants,
    quantity?: number,
    variant?: ProductVariantRecord | null
  ) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  checkoutViaWhatsApp: (
    overrideItems?: {
      productId: number;
      variantId: number | null;
      quantity: number;
    }[]
  ) => Promise<void>;
}

const BagContext = createContext<BagContextValue | undefined>(undefined);

function formatVariantLabel(variant?: ProductVariantRecord | null): string | undefined {
  if (!variant) return undefined;
  const parts: string[] = [];
  if (variant.colorName) parts.push(variant.colorName);
  if (variant.size) parts.push(`Size ${variant.size}`);
  return parts.length > 0 ? parts.join(" • ") : undefined;
}

export function BagProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BagItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("cynwear_bag_v2");
      if (saved) setItems(JSON.parse(saved));
    } catch {
      // Ignore storage read errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("cynwear_bag_v2", JSON.stringify(items));
    } catch {
      // Ignore storage write errors
    }
  }, [items]);

  const addItem = (
    product: ProductWithVariants,
    quantity = 1,
    variant?: ProductVariantRecord | null
  ) => {
    const resolvedVariant =
      variant !== undefined
        ? variant
        : product.variants.find((v) => v.inStock) ?? product.variants[0] ?? null;

    if (resolvedVariant && !resolvedVariant.inStock) return;

    const variantId = resolvedVariant?.id ?? null;
    const key = `${product.id}-${variantId ?? "base"}`;
    const unitPriceKes =
      resolvedVariant?.priceOverrideKes ?? product.basePriceKes;
    const image =
      resolvedVariant?.imageUrl || product.images[0] || "/images/hero.webp";
    const variantLabel = formatVariantLabel(resolvedVariant);

    setItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          variantId,
          name: product.name,
          image,
          variantLabel,
          unitPriceKes,
          quantity,
        },
      ];
    });
    setIsOpen(true);
  };

  const updateQuantity = (key: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(key);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity } : item))
    );
  };

  const removeItem = (key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  const checkoutViaWhatsApp = async (
    overrideItems?: {
      productId: number;
      variantId: number | null;
      quantity: number;
    }[]
  ) => {
    const payloadItems =
      overrideItems ??
      items.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
      }));

    if (payloadItems.length === 0) return;

    setIsCheckingOut(true);
    setCheckoutError(null);

    try {
      const res = await fetch("/api/checkout/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: payloadItems }),
      });

      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Could not verify order details.");
      }

      if (typeof window.open === "function") {
        const popup = window.open(data.url, "_blank", "noopener,noreferrer");
        if (!popup) {
          window.location.assign(data.url);
        }
      } else {
        window.location.assign(data.url);
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to prepare WhatsApp order";
      setCheckoutError(msg);
      alert(msg);
    } finally {
      setIsCheckingOut(false);
    }
  };

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalKes = items.reduce(
    (sum, item) => sum + item.unitPriceKes * item.quantity,
    0
  );

  return (
    <BagContext.Provider
      value={{
        items,
        totalCount,
        subtotalKes,
        isOpen,
        isCheckingOut,
        openBag: () => setIsOpen(true),
        closeBag: () => setIsOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        checkoutViaWhatsApp,
      }}
    >
      {children}

      {/* Slide-Over Shopping Bag Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-foreground/40 backdrop-blur-[1px]"
          />

          <aside className="relative z-10 w-full max-w-md bg-background h-full flex flex-col shadow-2xl">
            <div className="px-6 py-5 border-b border-foreground/10 flex items-center justify-between">
              <h2 className="font-serif text-xl text-foreground">
                Your Bag ({totalCount})
              </h2>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close bag"
                className="p-1 text-foreground/70 hover:text-foreground cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {items.length === 0 ? (
                <p className="text-sm text-foreground/60 py-12 text-center">
                  Your shopping bag is currently empty.
                </p>
              ) : (
                items.map((item) => (
                  <div
                    key={item.key}
                    className="flex gap-4 pb-5 border-b border-foreground/10"
                  >
                    <div className="w-20 h-20 bg-[#EFECE6] shrink-0 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-medium text-foreground truncate">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          aria-label="Remove item"
                          className="text-foreground/40 hover:text-foreground cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {item.variantLabel && (
                        <p className="text-xs text-foreground/60 mt-0.5">
                          {item.variantLabel}
                        </p>
                      )}

                      <p className="text-xs font-semibold text-foreground mt-1">
                        KES{" "}
                        {(item.unitPriceKes * item.quantity).toLocaleString()}
                      </p>

                      <div className="inline-flex items-center border border-foreground/20 mt-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.key, item.quantity - 1)
                          }
                          className="px-2.5 py-1 text-foreground/70 hover:text-foreground cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-3 text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.key, item.quantity + 1)
                          }
                          className="px-2.5 py-1 text-foreground/70 hover:text-foreground cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-foreground/10 space-y-4 bg-background">
                {checkoutError && (
                  <p className="text-xs text-red-600">{checkoutError}</p>
                )}

                <div className="flex items-center justify-between text-sm">
                  <span className="uppercase tracking-[0.14em] text-foreground/70 text-xs">
                    Subtotal
                  </span>
                  <span className="font-semibold text-foreground">
                    KES {subtotalKes.toLocaleString()}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={isCheckingOut}
                  onClick={() => void checkoutViaWhatsApp()}
                  className="w-full bg-foreground text-background text-xs font-medium tracking-[0.16em] uppercase py-4 hover:bg-espresso transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isCheckingOut
                    ? "VERIFYING ORDER..."
                    : "COMPLETE ORDER VIA WHATSAPP"}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </BagContext.Provider>
  );
}

export function useBag() {
  const ctx = useContext(BagContext);
  if (!ctx) throw new Error("useBag must be used inside BagProvider");
  return ctx;
}
