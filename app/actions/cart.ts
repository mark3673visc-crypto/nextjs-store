"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { getCartCount, readGuestCart, writeGuestCart } from "@/lib/cart";
import { cartItemSchema } from "@/lib/validation";

async function setQuantity(productId: string, quantity: number, mode: "set" | "add") {
  const product = await db.product.findUnique({ where: { id: productId }, select: { stock: true } });
  if (!product) throw new Error("Product not found");

  const session = await auth();
  const userId = session?.user?.id;

  if (userId) {
    const existing = await db.cartItem.findUnique({
      where: { userId_productId: { userId, productId } },
    });
    const next = Math.min(mode === "add" ? (existing?.quantity ?? 0) + quantity : quantity, product.stock);
    if (next <= 0) {
      if (existing) await db.cartItem.delete({ where: { id: existing.id } });
    } else {
      await db.cartItem.upsert({
        where: { userId_productId: { userId, productId } },
        create: { userId, productId, quantity: next },
        update: { quantity: next },
      });
    }
  } else {
    const lines = await readGuestCart();
    const existing = lines.find((l) => l.productId === productId);
    const next = Math.min(mode === "add" ? (existing?.quantity ?? 0) + quantity : quantity, product.stock);
    const others = lines.filter((l) => l.productId !== productId);
    await writeGuestCart(next > 0 ? [...others, { productId, quantity: next }] : others);
  }

  revalidatePath("/cart");
  revalidatePath("/checkout");
}

export async function addToCart(productId: string, quantity = 1) {
  const data = cartItemSchema.parse({ productId, quantity });
  await setQuantity(data.productId, Math.max(1, data.quantity), "add");
  return { count: await getCartCount() };
}

export async function updateCartQuantity(productId: string, quantity: number) {
  const data = cartItemSchema.parse({ productId, quantity });
  await setQuantity(data.productId, data.quantity, "set");
}
