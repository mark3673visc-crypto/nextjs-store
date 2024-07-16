import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Your orders" };

type SearchParams = { placed?: string };

export default async function OrdersPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser("/orders");
  const { placed } = searchParams;

  const orders = await db.order.findMany({
    where: { userId: user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Your orders</h1>
      {placed && (
        <p className="rounded-md bg-green-50 p-4 text-sm text-green-800">
          Thanks! Your order was placed. (This was a mock checkout — no money changed hands.)
        </p>
      )}
      {orders.length === 0 ? (
        <p className="text-gray-500">
          No orders yet.{" "}
          <Link href="/products" className="underline">
            Start shopping
          </Link>
        </p>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li
              key={order.id}
              className={`rounded-lg border p-5 ${order.id === placed ? "border-green-500" : "border-gray-200"}`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="font-medium">Order #{order.id.slice(-8).toUpperCase()}</p>
                  <p className="text-sm text-gray-500">
                    {order.createdAt.toLocaleDateString("en-US", { dateStyle: "medium" })} · {order.status}
                  </p>
                </div>
                <p className="font-semibold">{formatPrice(order.totalCents)}</p>
              </div>
              <ul className="mt-3 text-sm text-gray-600">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span>{formatPrice(item.priceCents * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-gray-400">
                Ship to {order.shipName}, {order.shipAddress}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
