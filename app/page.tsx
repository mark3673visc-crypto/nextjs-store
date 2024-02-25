import Link from "next/link";
import { db } from "@/lib/db";
import ProductGrid from "@/components/ProductGrid";

export const revalidate = 3600;

export default async function HomePage() {
  const [featured, categories] = await Promise.all([
    db.product.findMany({
      where: { featured: true },
      include: { category: { select: { name: true } } },
      orderBy: { createdAt: "asc" },
      take: 8,
    }),
    db.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-14">
      <section className="rounded-2xl bg-gray-900 px-8 py-16 text-white">
        <h1 className="text-4xl font-bold tracking-tight">Good things, small store.</h1>
        <p className="mt-3 max-w-xl text-gray-300">
          A demo shop built with React Server Components, Server Actions, Prisma and Auth.js.
        </p>
        <Link href="/products" className="mt-8 inline-block rounded-md bg-white px-5 py-2.5 text-sm font-medium text-gray-900 hover:bg-gray-100">
          Shop all products
        </Link>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold">Shop by category</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/products?category=${c.slug}`}
              className="rounded-lg border border-gray-200 p-6 text-center font-medium hover:border-gray-900"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-6 text-xl font-semibold">Featured</h2>
        <ProductGrid products={featured} />
      </section>
    </div>
  );
}
