"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { checkoutSchema, type FormState } from "@/lib/validation";

export async function placeOrder(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/signin?callbackUrl=/checkout");

  const parsed = checkoutSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  let orderId: string;
  try {
    orderId = await db.$transaction(async (tx) => {
      const items = await tx.cartItem.findMany({ where: { userId }, include: { product: true } });
      if (items.length === 0) throw new CheckoutError("Your cart is empty.");

      for (const item of items) {
        if (item.quantity > item.product.stock) {
          throw new CheckoutError(`Only ${item.product.stock} of "${item.product.name}" left in stock.`);
        }
      }

      const totalCents = items.reduce((sum, i) => sum + i.quantity * i.product.priceCents, 0);
      const order = await tx.order.create({
        data: {
          userId,
          totalCents,
          shipName: parsed.data.name,
          shipAddress: parsed.data.address,
          items: {
            create: items.map((i) => ({
              productId: i.productId,
              name: i.product.name,
              priceCents: i.product.priceCents,
              quantity: i.quantity,
            })),
          },
        },
      });

      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }
      await tx.cartItem.deleteMany({ where: { userId } });
      return order.id;
    });
  } catch (error) {
    if (error instanceof CheckoutError) return { error: error.message };
    throw error;
  }

  revalidatePath("/cart");
  revalidatePath("/orders");
  revalidatePath("/products", "layout");
  redirect(`/orders?placed=${orderId}`);
}

class CheckoutError extends Error {}
