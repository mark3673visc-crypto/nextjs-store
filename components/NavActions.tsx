"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getNavState, type NavState } from "@/app/actions/nav";
import { signOutAction } from "@/app/actions/auth";

export const CART_CHANGED_EVENT = "cart:changed";

export default function NavActions() {
  const pathname = usePathname();
  const [state, setState] = useState<NavState | null>(null);

  useEffect(() => {
    let active = true;
    const refresh = () => getNavState().then((s) => active && setState(s));
    refresh();
    window.addEventListener(CART_CHANGED_EVENT, refresh);
    return () => {
      active = false;
      window.removeEventListener(CART_CHANGED_EVENT, refresh);
    };
  }, [pathname]);

  return (
    <div className="flex items-center gap-4 text-sm">
      {state?.user?.role === "ADMIN" && (
        <Link href="/admin" className="text-gray-600 hover:text-gray-900">
          Admin
        </Link>
      )}
      {state?.user ? (
        <>
          <Link href="/orders" className="text-gray-600 hover:text-gray-900">
            Orders
          </Link>
          <span className="hidden text-gray-400 sm:inline">{state.user.name ?? state.user.email}</span>
          <form action={signOutAction}>
            <button type="submit" className="text-gray-600 hover:text-gray-900">
              Sign out
            </button>
          </form>
        </>
      ) : (
        <Link href="/signin" className="text-gray-600 hover:text-gray-900">
          Sign in
        </Link>
      )}
      <Link href="/cart" className="relative rounded-md border border-gray-300 px-3 py-1.5 hover:bg-gray-50">
        Cart
        {!!state?.cartCount && (
          <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-gray-900 px-1 text-xs text-white">
            {state.cartCount}
          </span>
        )}
      </Link>
    </div>
  );
}

export function notifyCartChanged() {
  window.dispatchEvent(new Event(CART_CHANGED_EVENT));
}
