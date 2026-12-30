import { Suspense } from "react";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import Hero from "@/components/Hero";
import TheEditSection from "@/components/TheEditSection";

async function LiveEditProducts() {
  const activeProducts = await db.query.products.findMany({
    where: eq(products.visibility, "ACTIVE"),
    with: { variants: true },
    orderBy: [desc(products.createdAt)],
  });

  return <TheEditSection products={activeProducts} />;
}

export default function HomePage() {
  return (
    <main className="flex-1">
      <Hero />
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 text-xs tracking-[0.16em] uppercase text-foreground/50">
            Loading collection...
          </div>
        }
      >
        <LiveEditProducts />
      </Suspense>
    </main>
  );
}
