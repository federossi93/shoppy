import Link from "next/link";
import { getCart } from "@/lib/cart";
import { updateCartItem, removeCartItem } from "@/app/actions/cart";

export default async function Cart() {
  const { items, total } = await getCart();

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16 text-center">
        <h1 className="font-display text-3xl font-light text-ink">
          Il tuo carrello è vuoto
        </h1>
        <Link
          href="/"
          className="mt-6 inline-block rounded-full bg-accent px-6 py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-paper transition-colors hover:bg-ink"
        >
          Continua lo shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="mb-8 font-display text-3xl font-light text-ink">Carrello</h1>

      <ul className="divide-y divide-ink/10">
        {items.map((item) => (
          <li key={item.productId} className="flex items-center gap-4 py-5">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-paper">
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              ) : null}
            </div>

            <div className="flex-1">
              <p className="font-display text-lg font-light text-ink">
                {item.name}
              </p>
              <p className="text-sm text-muted">€ {item.price.toFixed(2)}</p>
            </div>

            <div className="flex items-center gap-2">
              <form action={updateCartItem}>
                <input type="hidden" name="productId" value={item.productId} />
                <input type="hidden" name="quantity" value={item.quantity - 1} />
                <button
                  className="h-8 w-8 rounded-full border border-ink/20 text-ink transition-colors hover:border-accent"
                  aria-label="Diminuisci"
                >
                  −
                </button>
              </form>
              <span className="w-8 text-center text-ink">{item.quantity}</span>
              <form action={updateCartItem}>
                <input type="hidden" name="productId" value={item.productId} />
                <input type="hidden" name="quantity" value={item.quantity + 1} />
                <button
                  disabled={item.quantity >= item.stock}
                  className="h-8 w-8 rounded-full border border-ink/20 text-ink transition-colors hover:border-accent disabled:opacity-40"
                  aria-label="Aumenta"
                >
                  +
                </button>
              </form>
            </div>

            <p className="w-24 text-right text-ink">
              € {item.subtotal.toFixed(2)}
            </p>

            <form action={removeCartItem}>
              <input type="hidden" name="productId" value={item.productId} />
              <button
                className="text-xs uppercase tracking-[0.15em] text-muted transition-colors hover:text-accent"
                aria-label="Rimuovi"
              >
                Rimuovi
              </button>
            </form>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex items-center justify-between border-t border-ink/10 pt-6">
        <span className="text-sm uppercase tracking-[0.2em] text-muted">
          Totale
        </span>
        <span className="font-display text-2xl font-light text-ink">
          € {total.toFixed(2)}
        </span>
      </div>
    </main>
  );
}
