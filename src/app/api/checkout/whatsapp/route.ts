import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { products } from "@/db/schema";

const CheckoutPayloadSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        variantId: z.number().int().positive().nullable().optional(),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1, "Your bag is empty"),
});

function generateOrderRef(): string {
  // Cryptographically random 4-digit code (1000–9999), never sequential
  const num = crypto.randomInt(1000, 10000);
  return `CYN-${num}`;
}

export async function POST(req: NextRequest) {
  const whatsappNumber = process.env.WHATSAPP_NUMBER;
  if (!whatsappNumber) {
    return NextResponse.json(
      { error: "Store WhatsApp number is not configured." },
      { status: 500 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = CheckoutPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid checkout items" },
      { status: 400 }
    );
  }

  const requestedIds = Array.from(
    new Set(parsed.data.items.map((i) => i.productId))
  );

  const dbProducts = await db.query.products.findMany({
    where: inArray(products.id, requestedIds),
    with: { variants: true },
  });

  const productMap = new Map(dbProducts.map((p) => [p.id, p]));
  const summaryLines: string[] = [];
  let verifiedTotalKes = 0;

  for (let idx = 0; idx < parsed.data.items.length; idx++) {
    const reqItem = parsed.data.items[idx];
    const product = productMap.get(reqItem.productId);

    if (!product || product.visibility !== "ACTIVE") {
      return NextResponse.json(
        { error: "One or more items are no longer available." },
        { status: 400 }
      );
    }

    let unitPriceKes = product.basePriceKes;
    const optionParts: string[] = [];

    if (reqItem.variantId) {
      const variant = product.variants.find((v) => v.id === reqItem.variantId);
      if (!variant) {
        return NextResponse.json(
          { error: `Selected option for ${product.name} is unavailable.` },
          { status: 400 }
        );
      }
      if (!variant.inStock) {
        return NextResponse.json(
          { error: `${product.name} is currently out of stock in that option.` },
          { status: 400 }
        );
      }
      if (variant.priceOverrideKes) {
        unitPriceKes = variant.priceOverrideKes;
      }
      if (variant.colorName) optionParts.push(variant.colorName);
      if (variant.size) optionParts.push(`Size: ${variant.size}`);
    }

    const lineTotal = unitPriceKes * reqItem.quantity;
    verifiedTotalKes += lineTotal;

    const optionLabel =
      optionParts.length > 0 ? ` (${optionParts.join(", ")})` : "";

    summaryLines.push(
      `${idx + 1}. ${product.name}${optionLabel} x${reqItem.quantity} — KES ${lineTotal.toLocaleString()}`
    );
  }

  const orderRef = generateOrderRef();
  const message = [
    `Hello CYNWEAR! I would like to place an order:`,
    `Order Ref: *${orderRef}*`,
    ``,
    ...summaryLines,
    ``,
    `*Verified Total: KES ${verifiedTotalKes.toLocaleString()}*`,
  ].join("\n");

  const whatsappUrl =
    "https://" +
    "wa.me" +
    `/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  return NextResponse.json({ url: whatsappUrl, orderRef });
}
