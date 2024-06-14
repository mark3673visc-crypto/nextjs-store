"use client";

import { useOptimistic, useState, useTransition } from "react";
import { addToCart } from "@/app/actions/cart";
import { notifyCartChanged } from "@/components/NavActions";

export default function AddToCartButton({ productId, stock }: { productId: string; stock: number }) {
  const [isPending, startTransition] = useTransition();
  const [added, setAdded] = useState(0);
  const [optimisticAdded, addOptimistic] = useOptimistic(added, (count, n: number) => count + n);
  const [error, setError] = useState<string | null>(null);

  if (stock <= 0) {
    return (
      <button className="btn w-full" disabled>
        Out of stock
      </button>
    );
  }

  function handleClick() {
    setError(null);
    startTransition(async () => {
      addOptimistic(1);
      try {
        await addToCart(productId, 1);
        setAdded((n) => n + 1);
        notifyCartChanged();
      } catch {
        setError("Could not add to cart. Please try again.");
      }
    });
  }

  return (
    <div>
      <button onClick={handleClick} className="btn w-full" disabled={isPending}>
        {optimisticAdded > 0 ? `Added (${optimisticAdded}) — add another` : "Add to cart"}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
