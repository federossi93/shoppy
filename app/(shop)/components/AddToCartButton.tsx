"use client";

import { useActionState } from "react";
import { addToCart } from "@/app/actions/cart";
import { getStockStatus } from "@/lib/availability";

export default function AddToCartButton({
  productId,
  stock,
}: {
  productId: number;
  stock: number;
}) {
  const { available } = getStockStatus(stock);
  const [state, formAction, pending] = useActionState(addToCart, undefined);

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="quantity" value={1} />
      <button
        type="submit"
        disabled={!available || pending}
        className="w-full rounded-full bg-accent py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-paper transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-40"
      >
        {!available ? "Esaurito" : pending ? "Aggiungo…" : "Aggiungi al carrello"}
      </button>
      {state?.error && <p className="text-xs text-accent">{state.error}</p>}
      {state?.ok && <p className="text-xs text-muted">Aggiunto al carrello ✓</p>}
    </form>
  );
}
