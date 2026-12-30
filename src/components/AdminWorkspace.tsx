"use client";

import { useRef, useState, ChangeEvent, DragEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Camera,
  Trash2,
  Plus,
  Menu,
  X,
  Check,
  Pencil,
  Upload,
  LogOut,
  Loader2,
} from "lucide-react";
import { ProductWithVariants } from "@/db/schema";
import {
  saveProductAction,
  toggleProductVisibilityAction,
  deleteProductAction,
} from "@/app/admin/actions";
import { logoutAdminAction } from "@/app/admin/login/actions";

interface AdminVariantRow {
  id: string;
  colorName: string;
  colorHex: string;
  size: string;
  priceOverride: string;
  mediaId: string;
  inStock: boolean;
}

interface MediaItem {
  id: string;
  url: string;
  name?: string;
}

const DEFAULT_CATEGORIES = ["HEELS", "SNEAKERS", "TOTES", "CROSSBODY"];
const AVAILABLE_TAGS = ["NEW", "BESTSELLER", "SALE"] as const;

export default function AdminWorkspace({
  initialProducts,
}: {
  initialProducts: ProductWithVariants[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"editor" | "inventory">("editor");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(
    null
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Categories (merged defaults + any custom categories already in Neon DB)
  const initialCategories = Array.from(
    new Set([
      ...DEFAULT_CATEGORIES,
      ...initialProducts.map((p) => p.category.toUpperCase()),
    ])
  );
  const [categories, setCategories] = useState<string[]>(initialCategories);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryInput, setNewCategoryInput] = useState("");

  // Basic Info State
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [description, setDescription] = useState("");
  const [features, setFeatures] = useState<string[]>([]);
  const [featureInput, setFeatureInput] = useState("");

  // Visibility & Tags
  const [visibility, setVisibility] = useState<"ACTIVE" | "DRAFT">("ACTIVE");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Media State
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [coverId, setCoverId] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  // Variants State
  const [variantsEnabled, setVariantsEnabled] = useState(false);
  const [variantRows, setVariantRows] = useState<AdminVariantRow[]>([]);

  const showNotice = (text: string, isError = false) => {
    setToast({ text, isError });
    setTimeout(() => setToast(null), 3500);
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setCategory("");
    setBasePrice("");
    setDescription("");
    setFeatures([]);
    setFeatureInput("");
    setVisibility("ACTIVE");
    setSelectedTags([]);
    setMedia([]);
    setCoverId("");
    setVariantsEnabled(false);
    setVariantRows([]);
    setActiveTab("editor");
  };

  const handleEditProduct = (item: ProductWithVariants) => {
    setEditingId(item.id);
    setTitle(item.name);
    if (!categories.includes(item.category.toUpperCase())) {
      setCategories((prev) => [...prev, item.category.toUpperCase()]);
    }
    setCategory(item.category.toUpperCase());
    setBasePrice(String(item.basePriceKes));
    setDescription(item.description ?? "");
    setFeatures(item.features ?? []);
    setFeatureInput("");
    setVisibility(item.visibility === "DRAFT" ? "DRAFT" : "ACTIVE");
    setSelectedTags(item.tags ?? []);

    const mappedMedia = (item.images ?? []).map((url, idx) => ({
      id: `${item.id}-img-${idx}`,
      url,
    }));
    setMedia(mappedMedia);
    setCoverId(mappedMedia[0]?.id ?? "");

    if (item.variants && item.variants.length > 0) {
      setVariantsEnabled(true);
      setVariantRows(
        item.variants.map((v, idx) => ({
          id: `${item.id}-var-${v.id ?? idx}`,
          colorName: v.colorName ?? "",
          colorHex: v.colorHex ?? "#4A3525",
          size: v.size ?? "",
          priceOverride: v.priceOverrideKes ? String(v.priceOverrideKes) : "",
          mediaId: mappedMedia.find((m) => m.url === v.imageUrl)?.id ?? "",
          inStock: v.inStock,
        }))
      );
    } else {
      setVariantsEnabled(false);
      setVariantRows([]);
    }

    setActiveTab("editor");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleVisibility = async (item: ProductWithVariants) => {
    const next = item.visibility === "ACTIVE" ? "DRAFT" : "ACTIVE";
    await toggleProductVisibilityAction(item.id, next);
    router.refresh();
    showNotice(
      next === "ACTIVE"
        ? `"${item.name}" is now live on the store`
        : `"${item.name}" hidden from store (Draft)`
    );
  };

  const handleDeleteProduct = async (item: ProductWithVariants) => {
    await deleteProductAction(item.id);
    if (editingId === item.id) resetForm();
    router.refresh();
    showNotice(`Deleted "${item.name}"`);
  };

  const handleAddCategory = () => {
    const cleaned = newCategoryInput.trim().toUpperCase();
    if (!cleaned) return;
    if (!categories.includes(cleaned)) {
      setCategories((prev) => [...prev, cleaned]);
    }
    setCategory(cleaned);
    setNewCategoryInput("");
    setAddingCategory(false);
  };

  const handleAddFeature = () => {
    const cleaned = featureInput.trim();
    if (!cleaned) return;
    setFeatures((prev) => [...prev, cleaned]);
    setFeatureInput("");
  };

  const removeFeature = (index: number) => {
    setFeatures((prev) => prev.filter((_, idx) => idx !== index));
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  // Signed Cloudinary Upload Handler
  const uploadFilesToCloudinary = async (files: File[]) => {
    if (files.length === 0) return;

    const existingNames = new Set(
      media.map((m) => m.name).filter((n): n is string => Boolean(n))
    );
    const uniqueFiles = files.filter((f) => !existingNames.has(f.name));
    const skippedCount = files.length - uniqueFiles.length;

    if (uniqueFiles.length === 0) {
      showNotice("Selected image is already uploaded", true);
      return;
    }

    setIsUploading(true);

    try {
      const signRes = await fetch("/api/cloudinary/sign", { method: "POST" });
      if (!signRes.ok) {
        throw new Error("Could not authorize image upload");
      }
      const { cloudName, apiKey, timestamp, folder, signature } =
        (await signRes.json()) as {
          cloudName: string;
          apiKey: string;
          timestamp: number;
          folder: string;
          signature: string;
        };

      const uploadedItems: MediaItem[] = [];
      let failedCount = 0;

      for (const file of uniqueFiles) {
        try {
          const formData = new FormData();
          formData.append("file", file);
          formData.append("api_key", apiKey);
          formData.append("timestamp", String(timestamp));
          formData.append("folder", folder);
          formData.append("signature", signature);

          const uploadUrl =
            "https://" +
            "api." +
            "cloudinary.com" +
            `/v1_1/${cloudName}/image/upload`;

          const uploadRes = await fetch(uploadUrl, {
            method: "POST",
            body: formData,
          });

          if (!uploadRes.ok) {
            failedCount++;
            continue;
          }

          const data = (await uploadRes.json()) as {
            public_id: string;
            secure_url: string;
          };

          uploadedItems.push({
            id: data.public_id,
            url: data.secure_url,
            name: file.name,
          });
        } catch {
          failedCount++;
        }
      }

      if (uploadedItems.length > 0) {
        setMedia((prev) => {
          const next = [...prev, ...uploadedItems];
          if (!coverId && next[0]) setCoverId(next[0].id);
          return next;
        });
      }

      if (failedCount > 0) {
        showNotice(
          `${uploadedItems.length} uploaded, ${failedCount} failed (check connection & retry)`,
          true
        );
      } else if (skippedCount > 0) {
        showNotice(
          `Uploaded ${uploadedItems.length} new photo(s) • skipped ${skippedCount} duplicate`
        );
      } else {
        showNotice(
          uploadedItems.length === 1
            ? "Photo uploaded to Cloudinary"
            : `${uploadedItems.length} photos uploaded`
        );
      }
    } catch (err) {
      showNotice(
        err instanceof Error ? err.message : "Image upload failed",
        true
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = "";
    void uploadFilesToCloudinary(selected);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files ? Array.from(e.dataTransfer.files) : [];
    void uploadFilesToCloudinary(dropped);
  };

  const removeMedia = (id: string) => {
    setMedia((prev) => {
      const filtered = prev.filter((m) => m.id !== id);
      if (coverId === id) {
        setCoverId(filtered[0]?.id ?? "");
      }
      return filtered;
    });
  };

  const addVariantRow = () => {
    setVariantRows((prev) => [
      ...prev,
      {
        id: `var-${Date.now()}`,
        colorName: "",
        colorHex: "#4A3525",
        size: "",
        priceOverride: "",
        mediaId: "",
        inStock: true,
      },
    ]);
  };

  const updateVariantRow = <K extends keyof AdminVariantRow>(
    id: string,
    field: K,
    value: AdminVariantRow[K]
  ) => {
    setVariantRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const removeVariantRow = (id: string) => {
    setVariantRows((prev) => prev.filter((row) => row.id !== id));
  };

  const handleSaveProduct = async () => {
    if (!title.trim()) {
      showNotice("Please enter a product title", true);
      return;
    }
    if (!category.trim()) {
      showNotice("Please select or add a category", true);
      return;
    }
    const parsedPrice = Number(basePrice.replace(/,/g, ""));
    if (!parsedPrice || parsedPrice <= 0) {
      showNotice("Please enter a valid base price in KES", true);
      return;
    }
    if (media.length === 0) {
      showNotice("Please upload at least one product photo", true);
      return;
    }

    setIsSaving(true);

    // Put cover image first in the images array
    const orderedImages = [
      ...media.filter((m) => m.id === coverId).map((m) => m.url),
      ...media.filter((m) => m.id !== coverId).map((m) => m.url),
    ];

    const result = await saveProductAction({
      id: editingId ?? undefined,
      name: title.trim(),
      category: category.trim().toUpperCase(),
      basePriceKes: Math.round(parsedPrice),
      description: description.trim() || null,
      features,
      images: orderedImages,
      tags: selectedTags,
      visibility,
      variantsEnabled,
      variants: variantsEnabled
        ? variantRows.map((v, idx) => {
            const hasColor = Boolean(v.colorName.trim() || v.mediaId);
            const resolvedColorName =
              v.colorName.trim() || (hasColor ? `Option ${idx + 1}` : null);

            return {
              colorName: resolvedColorName,
              colorHex: hasColor ? v.colorHex : null,
              size: v.size.trim() || null,
              priceOverrideKes: v.priceOverride
                ? Math.round(Number(v.priceOverride))
                : null,
              imageUrl: media.find((m) => m.id === v.mediaId)?.url ?? null,
              inStock: v.inStock,
            };
          })
        : [],
    });

    setIsSaving(false);

    if (!result.ok) {
      showNotice(result.error, true);
      return;
    }

    if (result.productId) {
      setEditingId(result.productId);
    }
    router.refresh();
    showNotice(
      editingId ? "Product updated in Neon DB" : "Product published to Neon DB"
    );
  };

  const previewCover =
    media.find((m) => m.id === coverId)?.url ||
    media[0]?.url ||
    "/images/hero.webp";

  const previewPrice = Number(basePrice.replace(/,/g, "")) || 4500;
  const colorVariantsForPreview = variantRows.filter((v) =>
    v.colorName.trim()
  );

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 lg:pb-16">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-20 lg:bottom-6 right-5 z-50 text-xs tracking-[0.12em] uppercase px-5 py-3.5 shadow-lg flex items-center gap-2.5 ${
            toast.isError
              ? "bg-red-700 text-white"
              : "bg-foreground text-background"
          }`}
        >
          <Check className="w-4 h-4 text-camel shrink-0" />
          <span>{toast.text}</span>
        </div>
      )}

      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-foreground/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          {/* Brand + ADMIN badge */}
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="font-serif text-lg sm:text-xl font-semibold tracking-[0.2em] uppercase text-foreground"
            >
              CYNWEAR
            </Link>
            <span className="bg-camel/15 text-camel text-[9px] font-semibold tracking-[0.16em] uppercase px-2 py-0.5">
              ADMIN
            </span>
          </div>

          {/* Desktop Center Tabs */}
          <nav className="hidden lg:flex items-center gap-8 h-full">
            <button
              type="button"
              onClick={() => setActiveTab("editor")}
              className={`h-full flex items-center text-[11px] font-semibold tracking-[0.15em] uppercase border-b-2 transition-colors cursor-pointer ${
                activeTab === "editor"
                  ? "border-foreground text-foreground"
                  : "border-transparent text-foreground/45 hover:text-foreground"
              }`}
            >
              ADD / EDIT PRODUCT
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("inventory")}
              className={`h-full flex items-center text-[11px] font-semibold tracking-[0.15em] uppercase border-b-2 transition-colors cursor-pointer ${
                activeTab === "inventory"
                  ? "border-foreground text-foreground"
                  : "border-transparent text-foreground/45 hover:text-foreground"
              }`}
            >
              ALL PRODUCTS ({initialProducts.length})
            </button>
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden lg:flex items-center gap-5">
            <Link
              href="/"
              target="_blank"
              className="text-[11px] font-medium tracking-[0.15em] uppercase text-foreground/75 hover:text-foreground transition-colors"
            >
              VIEW LIVE STORE
            </Link>
            <button
              type="button"
              onClick={resetForm}
              className="bg-foreground text-background text-[11px] font-medium tracking-[0.15em] uppercase px-5 py-2.5 hover:bg-espresso transition-colors cursor-pointer"
            >
              + NEW PRODUCT
            </button>
            <form action={logoutAdminAction}>
              <button
                type="submit"
                title="Sign out"
                className="p-2 text-foreground/55 hover:text-foreground transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Mobile Right Actions */}
          <div className="flex lg:hidden items-center gap-3">
            <button
              type="button"
              onClick={resetForm}
              className="bg-foreground text-background text-[10px] font-semibold tracking-[0.14em] uppercase px-3.5 py-2"
            >
              + NEW
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle admin menu"
              className="p-1.5 text-foreground"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Sub-Header Tab Bar */}
        <div className="grid grid-cols-2 lg:hidden border-t border-foreground/10 bg-white">
          <button
            type="button"
            onClick={() => setActiveTab("editor")}
            className={`py-3 text-[10px] font-semibold tracking-[0.14em] uppercase border-b-2 ${
              activeTab === "editor"
                ? "border-foreground text-foreground"
                : "border-transparent text-foreground/45"
            }`}
          >
            ADD / EDIT PRODUCT
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("inventory")}
            className={`py-3 text-[10px] font-semibold tracking-[0.14em] uppercase border-b-2 ${
              activeTab === "inventory"
                ? "border-foreground text-foreground"
                : "border-transparent text-foreground/45"
            }`}
          >
            ALL PRODUCTS ({initialProducts.length})
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-foreground/10 bg-white px-5 py-4 space-y-3">
            <Link
              href="/"
              className="block text-xs font-medium tracking-[0.15em] uppercase text-foreground"
            >
              VIEW LIVE STORE
            </Link>
            <form action={logoutAdminAction}>
              <button
                type="submit"
                className="text-xs font-medium tracking-[0.15em] uppercase text-red-600"
              >
                SIGN OUT
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-7 sm:pt-10">
        {activeTab === "inventory" ? (
          /* ALL PRODUCTS INVENTORY TAB WITH QUICK VISIBILITY TOGGLE */
          <div className="bg-white border border-foreground/10 p-5 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-foreground/10">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] text-camel uppercase mb-1">
                  PRODUCT CATALOGUE
                </p>
                <h1 className="font-serif text-2xl sm:text-3xl text-foreground">
                  All Products ({initialProducts.length})
                </h1>
                <p className="text-xs text-foreground/55 mt-1">
                  Toggle visibility to hide or show items on the live store
                  without deleting them.
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                className="self-start sm:self-auto bg-foreground text-background text-[11px] font-medium tracking-[0.15em] uppercase px-5 py-3 hover:bg-espresso transition-colors cursor-pointer"
              >
                + ADD NEW PRODUCT
              </button>
            </div>

            <div className="divide-y divide-foreground/10">
              {initialProducts.map((item) => {
                const isLive = item.visibility === "ACTIVE";
                return (
                  <div
                    key={item.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.images[0] || "/images/hero.webp"}
                        alt={item.name}
                        className={`w-14 h-14 object-cover bg-[#EFECE6] shrink-0 ${
                          !isLive ? "opacity-50 grayscale" : ""
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-[10px] tracking-[0.14em] text-foreground/50 uppercase">
                            {item.category}
                          </p>
                          {!isLive && (
                            <span className="bg-foreground/10 text-foreground/65 text-[9px] font-semibold tracking-[0.12em] uppercase px-2 py-0.5">
                              HIDDEN (DRAFT)
                            </span>
                          )}
                        </div>
                        <h2 className="text-sm font-medium text-foreground truncate">
                          {item.name}
                        </h2>
                        <div className="flex items-center gap-3 mt-1 text-xs text-foreground/70">
                          <span className="font-semibold text-foreground">
                            KES {item.basePriceKes.toLocaleString()}
                          </span>
                          <span>•</span>
                          <span>
                            {item.variants.length > 0
                              ? `${item.variants.length} variants`
                              : "Single item"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-0 border-foreground/5">
                      {/* Quick Active / Hidden Visibility Toggle */}
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-foreground/60">
                          {isLive ? "LIVE" : "HIDDEN"}
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isLive}
                          aria-label={`Toggle visibility for ${item.name}`}
                          onClick={() => handleToggleVisibility(item)}
                          className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                            isLive ? "bg-foreground" : "bg-foreground/20"
                          }`}
                        >
                          <span
                            className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                              isLive ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditProduct(item)}
                          className="inline-flex items-center gap-1.5 border border-foreground/20 px-3 py-2 text-[10px] font-medium tracking-[0.14em] uppercase hover:border-foreground transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>EDIT</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(item)}
                          aria-label={`Delete ${item.name}`}
                          className="p-2 text-foreground/45 hover:text-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* ADD / EDIT PRODUCT WORKSPACE */
          <>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-7 sm:mb-8">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] text-camel uppercase mb-1.5">
                  PRODUCT CATALOGUE
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl font-normal text-foreground">
                  {editingId ? "Edit Product" : "Add New Product"}
                </h1>
                <p className="text-xs sm:text-sm text-foreground/60 mt-1">
                  Compose the product story, media and variants before
                  publishing.
                </p>
              </div>
              <span className="text-[11px] text-foreground/45">
                Connected to Neon DB &amp; Cloudinary
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* LEFT COLUMN */}
              <div className="lg:col-span-8 space-y-6">
                {/* CARD 1: Basic Information + Bullet Features */}
                <section className="bg-white border border-foreground/10 p-5 sm:p-8">
                  <h2 className="font-serif text-xl sm:text-2xl text-foreground">
                    Basic Information
                  </h2>
                  <p className="text-xs text-foreground/55 mt-1 mb-6">
                    Define the core identity, pricing, story, and key feature
                    bullets.
                  </p>

                  <div className="space-y-5">
                    <div>
                      <label className="block text-[10px] font-semibold tracking-[0.15em] uppercase text-foreground mb-2">
                        PRODUCT TITLE
                      </label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Maren Structured Tote"
                        className="w-full border border-foreground/15 px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground/35 focus:outline-none focus:border-foreground"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-[10px] font-semibold tracking-[0.15em] uppercase text-foreground mb-2">
                          CATEGORY
                        </label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="w-full border border-foreground/15 bg-white px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:border-foreground"
                        >
                          <option value="">Select category</option>
                          {categories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>

                        {!addingCategory ? (
                          <button
                            type="button"
                            onClick={() => setAddingCategory(true)}
                            className="mt-2 text-[10px] font-semibold tracking-[0.14em] uppercase text-camel underline underline-offset-4 hover:text-espresso cursor-pointer"
                          >
                            + ADD NEW CATEGORY
                          </button>
                        ) : (
                          <div className="mt-2.5 flex items-center gap-2">
                            <input
                              type="text"
                              value={newCategoryInput}
                              onChange={(e) =>
                                setNewCategoryInput(e.target.value)
                              }
                              placeholder="e.g. BELTS"
                              className="flex-1 border border-foreground/20 px-2.5 py-1.5 text-xs uppercase focus:outline-none focus:border-foreground"
                            />
                            <button
                              type="button"
                              onClick={handleAddCategory}
                              className="bg-foreground text-background text-[10px] font-medium tracking-[0.12em] uppercase px-3 py-1.5 cursor-pointer"
                            >
                              ADD
                            </button>
                            <button
                              type="button"
                              onClick={() => setAddingCategory(false)}
                              className="text-xs text-foreground/50 px-1.5 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold tracking-[0.15em] uppercase text-foreground mb-2">
                          BASE PRICE
                        </label>
                        <div className="flex items-center border border-foreground/15 focus-within:border-foreground">
                          <span className="px-3.5 py-2.5 text-xs font-medium text-foreground/60 border-r border-foreground/15 bg-background/60">
                            KES
                          </span>
                          <input
                            type="number"
                            min="0"
                            value={basePrice}
                            onChange={(e) => setBasePrice(e.target.value)}
                            placeholder="18500"
                            className="w-full px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground/35 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Editorial Description Paragraph (Optional) */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-[10px] font-semibold tracking-[0.15em] uppercase text-foreground">
                          EDITORIAL DESCRIPTION{" "}
                          <span className="font-normal text-foreground/45">
                            (OPTIONAL)
                          </span>
                        </label>
                        <span className="text-[10px] text-foreground/45">
                          {description.length} / 1000
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        maxLength={1000}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe the materials, craftsmanship, and soul of this piece..."
                        className="w-full border border-foreground/15 px-3.5 py-3 text-sm text-foreground placeholder:text-foreground/35 focus:outline-none focus:border-foreground resize-none"
                      />
                    </div>

                    {/* Feature Bullet Points (Optional) */}
                    <div>
                      <label className="block text-[10px] font-semibold tracking-[0.15em] uppercase text-foreground mb-2">
                        KEY FEATURES / SPECS LIST{" "}
                        <span className="font-normal text-foreground/45">
                          (OPTIONAL)
                        </span>
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={featureInput}
                          onChange={(e) => setFeatureInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAddFeature();
                            }
                          }}
                          placeholder="e.g. Full-grain Italian leather exterior"
                          className="flex-1 border border-foreground/15 px-3.5 py-2 text-xs sm:text-sm text-foreground placeholder:text-foreground/35 focus:outline-none focus:border-foreground"
                        />
                        <button
                          type="button"
                          onClick={handleAddFeature}
                          className="border border-foreground px-4 py-2 text-[10px] font-semibold tracking-[0.14em] uppercase hover:bg-foreground hover:text-background transition-colors cursor-pointer"
                        >
                          + ADD
                        </button>
                      </div>

                      {features.length > 0 && (
                        <ul className="mt-3 space-y-1.5">
                          {features.map((feat, idx) => (
                            <li
                              key={`${feat}-${idx}`}
                              className="flex items-center justify-between bg-background px-3.5 py-2 text-xs text-foreground"
                            >
                              <span>• {feat}</span>
                              <button
                                type="button"
                                onClick={() => removeFeature(idx)}
                                className="text-foreground/45 hover:text-red-600 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </section>

                {/* CARD 2: Product Media (Signed Cloudinary Upload + Mobile Camera) */}
                <section className="bg-white border border-foreground/10 p-5 sm:p-8">
                  <div className="flex items-center justify-between mb-1">
                    <h2 className="font-serif text-xl sm:text-2xl text-foreground">
                      Product Media
                    </h2>
                    {isUploading && (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-camel">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Uploading to Cloudinary...
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-foreground/55 mb-6">
                    Upload editorial photography or snap directly from your
                    phone camera.
                  </p>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                    className="border border-dashed border-foreground/25 bg-background/60 px-6 py-10 text-center"
                  >
                    <p className="font-serif italic text-base sm:text-lg text-foreground mb-1">
                      Drag &amp; drop product photography here
                    </p>
                    <p className="text-[11px] text-foreground/50 mb-5">
                      JPG, PNG, WEBP up to 10MB • Stored permanently on
                      Cloudinary
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        disabled={isUploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 border border-foreground bg-white px-5 py-2.5 text-[10px] font-semibold tracking-[0.15em] uppercase text-foreground hover:bg-foreground hover:text-background transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>BROWSE FILES</span>
                      </button>

                      <button
                        type="button"
                        disabled={isUploading}
                        onClick={() => cameraInputRef.current?.click()}
                        className="inline-flex items-center gap-2 bg-foreground text-background px-5 py-2.5 text-[10px] font-semibold tracking-[0.15em] uppercase hover:bg-espresso transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>TAKE PHOTO</span>
                      </button>
                    </div>
                  </div>

                  {/* Thumbnails Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mt-5">
                    {media.map((item) => {
                      const isCover = item.id === coverId;
                      return (
                        <div
                          key={item.id}
                          onClick={() => setCoverId(item.id)}
                          className={`group relative aspect-square bg-[#EFECE6] overflow-hidden cursor-pointer border ${
                            isCover
                              ? "border-camel ring-1 ring-camel"
                              : "border-transparent"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.url}
                            alt="Product preview"
                            className="w-full h-full object-cover"
                          />

                          {isCover && (
                            <span className="absolute top-2 left-2 bg-camel text-white text-[9px] font-semibold tracking-[0.14em] uppercase px-2 py-0.5">
                              COVER
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeMedia(item.id);
                            }}
                            aria-label="Remove image"
                            className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/90 text-foreground flex items-center justify-center shadow-sm hover:bg-foreground hover:text-white transition-colors cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}

                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square border border-dashed border-foreground/20 bg-background/50 flex flex-col items-center justify-center gap-1.5 text-[10px] font-semibold tracking-[0.15em] uppercase text-foreground/50 hover:text-foreground hover:border-foreground/50 transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>ADD MORE</span>
                    </button>
                  </div>
                </section>

                {/* CARD 3: Product Variants (Optional) */}
                <section className="bg-white border border-foreground/10 p-5 sm:p-8">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="font-serif text-xl sm:text-2xl text-foreground">
                        Product Variants{" "}
                        <span className="font-sans text-xs font-normal text-foreground/45">
                          (Optional)
                        </span>
                      </h2>
                      <p className="text-xs text-foreground/55 mt-1">
                        Enable colors, sizes, linked variant photos, or custom
                        pricing.
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={variantsEnabled}
                      onClick={() => {
                        const next = !variantsEnabled;
                        setVariantsEnabled(next);
                        if (next && variantRows.length === 0) addVariantRow();
                      }}
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                        variantsEnabled ? "bg-foreground" : "bg-foreground/20"
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                          variantsEnabled ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {variantsEnabled && (
                    <div className="mt-6">
                      <div className="hidden sm:grid sm:grid-cols-12 gap-2.5 pb-2.5 border-b border-foreground/10 text-[9px] font-semibold tracking-[0.15em] uppercase text-foreground/45">
                        <div className="col-span-4">SWATCH &amp; COLOR</div>
                        <div className="col-span-2">SIZE / OPTION</div>
                        <div className="col-span-2">PRICE OVERRIDE</div>
                        <div className="col-span-2">LINKED PHOTO</div>
                        <div className="col-span-2 text-right">IN STOCK</div>
                      </div>

                      <div className="space-y-3 sm:space-y-0 sm:divide-y sm:divide-foreground/10 mt-3 sm:mt-0">
                        {variantRows.map((row) => (
                          <div
                            key={row.id}
                            className="border border-foreground/10 sm:border-0 p-4 sm:py-3.5 sm:px-0 bg-background/40 sm:bg-transparent grid grid-cols-1 sm:grid-cols-12 gap-3.5 sm:gap-2.5 items-center"
                          >
                            {/* Swatch Color Picker + Color Name */}
                            <div className="sm:col-span-4 flex items-center justify-between sm:justify-start gap-2.5">
                              <div className="flex items-center gap-2.5 flex-1">
                                <label
                                  className="relative w-8 h-8 rounded border border-foreground/15 shrink-0 cursor-pointer overflow-hidden"
                                  style={{ backgroundColor: row.colorHex }}
                                >
                                  <input
                                    type="color"
                                    value={row.colorHex}
                                    onChange={(e) =>
                                      updateVariantRow(
                                        row.id,
                                        "colorHex",
                                        e.target.value
                                      )
                                    }
                                    className="opacity-0 w-full h-full cursor-pointer"
                                  />
                                </label>

                                <input
                                  type="text"
                                  value={row.colorName}
                                  onChange={(e) =>
                                    updateVariantRow(
                                      row.id,
                                      "colorName",
                                      e.target.value
                                    )
                                  }
                                  placeholder="Color (optional)"
                                  className="w-full text-xs sm:text-sm text-foreground bg-transparent border-b border-foreground/15 focus:border-foreground focus:outline-none py-1"
                                />
                              </div>

                              <button
                                type="button"
                                onClick={() => removeVariantRow(row.id)}
                                aria-label="Delete variant"
                                className="sm:hidden text-foreground/45 hover:text-red-600 p-1"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            {/* Size & Price Override */}
                            <div className="sm:col-span-4 grid grid-cols-2 gap-2">
                              <div>
                                <span className="block sm:hidden text-[9px] font-semibold tracking-[0.14em] uppercase text-foreground/45 mb-1">
                                  SIZE / OPTION
                                </span>
                                <input
                                  type="text"
                                  value={row.size}
                                  onChange={(e) =>
                                    updateVariantRow(
                                      row.id,
                                      "size",
                                      e.target.value
                                    )
                                  }
                                  placeholder="e.g. 38"
                                  className="w-full border border-foreground/15 bg-white px-2 py-1.5 text-[11px] text-foreground focus:outline-none focus:border-foreground"
                                />
                              </div>

                              <div>
                                <span className="block sm:hidden text-[9px] font-semibold tracking-[0.14em] uppercase text-foreground/45 mb-1">
                                  PRICE OVERRIDE (KES)
                                </span>
                                <input
                                  type="number"
                                  value={row.priceOverride}
                                  onChange={(e) =>
                                    updateVariantRow(
                                      row.id,
                                      "priceOverride",
                                      e.target.value
                                    )
                                  }
                                  placeholder="Same as base"
                                  className="w-full border border-foreground/15 bg-white px-2 py-1.5 text-[11px] text-foreground placeholder:text-foreground/35 focus:outline-none focus:border-foreground"
                                />
                              </div>
                            </div>

                            {/* Linked Variant Photo */}
                            <div className="sm:col-span-2">
                              <span className="block sm:hidden text-[9px] font-semibold tracking-[0.14em] uppercase text-foreground/45 mb-1">
                                LINKED PHOTO
                              </span>
                              <div className="flex items-center gap-1.5">
                                {row.mediaId &&
                                  media.find((m) => m.id === row.mediaId)
                                    ?.url && (
                                    /* eslint-disable-next-line @next/next/no-img-element */
                                    <img
                                      src={
                                        media.find((m) => m.id === row.mediaId)
                                          ?.url
                                      }
                                      alt={row.colorName || "Variant"}
                                      className="w-7 h-7 object-cover bg-[#EFECE6] border border-foreground/15 shrink-0"
                                    />
                                  )}
                                <select
                                  aria-label="Linked variant photo"
                                  value={row.mediaId}
                                  onChange={(e) =>
                                    updateVariantRow(
                                      row.id,
                                      "mediaId",
                                      e.target.value
                                    )
                                  }
                                  className="w-full border border-foreground/15 bg-white px-1.5 py-1.5 text-[11px] text-foreground focus:outline-none focus:border-foreground"
                                >
                                  <option value="">Default</option>
                                  {media.map((m, idx) => (
                                    <option key={m.id} value={m.id}>
                                      Photo {idx + 1}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            {/* In Stock Toggle + Desktop Delete */}
                            <div className="sm:col-span-2 flex items-center justify-between sm:justify-end gap-2.5 pt-1 sm:pt-0">
                              <span className="sm:hidden text-[9px] font-semibold tracking-[0.14em] uppercase text-foreground/50">
                                IN STOCK
                              </span>

                              <button
                                type="button"
                                role="switch"
                                aria-checked={row.inStock}
                                onClick={() =>
                                  updateVariantRow(
                                    row.id,
                                    "inStock",
                                    !row.inStock
                                  )
                                }
                                className={`w-9 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                                  row.inStock
                                    ? "bg-foreground"
                                    : "bg-foreground/20"
                                }`}
                              >
                                <span
                                  className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                                    row.inStock
                                      ? "translate-x-4"
                                      : "translate-x-0"
                                  }`}
                                />
                              </button>

                              <button
                                type="button"
                                onClick={() => removeVariantRow(row.id)}
                                aria-label="Delete variant"
                                className="hidden sm:inline-flex text-foreground/40 hover:text-red-600 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={addVariantRow}
                        className="mt-5 w-full border border-foreground/75 py-3 text-[10px] font-semibold tracking-[0.16em] uppercase text-foreground hover:bg-foreground hover:text-background transition-colors cursor-pointer"
                      >
                        + ADD VARIANT ROW
                      </button>
                    </div>
                  )}
                </section>
              </div>

              {/* RIGHT COLUMN */}
              <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
                <div className="bg-white border border-foreground/10 p-5 sm:p-6 space-y-6">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.15em] uppercase text-foreground mb-2.5">
                      VISIBILITY
                    </p>
                    <div className="grid grid-cols-2 border border-foreground/15">
                      {(["ACTIVE", "DRAFT"] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setVisibility(status)}
                          className={`py-2.5 text-[10px] font-semibold tracking-[0.15em] uppercase transition-colors cursor-pointer ${
                            visibility === status
                              ? "bg-foreground text-background"
                              : "bg-white text-foreground/55 hover:text-foreground"
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.15em] uppercase text-foreground mb-2.5">
                      MERCHANDISING TAGS
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {AVAILABLE_TAGS.map((tag) => {
                        const active = selectedTags.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => toggleTag(tag)}
                            className={`px-3.5 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                              active
                                ? "bg-espresso text-white"
                                : "border border-camel/40 text-foreground/70 hover:border-foreground"
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-1 space-y-3">
                    <button
                      type="button"
                      disabled={isSaving || isUploading}
                      onClick={handleSaveProduct}
                      className="hidden lg:block w-full bg-foreground text-background text-[11px] font-semibold tracking-[0.16em] uppercase py-3.5 hover:bg-espresso transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {isSaving ? "SAVING..." : "SAVE PRODUCT"}
                    </button>

                    <button
                      type="button"
                      onClick={resetForm}
                      className="w-full text-center text-[10px] font-medium tracking-[0.14em] uppercase text-foreground/55 underline underline-offset-4 hover:text-foreground cursor-pointer"
                    >
                      DISCARD CHANGES
                    </button>
                  </div>
                </div>

                {/* Live Card Preview */}
                <div className="bg-white border border-foreground/10 p-5 sm:p-6">
                  <h2 className="font-serif text-xl text-foreground">
                    Live Card Preview
                  </h2>
                  <p className="text-xs text-foreground/55 mt-0.5 mb-5">
                    How this appears on the storefront
                  </p>

                  <div className="bg-background p-4 border border-foreground/10">
                    <div className="relative aspect-[4/5] bg-[#EFECE6] overflow-hidden mb-3.5">
                      {selectedTags[0] && (
                        <span className="absolute top-2.5 left-2.5 z-10 bg-camel text-white text-[9px] font-semibold tracking-[0.14em] uppercase px-2.5 py-1">
                          {selectedTags[0]}
                        </span>
                      )}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewCover}
                        alt="Live storefront preview"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="text-center space-y-1">
                      <p className="text-[9px] font-semibold tracking-[0.16em] text-camel uppercase">
                        {category || "TOTES"}
                      </p>
                      <h3 className="font-serif text-base text-foreground">
                        {title.trim() || "Maren Structured Tote"}
                      </h3>
                      <p className="text-xs font-semibold text-foreground">
                        KES {previewPrice.toLocaleString()}
                      </p>

                      {variantsEnabled && colorVariantsForPreview.length > 0 && (
                        <div className="pt-2 space-y-1">
                          <div className="flex items-center justify-center gap-1.5">
                            {colorVariantsForPreview.map((v) => (
                              <span
                                key={v.id}
                                className="w-2.5 h-2.5 rounded-full border border-foreground/20"
                                style={{ backgroundColor: v.colorHex }}
                              />
                            ))}
                          </div>
                          <p className="text-[9px] tracking-[0.14em] uppercase text-foreground/45">
                            {colorVariantsForPreview.length} COLOURS AVAILABLE
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          </>
        )}
      </div>

      {/* Sticky Bottom SAVE PRODUCT Bar on Mobile */}
      {activeTab === "editor" && (
        <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white border-t border-foreground/10 p-3">
          <button
            type="button"
            disabled={isSaving || isUploading}
            onClick={handleSaveProduct}
            className="w-full bg-foreground text-background text-[11px] font-semibold tracking-[0.18em] uppercase py-3.5 disabled:opacity-50"
          >
            {isSaving ? "SAVING..." : "SAVE PRODUCT"}
          </button>
        </div>
      )}
    </div>
  );
}
