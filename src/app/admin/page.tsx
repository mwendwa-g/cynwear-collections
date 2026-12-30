import { desc } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import AdminWorkspace from "@/components/AdminWorkspace";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const allProducts = await db.query.products.findMany({
    with: {
      variants: true,
    },
    orderBy: [desc(products.createdAt)],
  });

  return <AdminWorkspace initialProducts={allProducts} />;
}
