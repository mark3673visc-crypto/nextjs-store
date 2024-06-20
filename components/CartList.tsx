"use client";

import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import CartItem from "@/components/CartItem";
import { notifyCartChanged } from "@/components/NavActions";
import { updateCartQuantity } from "@/app/actions/cart";
import { formatPrice } from "@/lib/format";
import type { CartLine } from "@/lib/cart-types";

type Update = { productId: string; quantity: number };

export default function CartList({ items }: { items: CartLine[] }) {
  const [, startTransition] = useTransition();
  const [optimisticItems, applyUpdate] = useOptimistic(items, (state: CartLine[], update: Update) =>
    update.quantity <= 0
      ? state.filter((i) => i.productId !== update.productId)
      : state.map((i) => (i.productId === update.productId ? { ...i, quantity: update.quantity } : i)),
  );

  function changeQuantity(productId: string, quantity: number) {
    startTransition(async () => {
      applyUpdate({ productId, quantity });
      await updateCartQuantity(productId, quantity);
      notifyCartChanged();
    });
  }

  const subtotal = optimisticItems.reduce((sum, i) => sum + i.priceCents * i.quantity, 0);

  if (optimisticItems.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-gray-500">Your cart is empty.</p>
        <Link href="/products" className="btn mt-4">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-3">
      <ul className="divide-y divide-gray-200 lg:col-span-2">
        {optimisticItems.map((item) => (
          <CartItem
            key={item.productId}
            item={item}
            onQuantityChange={(q) => changeQuantity(item.productId, q)}
          />
        ))}
      </ul>
      <aside className="h-fit rounded-lg bg-gray-50 p-6">
        <h2 className="text-lg font-semibold">Summary</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd className="font-semibold">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between text-gray-500">
            <dt>Shipping</dt>
            <dd>Free</dd>
          </div>
        </dl>
        <Link href="/checkout" className="btn mt-6 w-full">
          Checkout
        </Link>
      </aside>
    </div>
  );
}
