"use server";

import { auth } from "@/lib/auth";
import { getCartCount } from "@/lib/cart";

export type NavState = {
  user: { name: string | null; email: string | null; role: string } | null;
  cartCount: number;
};

export async function getNavState(): Promise<NavState> {
  const session = await auth();
  const user = session?.user
    ? { name: session.user.name ?? null, email: session.user.email ?? null, role: session.user.role }
    : null;
  return { user, cartCount: await getCartCount() };
}
