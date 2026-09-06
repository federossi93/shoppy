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
        className="min-h-11 w-full rounded-full bg-ink px-5 py-3 text-[10px] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
      >
        {available ? "Aggiungi al carrello" : "Esaurito"}
      </button>
    );
  }

  // già nel carrello → stepper compatto, stessa altezza del bottone
  return (
    <div className="flex min-h-11 w-full items-center justify-between rounded-full bg-accent px-2 text-paper">
      <button
        type="button"
        aria-label="Diminuisci quantità"
        onClick={() => changeTo(optimisticQty - 1)}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-paper/15 text-base leading-none transition-colors hover:bg-paper/30"
      >
        −
      </button>
      <span className="text-sm font-medium tabular-nums">
        {optimisticQty}
      </span>
      <button
        type="button"
        aria-label="Aumenta quantità"
        disabled={optimisticQty >= stock}
        onClick={() => changeTo(optimisticQty + 1)}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-paper/15 text-base leading-none transition-colors hover:bg-paper/30 disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
}
