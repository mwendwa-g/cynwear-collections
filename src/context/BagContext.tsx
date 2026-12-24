"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import Image from "next/image";
import { X, Plus, Minus, Trash2 } from "lucide-react";
import { Product } from "@/data/products";

export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? ""; // Replace with your Kenyan WhatsApp number

export interface BagItem {
  key: string;
  product: Product;
  variantName?: string;
  quantity: number;
}

interface BagContextValue {
  items: BagItem[];
  totalCount: number;
  subtotalKes: number;
  isOpen: boolean;
  openBag: () => void;
  closeBag: () => void;
  addItem: (product: Product, quantity?: number, variantName?: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
}

const BagContext = createContext<BagContextValue | undefined>(undefined);

export function BagProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BagItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("cynwear_bag");
      if (saved) setItems(JSON.parse(saved));
    } catch {
      // Ignore storage read errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("cynwear_bag", JSON.stringify(items));
    } catch {
      // Ignore storage write errors
    }
  }, [items]);

  const addItem = (
    product: Product,
    quantity = 1,
    variantName = product.variants[0]?.name
  ) => {
    const key = `${product.id}-${variantName || "default"}`;
    setItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { key, product, variantName, quantity }];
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

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalKes = items.reduce(
    (sum, item) => sum + item.product.priceKes * item.quantity,
    0
  );

  const handleBagWhatsAppCheckout = () => {
    const lines = items.map(
      (item, i) =>
        `${i + 1}. ${item.product.name}${
          item.variantName ? ` (${item.variantName})` : ""
        } x${item.quantity} — KES ${(
          item.product.priceKes * item.quantity
        ).toLocaleString()}`
    );
    const message = `Hello CYNWEAR! I would like to place an order:\n\n${lines.join(
      "\n"
    )}\n\nTotal: KES ${subtotalKes.toLocaleString()}`;

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank"
    );
  };

  return (
    <BagContext.Provider
      value={{
        items,
        totalCount,
        subtotalKes,
        isOpen,
        openBag: () => setIsOpen(true),
        closeBag: () => setIsOpen(false),
        addItem,
        updateQuantity,
        removeItem,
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
                    <div className="relative w-20 h-20 bg-[#EFECE6] shrink-0">
                      <Image
                        src={item.product.image}
                        alt={item.product.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-medium text-foreground truncate">
                          {item.product.name}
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

                      {item.variantName && (
                        <p className="text-xs text-foreground/60 mt-0.5">
                          Color: {item.variantName}
                        </p>
                      )}

                      <p className="text-xs font-semibold text-foreground mt-1">
                        KES{" "}
                        {(
                          item.product.priceKes * item.quantity
                        ).toLocaleString()}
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
                  onClick={handleBagWhatsAppCheckout}
                  className="w-full bg-foreground text-background text-xs font-medium tracking-[0.16em] uppercase py-4 hover:bg-espresso transition-colors cursor-pointer"
                >
                  COMPLETE ORDER VIA WHATSAPP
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
