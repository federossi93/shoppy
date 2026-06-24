import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { getCart } from "@/lib/cart";

// Server Component: legge il carrello e mostra il numero totale di articoli.
// Si aggiorna perché le action chiamano revalidatePath("/", "layout").
export default async function CartBadge() {
  const { items } = await getCart();
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <Link
      href="/cart"
      aria-label="Carrello"
      className="relative text-paper transition-colors hover:text-accent"
    >
      <ShoppingBag size={22} strokeWidth={1.6} />
      {count > 0 && (
        <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-medium text-paper">
          {count}
        </span>
      )}
    </Link>
  );
}
