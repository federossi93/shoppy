# Card prodotti + pagina prodotto dinamica — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Home con griglia di card prodotto (copertina, descrizione, prezzo, bottone carrello) e pagina prodotto a URL dinamico `/prodotti/[id]` con carosello immagini, disponibilità da stock e bottone carrello (solo UI).

**Architecture:** Nuova tabella `ProductImage` (relazione a `Product`, `image` resta copertina) + migrazione + seed di esempio. Helper puro `getStockStatus` (TDD). Componenti shop server-rendered (`ProductCard`, `AddToCartButton`) tranne `ImageCarousel` (client). Pagina dinamica server component con `getProductById` + `notFound()`.

**Tech Stack:** Next.js 16 (App Router, async `params`), React 19, Prisma 5 (SQLite), Vitest, Tailwind 4.

## Global Constraints

- **Prerequisito:** `prisma/schema.prisma` riga 1 ha un `3` spurio (`3// This is...`) da rimuovere; senza fix le migrazioni falliscono. Prisma 5 ignora `prisma.config.ts`, quindi `prisma migrate` funziona una volta tolto il `3`.
- **Modello dati:** `ProductImage { id, url, order (default 0), productId, product @relation(onDelete: Cascade) }`; su `Product` aggiungere `images ProductImage[]`. `image` resta la copertina. NON modificare altri campi.
- **Commit Prisma:** committare `prisma/schema.prisma` e `prisma/migrations`, **mai** `prisma/dev.db` (dato locale, non tracciato).
- **`getStockStatus(stock: number)`** ritorna ESATTAMENTE `{ available: true, label: "Disponibile" }` per `stock > 0`, altrimenti `{ available: false, label: "Esaurito" }`. Costruito test-first (TDD).
- **Componenti shop in `app/(shop)/components/`**: `ProductCard.tsx`, `AddToCartButton.tsx`, `ImageCarousel.tsx`.
- `AddToCartButton` è server-rendered (NIENTE `"use client"`), `disabled` se esaurito, **non funzionante** (nessun handler). `ImageCarousel` è l'UNICO client component.
- **Immagini con `<img>`** semplice (no `next/image`). Token Tailwind esistenti (`ink`, `accent`, `paper`, `card`, `muted`, `font-display`). Testi in italiano.
- **Next 16:** in una pagina dinamica `params` è `Promise<{ id: string }>`, va `await`-ato (confermato da `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/page.md`).
- **Verifica:** Vitest via `npm run test:run`. Type-check con `npx tsc --noEmit` (UN errore preesistente atteso e da ignorare: `prisma.config.ts` "Cannot find module 'prisma/config'"). Lint con `npm run lint`. La verifica funzionale UI è manuale (Task 6).

---

