import Link from "next/link";

export default function AdminProductNotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-semibold">Product not found</h1>
      <Link href="/admin" className="btn mt-6">
        Back to admin
      </Link>
    </div>
  );
}
