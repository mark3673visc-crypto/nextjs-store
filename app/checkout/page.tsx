import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import CheckoutForm from "@/components/CheckoutForm";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const items = await getCart();

  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-gray-500">Your cart is empty.</p>
        <Link href="/products" className="btn mt-4">
          Browse products
        </Link>
      </div>
    );
  }

  const total = items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0);

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <section>
        <h1 className="mb-6 text-2xl font-semibold">Checkout</h1>
        <CheckoutForm defaultName={user.name ?? ""} />
      </section>
      <aside className="h-fit rounded-lg bg-gray-50 p-6">
        <h2 className="text-lg font-semibold">Order summary</h2>
        <ul className="mt-4 divide-y divide-gray-200 text-sm">
          {items.map((i) => (
            <li key={i.productId} className="flex justify-between py-2">
              <span>
                {i.name} × {i.quantity}
              </span>
              <span>{formatPrice(i.priceCents * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between border-t border-gray-200 pt-4 font-semibold">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </div>
      </aside>
    </div>
  );
}
