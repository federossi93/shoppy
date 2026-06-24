# Cart Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ridisegnare la pagina carrello con layout a due colonne (lista articoli + pannello riepilogo sticky) e aggiungere una pagina checkout placeholder.

**Architecture:** Riscrittura puramente UI di `cart/page.tsx` — nessuna nuova logica server, le server actions esistenti (`updateCartItem`, `removeCartItem`) restano invariate. Si aggiunge `checkout/page.tsx` come pagina statica placeholder.

**Tech Stack:** Next.js 16 App Router, Tailwind CSS v4, React Server Components.

## Global Constraints

- Font display: `font-display` (Fraunces), font body: default sans (Hanken)
- Palette: `text-ink`, `text-muted`, `text-paper`, `bg-card`, `bg-accent`, `bg-white`, `border-ink/10`, `border-ink/20`
- Bottoni pill: `rounded-full`
- Contenitore pagina: `mx-auto max-w-6xl px-6 py-10`
- Thumbnail immagini: `bg-white p-2 rounded-xl object-contain` (pattern stabilito in sessione)
- Nessun pagamento reale — checkout è placeholder

---

### Task 1: Redesign `cart/page.tsx` — layout a due colonne

**Files:**
- Modify: `app/(shop)/cart/page.tsx`

**Interfaces:**
- Consumes: `getCart()` → `{ items: CartItem[], total: number }` (invariato)
- Consumes: `updateCartItem`, `removeCartItem` server actions (invariate)
- Produces: route `/cart` con layout grid a due colonne

> Nota: questo task è pura UI — nessun test automatico possibile. La verifica è visiva nel browser.

- [ ] **Step 1: Riscrivere `cart/page.tsx`**

Sostituire il contenuto completo del file con:

```tsx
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

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="mb-8 font-display text-3xl font-light text-ink">
        Carrello
      </h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_300px]">
        {/* Lista articoli */}
        <ul className="divide-y divide-ink/10">
          {items.map((item) => (
            <li key={item.productId} className="flex items-center gap-4 py-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-2">
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-auto max-w-full object-contain"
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

          <Link
            href="/checkout"
            className="mt-6 block w-full rounded-full bg-accent py-2.5 text-center text-xs font-medium uppercase tracking-[0.15em] text-paper transition-colors hover:bg-ink"
          >
            Procedi all&apos;ordine
          </Link>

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
```

- [ ] **Step 2: Verifica visiva**

Aprire `http://localhost:3000/cart` con articoli nel carrello e verificare:
- Layout a due colonne su desktop (`lg:`)
- Colonna singola su mobile (< 1024px)
- Pannello destra rimane visibile durante lo scroll (sticky)
- Conteggio articoli corretto (somma delle quantità)
- Stepper e rimozione funzionano ancora

- [ ] **Step 3: Commit**

```bash
git add app/(shop)/cart/page.tsx
git commit -m "feat: redesign carrello con layout a due colonne e pannello riepilogo sticky"
```

---

### Task 2: Creare `checkout/page.tsx` — pagina placeholder

**Files:**
- Create: `app/(shop)/checkout/page.tsx`

**Interfaces:**
- Consumes: nulla
- Produces: route `/checkout` raggiungibile dal bottone "Procedi all'ordine"

- [ ] **Step 1: Creare il file**

```tsx
import Link from "next/link";

export default function Checkout() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 text-center">
      <h1 className="font-display text-3xl font-light text-ink">Checkout</h1>
      <p className="mt-4 text-muted">Funzionalità in arrivo.</p>
      <Link
        href="/cart"
        className="mt-8 inline-block text-sm text-muted transition-colors hover:text-accent"
      >
        ← Torna al carrello
      </Link>
    </main>
  );
}
```

- [ ] **Step 2: Verifica visiva**

Cliccare "Procedi all'ordine" dal carrello e verificare che:
- La pagina `/checkout` si apra senza errori
- Il link "← Torna al carrello" riporti a `/cart`

- [ ] **Step 3: Commit**

```bash
git add app/(shop)/checkout/page.tsx
git commit -m "feat: pagina checkout placeholder"
```