### Task 1: Fix schema + modello `ProductImage` + migrazione

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/<timestamp>_add_product_image/` (generata da Prisma)

**Interfaces:**
- Produces: tabella/relazione `ProductImage` e `Product.images`; il client Prisma rigenerato espone `prisma.productImage` e l'`include: { images: true }` su product.

- [ ] **Step 1: Rimuovere il `3` spurio dalla riga 1 di `prisma/schema.prisma`**

La riga 1 attuale è:
```
3// This is your Prisma schema file,
```
Deve diventare:
```
// This is your Prisma schema file,
```

- [ ] **Step 2: Aggiungere la relazione `images` al model `Product` e il nuovo model `ProductImage`**

Nel model `Product`, aggiungere la riga `images` (dopo `category`):
```prisma
model Product {
  id          Int       @id @default(autoincrement())
  name        String
  price       Float
  description String?
  image       String?
  stock       Int       @default(0)
  active      Boolean   @default(true)
  categoryId  Int?
  category    Category? @relation(fields: [categoryId], references: [id])
  images      ProductImage[]
}
```

In fondo al file, aggiungere:
```prisma
model ProductImage {
  id        Int     @id @default(autoincrement())
  url       String
  order     Int     @default(0)
  productId Int
  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)
}
```

- [ ] **Step 3: Validare lo schema**

Run: `npx prisma validate`
Expected: `The schema at prisma/schema.prisma is valid 🚀` (nessun errore P1012).

- [ ] **Step 4: Creare e applicare la migrazione**

Run: `npx prisma migrate dev --name add_product_image`
Expected: crea `prisma/migrations/<timestamp>_add_product_image/migration.sql`, applica al DB, rigenera il client. Output con "Your database is now in sync with your schema."

> Se Prisma segnala drift o propone un **reset** del database, FERMATI e segnala BLOCKED (non resettare: si perderebbero i dati). Non usare `--force`.

- [ ] **Step 5: Verifica typecheck**

Run: `npx tsc --noEmit`
Expected: solo l'errore preesistente noto in `prisma.config.ts`; nessun altro errore.

- [ ] **Step 6: Commit**

```bash
git add prisma/schema.prisma prisma/migrations
git commit -m "feat: modello ProductImage + migrazione (fix schema)"
```
(NON aggiungere `prisma/dev.db`.)

---

### Task 2: Seed immagini di galleria

**Files:**
- Create: `prisma/seed-images.mjs`

**Interfaces:**
- Consumes: `PrismaClient` da `@prisma/client`; tabella `ProductImage` (Task 1); prodotti esistenti per nome (`MacBook`, `Vaso in ceramica`, `Tostapane`).
- Produces: righe `ProductImage` per i prodotti esistenti (così il carosello ha contenuto).

- [ ] **Step 1: Creare lo script di seed**

Create `prisma/seed-images.mjs`:
```js
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// immagini extra (oltre alla copertina) per prodotto, by nome
const gallery = {
  MacBook: [
    "https://picsum.photos/seed/macbook-a/800/800",
    "https://picsum.photos/seed/macbook-b/800/800",
  ],
  "Vaso in ceramica": ["https://picsum.photos/seed/vaso-a/800/800"],
  Tostapane: [
    "https://picsum.photos/seed/tostapane-a/800/800",
    "https://picsum.photos/seed/tostapane-b/800/800",
  ],
};

