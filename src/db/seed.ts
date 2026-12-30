import { config } from "dotenv";
config({ path: ".env.local" });

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

interface DummyProduct {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  thumbnail: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function seed() {
  console.log("Fetching shoes and bags from DummyJSON...");

  const [bagsRes, shoesRes] = await Promise.all([
    fetch("https://dummyjson.com" + "/products/category/womens-bags"),
    fetch("https://dummyjson.com" + "/products/category/womens-shoes"),
  ]);

  const bagsData = (await bagsRes.json()) as { products: DummyProduct[] };
  const shoesData = (await shoesRes.json()) as { products: DummyProduct[] };

  const allFetched = [
    ...bagsData.products.map((item, idx) => ({
      ...item,
      mappedCategory: idx % 2 === 0 ? "TOTES" : "CROSSBODY",
      group: "bags",
    })),
    ...shoesData.products.map((item, idx) => ({
      ...item,
      mappedCategory: idx % 2 === 0 ? "HEELS" : "SNEAKERS",
      group: "shoes",
    })),
  ];

  console.log(`Seeding ${allFetched.length} products into Neon DB...`);

  for (let i = 0; i < allFetched.length; i++) {
    const item = allFetched[i];
    const basePriceKes = Math.max(2500, Math.round((item.price * 130) / 100) * 100);
    const images =
      item.images && item.images.length > 0 ? item.images : [item.thumbnail];

    const tags: string[] = [];
    if (i % 3 === 0) tags.push("NEW");
    if (i % 4 === 0) tags.push("BESTSELLER");

    const features =
      item.group === "bags"
        ? [
            "Supple full-grain leather exterior",
            "Suede-lined interior with zip pocket",
            "Polished brushed brass hardware",
          ]
        : [
            "Cushioned memory-foam leather insole",
            "Hand-stitched anti-slip outsole",
            "Breathable natural lining",
          ];

    const [inserted] = await db
      .insert(schema.products)
      .values({
        name: item.title,
        slug: slugify(item.title),
        category: item.mappedCategory,
        group: item.group,
        basePriceKes,
        description: item.description,
        features,
        images,
        tags,
        visibility: "ACTIVE",
      })
      .onConflictDoNothing()
      .returning();

    if (!inserted) continue;

    // Add color variants with linked photos on bags, and size variants on first 2 shoes
    if (item.group === "bags" && images.length > 1) {
      await db.insert(schema.productVariants).values([
        {
          productId: inserted.id,
          colorName: "Espresso Brown",
          colorHex: "#4A3525",
          size: "Standard",
          priceOverrideKes: null,
          imageUrl: images[0],
          inStock: true,
        },
        {
          productId: inserted.id,
          colorName: "Warm Camel",
          colorHex: "#C69C6D",
          size: "Standard",
          priceOverrideKes: basePriceKes + 500,
          imageUrl: images[1] ?? images[0],
          inStock: true,
        },
        {
          productId: inserted.id,
          colorName: "Obsidian Black",
          colorHex: "#141414",
          size: "Standard",
          priceOverrideKes: null,
          imageUrl: images[2] ?? images[0],
          inStock: false,
        },
      ]);
    } else if (item.group === "shoes" && i % 2 === 0) {
      await db.insert(schema.productVariants).values([
        {
          productId: inserted.id,
          colorName: null,
          colorHex: null,
          size: "37",
          priceOverrideKes: null,
          imageUrl: null,
          inStock: true,
        },
        {
          productId: inserted.id,
          colorName: null,
          colorHex: null,
          size: "38",
          priceOverrideKes: null,
          imageUrl: null,
          inStock: true,
        },
        {
          productId: inserted.id,
          colorName: null,
          colorHex: null,
          size: "39",
          priceOverrideKes: basePriceKes + 300,
          imageUrl: null,
          inStock: true,
        },
      ]);
    }
  }

  console.log("Seed complete!");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
