import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import Filters from "@/components/Filters";
import ProductGrid from "@/components/ProductGrid";

export const metadata: Metadata = { title: "Shop" };

type SearchParams = { q?: string; category?: string; sort?: string };

const ORDER_BY: Record<string, Prisma.ProductOrderByWithRelationInput> = {
  newest: { createdAt: "desc" },
  "price-asc": { priceCents: "asc" },
  "price-desc": { priceCents: "desc" },
  name: { name: "asc" },
};

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const { q = "", category = "", sort = "newest" } = searchParams;

  const where: Prisma.ProductWhereInput = {
    ...(category && { category: { slug: category } }),
    ...(q && { OR: [{ name: { contains: q } }, { description: { contains: q } }] }),
  };

  const [products, categories] = await Promise.all([
    db.product.findMany({
      where,
      include: { category: { select: { name: true } } },
      orderBy: ORDER_BY[sort] ?? ORDER_BY.newest,
    }),
    db.category.findMany({ orderBy: { name: "asc" }, select: { slug: true, name: true } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">All products</h1>
        <p className="text-sm text-gray-500">
          {products.length} {products.length === 1 ? "result" : "results"}
        </p>
      </div>
      <Filters categories={categories} />
      <ProductGrid products={products} />
    </div>
  );
}
