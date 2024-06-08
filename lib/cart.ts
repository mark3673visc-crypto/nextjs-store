import "server-only";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import type { CartLine } from "@/lib/cart-types";

export type { CartLine };

export const CART_COOKIE = "guest_cart";

export type CookieLine = { productId: string; quantity: number };

export async function readGuestCart(): Promise<CookieLine[]> {
  const store = cookies();
  const raw = store.get(CART_COOKIE)?.value;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (l): l is CookieLine =>
        typeof l?.productId === "string" && Number.isInteger(l?.quantity) && l.quantity > 0,
    );
  } catch {
    return [];
  }
}

export async function writeGuestCart(lines: CookieLine[]) {
  const store = cookies();
  store.set(CART_COOKIE, JSON.stringify(lines), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearGuestCart() {
  const store = cookies();
  store.delete(CART_COOKIE);
}

const productSelect = {
  id: true,
  name: true,
  slug: true,
  image: true,
  priceCents: true,
  stock: true,
} as const;

export async function getCart(): Promise<CartLine[]> {
  const session = await auth();
  const userId = session?.user?.id;

  if (userId) {
    const items = await db.cartItem.findMany({
      where: { userId },
      include: { product: { select: productSelect } },
      orderBy: { createdAt: "asc" },
    });
    return items.map(({ product, quantity }) => ({
      productId: product.id,
      quantity,
      name: product.name,
      slug: product.slug,
      image: product.image,
      priceCents: product.priceCents,
      stock: product.stock,
    }));
  }

  const lines = await readGuestCart();
  if (lines.length === 0) return [];
  const products = await db.product.findMany({
    where: { id: { in: lines.map((l) => l.productId) } },
    select: productSelect,
  });
  return lines.flatMap((line) => {
    const p = products.find((x) => x.id === line.productId);
    if (!p) return [];
    return [
      {
        productId: p.id,
        quantity: line.quantity,
        name: p.name,
        slug: p.slug,
        image: p.image,
        priceCents: p.priceCents,
        stock: p.stock,
      },
    ];
  });
}

export async function getCartCount() {
  const lines = await getCart();
  return lines.reduce((sum, l) => sum + l.quantity, 0);
}

export async function mergeGuestCart(userId: string) {
  const lines = await readGuestCart();
  if (lines.length === 0) return;
  for (const line of lines) {
    const exists = await db.product.findUnique({ where: { id: line.productId }, select: { id: true } });
    if (!exists) continue;
    await db.cartItem.upsert({
      where: { userId_productId: { userId, productId: line.productId } },
      create: { userId, productId: line.productId, quantity: line.quantity },
      update: { quantity: { increment: line.quantity } },
    });
  }
  await clearGuestCart();
}
