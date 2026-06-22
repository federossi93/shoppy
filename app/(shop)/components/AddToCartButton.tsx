import { getStockStatus } from "@/lib/availability";

// bottone solo UI: la logica del carrello arriverà in una feature dedicata
export default function AddToCartButton({ stock }: { stock: number }) {
  const { available } = getStockStatus(stock);

  return (
    <button
      type="button"
      disabled={!available}
      className="w-full rounded-full bg-accent py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-paper transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-40"
    >
      {available ? "Aggiungi al carrello" : "Esaurito"}
    </button>
  );
}
