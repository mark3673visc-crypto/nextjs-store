import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import AddToCartButton from "@/components/AddToCartButton";

type Params = { slug: string };

export const revalidate = 3600;
export const dynamicParams = true;

const getProduct = cache((slug: string) =>
  db.product.findUnique({ where: { slug }, include: { category: true } }),
);

export async function generateStaticParams() {
  const products = await db.product.findMany({ select: { slug: true } });
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: { title: product.name, description: product.description, images: [product.image] },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = params;
  const product = await getProduct(slug);
  if (!product) notFound();

  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-gray-100">
        <Image src={product.image} alt={product.name} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-col">
        <nav className="text-sm text-gray-500">
          <Link href="/products" className="hover:underline">
            Shop
          </Link>{" "}
          /{" "}
          <Link href={`/products?category=${product.category.slug}`} className="hover:underline">
            {product.category.name}
          </Link>
        </nav>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{product.name}</h1>
        <p className="mt-3 text-2xl">{formatPrice(product.priceCents)}</p>
        <p className="mt-6 leading-relaxed text-gray-700">{product.description}</p>
        <p className="mt-4 text-sm text-gray-500">
          {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
        </p>
        <div className="mt-8 max-w-xs">
          <AddToCartButton productId={product.id} stock={product.stock} />
        </div>
      </div>
    </div>
  );
}
