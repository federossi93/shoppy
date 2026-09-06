import Link from "next/link";
import { Trash2 } from "lucide-react";
import { getCart } from "@/lib/cart";
import { updateCartItem, removeCartItem } from "@/app/actions/cart";
import { createCheckoutSession } from "@/app/actions/checkout";

export default async function Cart({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const [{ checkout }, { items, total }] = await Promise.all([
    searchParams,
    getCart(),
  ]);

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

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="mb-8 font-display text-3xl font-light text-ink">
        Carrello
      </h1>

      {checkout === "unavailable" && (
        <p
          role="alert"
          className="mb-6 rounded-2xl border border-accent/30 bg-accent/5 px-5 py-4 text-sm text-ink"
        >
          Il pagamento è temporaneamente non disponibile. Il tuo carrello è al sicuro.
          {process.env.NODE_ENV === "development" && (
            <span className="block text-muted">
              Per provarlo in locale, configura STRIPE_SECRET_KEY nel file .env.local.
            </span>
          )}
        </p>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_300px]">
        {/* Lista articoli */}
        <ul className="divide-y divide-ink/10">
          {items.map((item) => (
            <li key={item.productId} className="flex items-center gap-4 py-5">
              <Link href={`/prodotti/${item.productId}`} className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-2">
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-auto max-w-full object-contain"
                  />
                ) : null}
              </Link>

              <div className="flex-1">
                <Link href={`/prodotti/${item.productId}`} className="font-display text-lg font-light text-ink transition-colors hover:text-accent">
                  {item.name}
                </Link>
                <p className="text-sm text-muted">€ {item.price.toFixed(2)}</p>
              </div>

              <div className="flex items-center gap-2">
                {item.quantity === 1 ? (
                  <form action={removeCartItem}>
                    <input type="hidden" name="productId" value={item.productId} />
                    <button
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/20 text-muted transition-colors hover:border-accent hover:text-accent"
                      aria-label="Rimuovi articolo"
                    >
                      <Trash2 size={14} />
                    </button>
                  </form>
                ) : (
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
                )}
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

        {/* Pannello riepilogo sticky */}
        <div className="sticky top-6 h-fit rounded-2xl border border-ink/20 bg-card p-6 shadow-md">
          <h2 className="font-display text-xl font-light text-ink">
            Riepilogo ordine
          </h2>
          <p className="mt-1 text-sm text-muted">
            {itemCount} {itemCount === 1 ? "articolo" : "articoli"} nel carrello
          </p>

          <div className="my-4 border-t border-ink/10" />

          <div className="flex items-center justify-between">
            <span className="text-sm uppercase tracking-[0.2em] text-muted">
              Totale
            </span>
            <span className="font-display text-2xl font-light text-ink">
              € {total.toFixed(2)}
            </span>
          </div>

          <form action={createCheckoutSession}>
            <button
              type="submit"
              className="mt-6 block w-full rounded-full bg-accent py-2.5 text-center text-xs font-medium uppercase tracking-[0.15em] text-paper transition-colors hover:bg-ink"
            >
              Procedi all&apos;ordine
            </button>
          </form>

          <Link
            href="/"
            className="mt-3 block text-center text-sm text-muted transition-colors hover:text-accent"
          >
            Continua lo shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