async function main() {
  for (const [name, urls] of Object.entries(gallery)) {
    const product = await prisma.product.findFirst({ where: { name } });
    if (!product) {
      console.log(`(skip) prodotto non trovato: ${name}`);
      continue;
    }
    // idempotente: non duplica url già presenti per quel prodotto
    const existing = await prisma.productImage.findMany({
      where: { productId: product.id },
      select: { url: true },
    });
    const existingUrls = new Set(existing.map((i) => i.url));
    let order = existing.length;
    for (const url of urls) {
      if (existingUrls.has(url)) continue;
      await prisma.productImage.create({
        data: { url, order: order++, productId: product.id },
      });
      console.log(`+ immagine per ${name}: ${url}`);
    }
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
```

- [ ] **Step 2: Eseguire il seed**

Run: `node prisma/seed-images.mjs`
Expected: stampa righe `+ immagine per ...` (5 immagini la prima volta).

- [ ] **Step 3: Verificare i dati nel DB**

Run: `sqlite3 prisma/dev.db 'SELECT productId, "order", url FROM ProductImage ORDER BY productId, "order";'`
Expected: 5 righe (2 MacBook, 1 Vaso, 2 Tostapane) con gli URL picsum.

- [ ] **Step 4: Commit**

```bash
git add prisma/seed-images.mjs
git commit -m "chore: seed immagini di galleria di esempio"
```

---

### Task 3: Helper `getStockStatus` (TDD)

**Files:**
- Create: `lib/availability.ts`
- Create: `tests/lib/availability.test.ts`

**Interfaces:**
- Produces: `type StockStatus = { available: boolean; label: string }` e `getStockStatus(stock: number): StockStatus`. Consumato da `AddToCartButton`, `ProductCard` e la pagina prodotto.

- [ ] **Step 1: Scrivere il test (RED — la funzione non esiste ancora)**

Create `tests/lib/availability.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { getStockStatus } from "@/lib/availability";

describe("getStockStatus", () => {
  it("stock positivo → disponibile", () => {
    expect(getStockStatus(5)).toEqual({ available: true, label: "Disponibile" });
  });

  it("stock zero → esaurito", () => {
    expect(getStockStatus(0)).toEqual({ available: false, label: "Esaurito" });
  });

  it("stock negativo → esaurito", () => {
    expect(getStockStatus(-3)).toEqual({ available: false, label: "Esaurito" });
  });
});
```

- [ ] **Step 2: Eseguire i test e verificare che FALLISCANO**

Run: `npm run test:run`
Expected: FAIL — il file `tests/lib/availability.test.ts` non riesce a importare `getStockStatus` (modulo `@/lib/availability` inesistente). Questo è il "rosso" del TDD.

- [ ] **Step 3: Implementare il minimo per far passare i test**

Create `lib/availability.ts`:
```ts
export type StockStatus = {
  available: boolean;
  label: string;
};

// stato di disponibilità derivato dallo stock
export function getStockStatus(stock: number): StockStatus {
  if (stock > 0) {
    return { available: true, label: "Disponibile" };
  }
  return { available: false, label: "Esaurito" };
}
```

- [ ] **Step 4: Eseguire i test e verificare che PASSINO (verde)**

Run: `npm run test:run`
Expected: PASS — 17 test totali (14 validazioni + 3 availability).

- [ ] **Step 5: Commit**

```bash
git add lib/availability.ts tests/lib/availability.test.ts
git commit -m "feat: getStockStatus helper (TDD)"
```

---

### Task 4: Home con griglia di card

**Files:**
- Create: `app/(shop)/components/AddToCartButton.tsx`
- Create: `app/(shop)/components/ProductCard.tsx`
- Modify: `app/(shop)/(home)/page.tsx`

**Interfaces:**
- Consumes: `getStockStatus` da `@/lib/availability`; `getProducts` da `@/lib/products` (ritorna prodotti attivi con `id, name, price, description, image, stock, ...`).
- Produces: `AddToCartButton` (prop `stock: number`) e `ProductCard` (prop `product: { id, name, price, description, image, stock }`), usati anche nel Task 5.

- [ ] **Step 1: Creare `AddToCartButton` (server, disabilitato se esaurito, non funzionante)**

Create `app/(shop)/components/AddToCartButton.tsx`:
```tsx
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
```

- [ ] **Step 2: Creare `ProductCard` (server)**

Create `app/(shop)/components/ProductCard.tsx`:
```tsx
import Link from "next/link";
import AddToCartButton from "./AddToCartButton";

type Product = {
  id: number;
  name: string;
  price: number;
  description: string | null;
  image: string | null;
  stock: number;
};

export default function ProductCard({ product }: { product: Product }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-card">
      <Link href={`/prodotti/${product.id}`} className="block">
        <div className="aspect-square overflow-hidden bg-paper">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-muted">
              Nessuna immagine
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <Link href={`/prodotti/${product.id}`}>
          <h3 className="font-display text-lg font-light text-ink transition-colors group-hover:text-accent">
            {product.name}
          </h3>
        </Link>
        {product.description && (
          <p className="line-clamp-2 text-sm text-muted">
            {product.description}
          </p>
        )}
        <p className="mt-1 text-base text-ink">€ {product.price.toFixed(2)}</p>
        <div className="mt-auto pt-3">
          <AddToCartButton stock={product.stock} />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Sostituire la home con la griglia di card**

Replace l'intero contenuto di `app/(shop)/(home)/page.tsx`:
```tsx
import { getProducts } from "@/lib/products";
import ProductCard from "../components/ProductCard";

export default async function Home() {
  const products = await getProducts();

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
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}
```

- [ ] **Step 4: Verifica typecheck + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: solo l'errore preesistente di `prisma.config.ts` in tsc; lint pulito (attenzione a niente apostrofi grezzi nel JSX).

- [ ] **Step 5: Commit**

```bash
git add "app/(shop)/components/AddToCartButton.tsx" "app/(shop)/components/ProductCard.tsx" "app/(shop)/(home)/page.tsx"
git commit -m "feat: home con griglia di card prodotto"
```

---

### Task 5: Pagina prodotto dinamica + carosello

**Files:**
- Modify: `lib/products.ts` (aggiunge `getProductById`)
- Create: `app/(shop)/components/ImageCarousel.tsx`
- Create: `app/(shop)/prodotti/[id]/page.tsx`

**Interfaces:**
- Consumes: `getStockStatus` (Task 3); `AddToCartButton` (Task 4); `prisma` da `@/lib/prisma`.
- Produces: `getProductById(id: number)` → prodotto attivo con `images` (ordinate per `order`) e `category`, oppure `null`. `ImageCarousel` (prop `images: string[]`, `alt: string`).

- [ ] **Step 1: Aggiungere `getProductById` in `lib/products.ts`**

In fondo a `lib/products.ts`, aggiungere:
```ts
// dettaglio prodotto per la pagina /prodotti/[id]: include galleria e categoria
export async function getProductById(id: number) {
  return await prisma.product.findFirst({
    where: { id, active: true },
    include: {
      images: { orderBy: { order: "asc" } },
      category: true,
    },
  });
}
```

- [ ] **Step 2: Creare `ImageCarousel` (client component)**

Create `app/(shop)/components/ImageCarousel.tsx`:
```tsx
"use client";

import { useState } from "react";

export default function ImageCarousel({
  images,
  alt,
}: {
  images: string[];
  alt: string;
}) {
  const [current, setCurrent] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-square w-full items-center justify-center rounded-2xl border border-ink/10 bg-card text-muted">
        Nessuna immagine
      </div>
    );
  }

  const prev = () =>
    setCurrent((c) => (c === 0 ? images.length - 1 : c - 1));
  const next = () =>
    setCurrent((c) => (c === images.length - 1 ? 0 : c + 1));

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-ink/10 bg-paper">
        <img
          src={images[current]}
          alt={alt}
          className="h-full w-full object-cover"
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Immagine precedente"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-paper/80 px-3 py-2 text-ink backdrop-blur transition-colors hover:text-accent"
            >
              &lsaquo;
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Immagine successiva"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-paper/80 px-3 py-2 text-ink backdrop-blur transition-colors hover:text-accent"
            >
              &rsaquo;
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex justify-center gap-2">
          {images.map((url, i) => (
            <button
              key={url}
              type="button"
              onClick={() => setCurrent(i)}
              aria-label={`Vai alla immagine ${i + 1}`}
              className={`h-2 w-2 rounded-full transition-colors ${
                i === current ? "bg-accent" : "bg-ink/20"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Creare la pagina dinamica `/prodotti/[id]`**

Create `app/(shop)/prodotti/[id]/page.tsx`:
```tsx
import { notFound } from "next/navigation";
import { getProductById } from "@/lib/products";
import { getStockStatus } from "@/lib/availability";
import ImageCarousel from "../../components/ImageCarousel";
import AddToCartButton from "../../components/AddToCartButton";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(Number(id));

  if (!product) {
    notFound();
  }

  const status = getStockStatus(product.stock);
  // copertina + galleria, scartando eventuali url nulli
  const images = [
    product.image,
    ...product.images.map((img) => img.url),
  ].filter((url): url is string => Boolean(url));

  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-6 py-10 md:grid-cols-2">
      <ImageCarousel images={images} alt={product.name} />

      <div className="flex flex-col gap-5">
        {product.category && (
          <p className="text-[11px] uppercase tracking-[0.3em] text-muted">
            {product.category.name}
          </p>
        )}
        <h1 className="font-display text-4xl font-light text-ink">
          {product.name}
        </h1>
        <p className="text-2xl text-ink">&euro; {product.price.toFixed(2)}</p>

        <p
          className={`text-sm ${
            status.available ? "text-accent" : "text-muted"
          }`}
        >
          {status.available
            ? `${status.label} — ${product.stock} disponibili`
            : status.label}
        </p>

        {product.description && (
          <p className="leading-relaxed text-muted">{product.description}</p>
        )}

        <div className="mt-2 max-w-xs">
          <AddToCartButton stock={product.stock} />
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Verifica typecheck + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: solo l'errore preesistente di `prisma.config.ts` in tsc; lint pulito.

- [ ] **Step 5: Commit**

```bash
git add lib/products.ts "app/(shop)/components/ImageCarousel.tsx" "app/(shop)/prodotti/[id]/page.tsx"
git commit -m "feat: pagina prodotto dinamica con carosello e disponibilità"
```

---

### Task 6: Verifica funzionale manuale

**Files:** nessuno.

- [ ] **Step 1: Avviare l'app (se non già attiva)**

Run: `npm run dev`
Aprire `http://localhost:3000/`.

- [ ] **Step 2: Verificare la home**

1. La home mostra una griglia di card (MacBook, Vaso in ceramica, Tostapane) con copertina, descrizione, prezzo e bottone "Aggiungi al carrello".
2. Un prodotto con `stock = 0` mostra il bottone disabilitato con testo "Esaurito" (se non ce ne sono, disattivarne uno stock via dashboard o impostare stock 0 a un prodotto di test).

- [ ] **Step 3: Verificare la pagina prodotto**

1. Cliccando su una card si va a `/prodotti/<id>`.
2. La pagina mostra il carosello (copertina + immagini di galleria seedate): le frecce e gli indicatori cambiano immagine.
3. Compaiono nome, prezzo, categoria, stato "Disponibile — N disponibili" (o "Esaurito"), descrizione e bottone carrello.
4. Visitare un id inesistente (es. `/prodotti/999999`) → pagina 404 (`notFound`).

- [ ] **Step 4: Sanity dei test unitari**

Run: `npm run test:run`
Expected: 17/17 verdi.

---

## Self-Review

**Spec coverage:**
- Fix `3` + `ProductImage` + relazione + migrazione → Task 1. ✓
- Seed immagini galleria → Task 2. ✓
- `getProductById` (attivo, include images ordinate + category, null altrimenti) → Task 5 Step 1. ✓
- `getStockStatus` puro, TDD, label "Disponibile"/"Esaurito" → Task 3. ✓
- Home griglia di `ProductCard` → Task 4. ✓
- `AddToCartButton` server, disabilitato se esaurito, non funzionante → Task 4 Step 1. ✓
- `ImageCarousel` client, copertina+galleria, frecce+dots → Task 5 Step 2. ✓
- Pagina `/prodotti/[id]` server, `await params`, `notFound()`, disponibilità → Task 5 Step 3. ✓
- `<img>` (no next/image), token Tailwind, italiano → in tutti i componenti. ✓
- Test: unit su getStockStatus; getProductById/carousel non testati → Task 3 + nota. ✓
- Componenti in `app/(shop)/components/` → Task 4/5. ✓
- Fuori scope (carrello, admin immagini, ricerca, slug, next/image) → non presenti. ✓

**Placeholder scan:** nessun TBD/TODO; ogni step ha codice o comando reale con output atteso. ✓

**Type consistency:** `getStockStatus(stock): { available, label }` usato coerentemente in `AddToCartButton`/pagina; `ProductCard` prop `product` ⊆ ritorno di `getProducts`; `getProductById` ritorno (con `images`/`category`) consumato dalla pagina; `AddToCartButton`/`ImageCarousel` import relativi corretti (`../components`, `../../components`). Conteggio test 14 → 17. ✓
