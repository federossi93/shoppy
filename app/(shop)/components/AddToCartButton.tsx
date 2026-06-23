"use client";

import { useOptimistic, useTransition } from "react";
import { setCartQuantity } from "@/app/actions/cart";
import { getStockStatus } from "@/lib/availability";

export default function AddToCartButton({
  productId,
  stock,
  quantityInCart,
}: {
  productId: number;
  stock: number;
  quantityInCart: number;
}) {
  const { available } = getStockStatus(stock);
  // quantità ottimistica: aggiornata subito a schermo, mentre la action gira
  const [optimisticQty, setOptimisticQty] = useOptimistic(quantityInCart);
  const [, startTransition] = useTransition();

  function changeTo(qty: number) {
    startTransition(async () => {
      setOptimisticQty(qty); // aggiornamento immediato (rollback automatico su errore)
      await setCartQuantity(productId, qty);
    });
  }

  // prodotto non nel carrello → bottone classico
  if (optimisticQty <= 0) {
    return (
      <button
        type="button"
        disabled={!available}
        onClick={() => changeTo(1)}
        className="w-full rounded-full bg-accent py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-paper transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-40"
      >
        {available ? "Aggiungi al carrello" : "Esaurito"}
      </button>
    );
  }

  // già nel carrello → etichetta + stepper
  return (
    <div className="flex items-center justify-between gap-2 rounded-full bg-accent py-1.5 pl-4 pr-1.5 text-paper">
      <span className="text-xs font-medium uppercase tracking-[0.15em]">
        Aggiunto al carrello
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Diminuisci quantità"
          onClick={() => changeTo(optimisticQty - 1)}
          className="flex h-7 w-7 items-center justify-center rounded-full bg-paper/20 text-base leading-none transition-colors hover:bg-paper/30"
        >
          −
        </button>
        <span className="w-6 text-center text-sm font-medium tabular-nums">
          {optimisticQty}
        </span>
        <button
          type="button"
          aria-label="Aumenta quantità"
          disabled={optimisticQty >= stock}
          onClick={() => changeTo(optimisticQty + 1)}
          className="flex h-7 w-7 items-center justify-center rounded-full bg-paper/20 text-base leading-none transition-colors hover:bg-paper/30 disabled:opacity-40"
        >
          +
        </button>
      </div>
    </div>
  );
}
