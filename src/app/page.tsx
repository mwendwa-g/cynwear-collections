import Hero from "@/components/Hero";
import TheEditSection from "@/components/TheEditSection";
import { PRODUCTS } from "@/data/products";

export default function HomePage() {
  return (
    <main className="flex-1">
      <Hero />
      <TheEditSection products={PRODUCTS} />
    </main>
  );
}
