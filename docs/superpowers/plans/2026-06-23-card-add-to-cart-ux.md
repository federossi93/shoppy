# UX add-to-cart sulle card — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sulle card prodotto, il bottone "Aggiungi al carrello" si trasforma in uno stepper di quantità ottimistico e compare un badge "Nel carrello" quando il prodotto è nel carrello.

**Architecture:** La quantità nel carrello arriva dal server (`getCart()`) e viene passata alle card. Il bottone diventa un Client Component che usa `useOptimistic` per aggiornare il numero all'istante mentre una Server Action (`setCartQuantity`) persiste in sottofondo.

**Tech Stack:** Next.js 16.2.9 (Server Actions), React 19 (`useOptimistic`, `useTransition`), lucide-react, Tailwind.

## Global Constraints

- Le mutazioni si fanno con Server Actions (`'use server'`); la UI si rinfresca con `revalidatePath(...)` da `next/cache`.
- Le Server Actions vivono in `app/actions/`.
- Commenti in italiano, come nel resto del progetto.
- Si riusa il servizio `lib/cart.ts` esistente (`getCart`, `updateItem`); nessuna modifica al servizio.
- Testo del badge: esattamente "Nel carrello".
- A quantità 0 l'articolo viene rimosso (lo gestisce già `updateItem` via `setLine`).
- Il componente `AddToCartButton` è usato sia in home che nella pagina di dettaglio: entrambe devono passare `quantityInCart`.

---

### Task 1: Server Action `setCartQuantity`

**Files:**
- Modify: `app/actions/cart.ts`

**Interfaces:**
- Consumes: `updateItem` da `@/lib/cart` (già importato nel file); `revalidatePath` da `next/cache` (già importato).
- Produces: `setCartQuantity(productId: number, quantity: number): Promise<void>` — action programmatica (chiamata da onClick con argomenti, non FormData). Imposta la quantità assoluta del prodotto nel carrello; `quantity <= 0` rimuove.

- [ ] **Step 1: Aggiungere la action**

In coda a `app/actions/cart.ts`, dopo `removeCartItem`, aggiungere:

```ts
// imposta la quantità assoluta di un prodotto (usata dallo stepper ottimistico
// delle card). quantity <= 0 → updateItem rimuove la riga.
export async function setCartQuantity(
  productId: number,
  quantity: number,
): Promise<void> {
  if (!Number.isInteger(productId) || productId <= 0) return;

  await updateItem(productId, Number.isInteger(quantity) ? quantity : 0);
  revalidatePath("/cart");
  revalidatePath("/", "layout");
}
```

- [ ] **Step 2: Verificare la compilazione**

Run: `npx tsc --noEmit`
Expected: nessun errore.

- [ ] **Step 3: Commit**

```bash
git add app/actions/cart.ts
git commit -m "feat(carrello): action setCartQuantity per lo stepper delle card"
```

---

### Task 2: Stepper ottimistico + badge sulle card

**Files:**
- Modify: `app/(shop)/components/AddToCartButton.tsx` (riscrittura completa)
- Modify: `app/(shop)/components/ProductCard.tsx` (nuova prop + badge)
- Modify: `app/(shop)/(home)/page.tsx` (fetch carrello + passa quantità)
- Modify: `app/(shop)/prodotti/[id]/page.tsx` (fetch quantità + passa al bottone)

**Interfaces:**
- Consumes: `setCartQuantity` da `@/app/actions/cart` (Task 1); `getCart` da `@/lib/cart`; `getStockStatus` da `@/lib/availability`; `ShoppingBag` da `lucide-react`.
- Produces:
  - `AddToCartButton` con props `{ productId: number; stock: number; quantityInCart: number }`.
  - `ProductCard` con props `{ product: Product; quantityInCart: number }`.

- [ ] **Step 1: Riscrivere `AddToCartButton` come stepper ottimistico**

Sostituire l'intero contenuto di `app/(shop)/components/AddToCartButton.tsx`:

```tsx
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
```

- [ ] **Step 2: Aggiungere prop e badge a `ProductCard`**

In `app/(shop)/components/ProductCard.tsx`:

1. Aggiungere l'import di `ShoppingBag` in cima (dopo gli import esistenti):

```tsx
import { ShoppingBag } from "lucide-react";
```

2. Cambiare la firma del componente da:

```tsx
export default function ProductCard({ product }: { product: Product }) {
```

a:

```tsx
export default function ProductCard({
  product,
  quantityInCart,
}: {
  product: Product;
  quantityInCart: number;
}) {
```

3. Sostituire il contenitore immagine. Da:

```tsx
        <div className="aspect-square overflow-hidden bg-paper">
          {product.image ? (
```

a (aggiunge `relative` e il badge in alto a destra):

```tsx
        <div className="relative aspect-square overflow-hidden bg-paper">
          {quantityInCart > 0 && (
            <span className="absolute right-2 top-2 z-10 flex items-center gap-1 rounded-full bg-ink/85 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.1em] text-paper backdrop-blur">
              <ShoppingBag size={12} strokeWidth={2} />
              Nel carrello
            </span>
          )}
          {product.image ? (
```

4. Aggiornare l'uso di `AddToCartButton`. Da:

```tsx
          <AddToCartButton productId={product.id} stock={product.stock} />
```

a:

```tsx
          <AddToCartButton
            productId={product.id}
            stock={product.stock}
            quantityInCart={quantityInCart}
          />
```

- [ ] **Step 3: Passare la quantità dalla home**

Sostituire l'intero contenuto di `app/(shop)/(home)/page.tsx`:

```tsx
import { getProducts } from "@/lib/products";
import { getCart } from "@/lib/cart";
import ProductCard from "../components/ProductCard";

export default async function Home() {
  const [products, cart] = await Promise.all([getProducts(), getCart()]);
  // mappa productId → quantità nel carrello, per dare a ogni card il suo stato
  const quantities = new Map(cart.items.map((i) => [i.productId, i.quantity]));

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="mb-8 font-display text-3xl font-light text-ink">
        I nostri prodotti
      </h1>

      {products.length === 0 ? (
        <p className="text-muted">Nessun prodotto disponibile al momento.</p>
      ) : (
        <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              quantityInCart={quantities.get(product.id) ?? 0}
            />
          ))}
        </div>
      )}
    </main>
  );
}
```

- [ ] **Step 4: Passare la quantità dalla pagina di dettaglio**

In `app/(shop)/prodotti/[id]/page.tsx`:

1. Aggiungere l'import di `getCart` in cima (dopo `getProductById`):

```tsx
import { getCart } from "@/lib/cart";
```

2. Dopo il blocco `if (!product) { notFound(); }`, aggiungere il calcolo della quantità:

```tsx
  const cart = await getCart();
  const quantityInCart =
    cart.items.find((i) => i.productId === product.id)?.quantity ?? 0;
```

3. Aggiornare l'uso di `AddToCartButton`. Da:

```tsx
          <AddToCartButton productId={product.id} stock={product.stock} />
```

a:

```tsx
          <AddToCartButton
            productId={product.id}
            stock={product.stock}
            quantityInCart={quantityInCart}
          />
```

- [ ] **Step 5: Verificare la compilazione**

Run: `npx tsc --noEmit`
Expected: nessun errore (tutti e tre i chiamanti passano `quantityInCart`).

- [ ] **Step 6: Build di verifica**

Run: `npm run build`
Expected: `✓ Compiled successfully`, tutte le route compilate senza errori.

- [ ] **Step 7: Verifica manuale**

Con il dev server attivo (`npm run dev`), apri `http://localhost:3000`:
- Un prodotto non nel carrello mostra "Aggiungi al carrello".
- Click → il bottone diventa subito "Aggiunto al carrello" con stepper a `1`, e compare il badge "Nel carrello" in alto a destra sulla card.
- `+` aumenta il numero all'istante; si blocca al raggiungimento dello stock.
- `−` diminuisce; a `1` → `−` riporta al bottone "Aggiungi" e il badge sparisce.
- Ricaricando la pagina, i prodotti già nel carrello mostrano subito stepper + badge (stato dal server).
- Il badge conteggio nell'header resta coerente con le quantità.

- [ ] **Step 8: Commit**

```bash
git add "app/(shop)/components/AddToCartButton.tsx" "app/(shop)/components/ProductCard.tsx" "app/(shop)/(home)/page.tsx" "app/(shop)/prodotti/[id]/page.tsx"
git commit -m "feat(carrello): stepper ottimistico e badge 'Nel carrello' sulle card"
```

---

## Note finali

- **Fuori scope** (come da spec): campo input per digitare la quantità; badge sincronizzato in modo ottimistico con lo stepper (al primo 0→1 il badge compare al revalidate, ~200ms dopo lo stepper — sfasamento minimo accettabile).
