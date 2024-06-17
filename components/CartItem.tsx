"use client";

import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { CartLine } from "@/lib/cart-types";

type Props = {
  item: CartLine;
  onQuantityChange: (quantity: number) => void;
};

export default function CartItem({ item, onQuantityChange }: Props) {
  return (
    <li className="flex gap-4 py-5">
      <Link href={`/products/${item.slug}`} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md bg-gray-100">
        <Image src={item.image} alt={item.name} fill sizes="96px" className="object-cover" />
      </Link>
      <div className="flex flex-1 flex-col justify-between">
        <div className="flex justify-between gap-4">
          <Link href={`/products/${item.slug}`} className="font-medium hover:underline">
            {item.name}
          </Link>
          <p className="font-semibold">{formatPrice(item.priceCents * item.quantity)}</p>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <div className="flex items-center rounded-md border border-gray-300">
            <button
              aria-label="Decrease quantity"
              className="px-3 py-1 hover:bg-gray-50"
              onClick={() => onQuantityChange(item.quantity - 1)}
            >
              −
            </button>
            <span className="w-8 text-center tabular-nums">{item.quantity}</span>
            <button
              aria-label="Increase quantity"
              className="px-3 py-1 hover:bg-gray-50 disabled:opacity-40"
              disabled={item.quantity >= item.stock}
              onClick={() => onQuantityChange(item.quantity + 1)}
            >
              +
            </button>
          </div>
          <span className="text-gray-500">{formatPrice(item.priceCents)} each</span>
          <button className="ml-auto text-red-600 hover:underline" onClick={() => onQuantityChange(0)}>
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
