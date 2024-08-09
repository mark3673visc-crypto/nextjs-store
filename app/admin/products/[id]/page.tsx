import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import ProductForm from "@/components/ProductForm";

type Params = { id: string };

export const metadata: Metadata = { title: "Edit product" };

export default async function AdminProductPage({ params }: { params: Params }) {
  await requireAdmin();
  const { id } = params;
  const isNew = id === "new";

  const [product, categories] = await Promise.all([
    isNew ? null : db.product.findUnique({ where: { id } }),
    db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!isNew && !product) notFound();

  return (
    <div className="space-y-6">
      <Link href="/admin" className="text-sm text-gray-500 hover:underline">
        ← All products
      </Link>
      <h1 className="text-2xl font-semibold">{isNew ? "New product" : `Edit ${product!.name}`}</h1>
      <ProductForm product={product} categories={categories} />
    </div>
  );
}
