import Link from "next/link";
import NavActions from "@/components/NavActions";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-lg font-bold tracking-tight">
            Mini Store
          </Link>
          <Link href="/products" className="text-sm text-gray-600 hover:text-gray-900">
            Shop
          </Link>
        </div>
        <NavActions />
      </nav>
    </header>
  );
}
