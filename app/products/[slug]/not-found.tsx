import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-semibold">Product not found</h1>
      <p className="mt-2 text-gray-500">It may have been removed or renamed.</p>
      <Link href="/products" className="btn mt-6">
        Back to the shop
      </Link>
    </div>
  );
}
