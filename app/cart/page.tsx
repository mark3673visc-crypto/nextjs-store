import type { Metadata } from "next";
import { getCart } from "@/lib/cart";
import CartList from "@/components/CartList";

export const metadata: Metadata = { title: "Cart" };

export default async function CartPage() {
  const items = await getCart();
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Your cart</h1>
      <CartList items={items} />
    </div>
  );
}
