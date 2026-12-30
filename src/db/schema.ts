import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  category: text("category").notNull(), // e.g. HEELS, SNEAKERS, TOTES, CROSSBODY
  group: text("group").notNull(), // "shoes" | "bags"
  basePriceKes: integer("base_price_kes").notNull(),
  description: text("description"),
  features: text("features").array().notNull().default([]),
  images: text("images").array().notNull().default([]),
  tags: text("tags").array().notNull().default([]),
  visibility: text("visibility").notNull().default("ACTIVE"), // "ACTIVE" | "DRAFT"
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const productVariants = pgTable("product_variants", {
  id: serial("id").primaryKey(),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  colorName: text("color_name"),
  colorHex: text("color_hex"),
  size: text("size"),
  priceOverrideKes: integer("price_override_kes"),
  imageUrl: text("image_url"),
  inStock: boolean("in_stock").notNull().default(true),
});

export const productsRelations = relations(products, ({ many }) => ({
  variants: many(productVariants),
}));

export const productVariantsRelations = relations(
  productVariants,
  ({ one }) => ({
    product: one(products, {
      fields: [productVariants.productId],
      references: [products.id],
    }),
  })
);

export type ProductRecord = typeof products.$inferSelect;
export type NewProductRecord = typeof products.$inferInsert;
export type ProductVariantRecord = typeof productVariants.$inferSelect;
export type NewProductVariantRecord = typeof productVariants.$inferInsert;

export type ProductWithVariants = ProductRecord & {
  variants: ProductVariantRecord[];
};
