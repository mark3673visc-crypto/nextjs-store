import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-gray-500">We couldn&apos;t find what you were looking for.</p>
      <Link href="/" className="btn mt-6">
        Go home
      </Link>
    </div>
  );
}
