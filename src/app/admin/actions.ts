"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { products, productVariants } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";

const VariantInputSchema = z.object({
  colorName: z.string().trim().nullable().optional(),
  colorHex: z.string().trim().nullable().optional(),
  size: z.string().trim().nullable().optional(),
  priceOverrideKes: z.number().int().positive().nullable().optional(),
  imageUrl: z.string().url().nullable().optional(),
  inStock: z.boolean().default(true),
});

const SaveProductSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().trim().min(2, "Product title is required"),
  category: z.string().trim().min(2, "Category is required").toUpperCase(),
  basePriceKes: z.number().int().positive("Base price must be greater than 0"),
  description: z.string().trim().max(1000).nullable().optional(),
  features: z.array(z.string().trim().min(1)).default([]),
  images: z.array(z.string().url()).min(1, "Upload at least one product image"),
  tags: z.array(z.string().trim().toUpperCase()).default([]),
  visibility: z.enum(["ACTIVE", "DRAFT"]).default("ACTIVE"),
  variantsEnabled: z.boolean().default(false),
  variants: z.array(VariantInputSchema).default([]),
});

export type SaveProductInput = z.infer<typeof SaveProductSchema>;

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function inferGroup(category: string): "shoes" | "bags" {
  const shoeCategories = ["HEELS", "SNEAKERS", "BOOTS", "FLATS", "SANDALS"];
  return shoeCategories.includes(category.toUpperCase()) ? "shoes" : "bags";
}

async function ensureAdmin() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    throw new Error("Unauthorized admin request");
  }
}

export async function saveProductAction(rawInput: SaveProductInput) {
  await ensureAdmin();

  const parsed = SaveProductSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Invalid product data",
    };
  }

  const data = parsed.data;
  const group = inferGroup(data.category);

  try {
    let productId = data.id;

    if (productId) {
      // Update existing product
      await db
        .update(products)
        .set({
          name: data.name,
          category: data.category,
          group,
          basePriceKes: data.basePriceKes,
          description: data.description || null,
          features: data.features,
          images: data.images,
          tags: data.tags,
          visibility: data.visibility,
          updatedAt: new Date(),
        })
        .where(eq(products.id, productId));

      // Replace variants cleanly
      await db
        .delete(productVariants)
        .where(eq(productVariants.productId, productId));
    } else {
      // Create unique slug for new product
      const baseSlug = slugify(data.name) || "cynwear-item";
      const uniqueSuffix = Math.random().toString(36).substring(2, 6);
      const slug = `${baseSlug}-${uniqueSuffix}`;

      const [inserted] = await db
        .insert(products)
        .values({
          name: data.name,
          slug,
          category: data.category,
          group,
          basePriceKes: data.basePriceKes,
          description: data.description || null,
          features: data.features,
          images: data.images,
          tags: data.tags,
          visibility: data.visibility,
        })
        .returning({ id: products.id });

      productId = inserted.id;
    }

    if (data.variantsEnabled && data.variants.length > 0 && productId) {
      await db.insert(productVariants).values(
        data.variants.map((v) => ({
          productId: productId!,
          colorName: v.colorName || null,
          colorHex: v.colorHex || null,
          size: v.size || null,
          priceOverrideKes: v.priceOverrideKes ?? null,
          imageUrl: v.imageUrl || null,
          inStock: v.inStock,
        }))
      );
    }

    revalidatePath("/");
    revalidatePath("/admin");

    return { ok: true as const, productId };
  } catch (err) {
    console.error("Failed to save product:", err);
    return {
      ok: false as const,
      error: "Database error while saving product.",
    };
  }
}

export async function toggleProductVisibilityAction(
  productId: number,
  nextVisibility: "ACTIVE" | "DRAFT"
) {
  await ensureAdmin();

  await db
    .update(products)
    .set({ visibility: nextVisibility, updatedAt: new Date() })
    .where(eq(products.id, productId));

  revalidatePath("/");
  revalidatePath("/admin");

  return { ok: true as const };
}

export async function deleteProductAction(productId: number) {
  await ensureAdmin();

  await db.delete(products).where(eq(products.id, productId));

  revalidatePath("/");
  revalidatePath("/admin");

  return { ok: true as const };
}
