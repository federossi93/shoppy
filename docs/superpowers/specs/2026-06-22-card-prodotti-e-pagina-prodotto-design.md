# Design — Card prodotti in home + pagina prodotto dinamica

Data: 2026-06-22

## Obiettivo

Trasformare la home dello shop da lista grezza a **griglia di card prodotto**
(copertina, descrizione, prezzo, bottone "Aggiungi al carrello") e aggiungere
una **pagina prodotto a URL dinamico** (`/prodotti/[id]`) con un carosello di
immagini, descrizione, stato di disponibilità in base allo stock e bottone
carrello. La logica del carrello è fuori scope (resta placeholder): il bottone
è solo UI.

## Prerequisito

`prisma/schema.prisma` riga 1 contiene un carattere `3` spurio
(`3// This is your Prisma schema file,`) che invalida lo schema e blocca le
migrazioni. Va rimosso (un carattere) come primo passo. Nota: Prisma 5 ignora
`prisma.config.ts` (feature di Prisma 6), quindi le migrazioni non sono bloccate
da quel file — solo da questo refuso.

## Modello dati

- **Nuovo modello `ProductImage`**:
  - `id Int @id @default(autoincrement())`
  - `url String`
  - `order Int @default(0)` — ordinamento nel carosello
  - `productId Int` + `product Product @relation(fields: [productId], references: [id], onDelete: Cascade)`
- Su `Product`: aggiungere `images ProductImage[]`. Il campo `image` resta la
  **copertina** (card + prima slide del carosello).
- **Migrazione Prisma** per creare la tabella (`prisma migrate dev`).
- `onDelete: Cascade`: eliminando un prodotto (hard delete admin) le sue
  immagini galleria vengono rimosse automaticamente.

## Seed

Script una tantum che inserisce 1-2 immagini di galleria per un paio di
prodotti esistenti, così il carosello ha contenuto reale. Idempotente quando
ragionevole (es. niente duplicati se rilanciato). Eseguibile con il runner che
risulterà disponibile (es. `npx tsx` o, in fallback, insert SQL via `sqlite3`).

## Livello dati e helper

- **`getProductById(id: number)`** in `lib/products.ts`: prodotto **attivo** con
  `include: { images: { orderBy: { order: "asc" } }, category: true }`. Ritorna
  `null` se non esiste o non è attivo.
- `getProducts()` resta invariata (home: solo attivi).
- **`lib/availability.ts`** — funzione pura `getStockStatus(stock: number)`:
  - `stock > 0` → `{ available: true, label: "Disponibile" }`
  - `stock <= 0` → `{ available: false, label: "Esaurito" }`
  - Costruita in **TDD vero** (test-first con Vitest): è codice nuovo e puro.
  - Usata da `ProductCard`, dalla pagina prodotto e da `AddToCartButton`.

## Componenti UI

Cartella dei componenti condivisi dello shop: **`app/(shop)/components/`**
(`ProductCard.tsx`, `AddToCartButton.tsx`, `ImageCarousel.tsx`).

- **`ProductCard.tsx`** (server component): copertina `<img>`, nome, prezzo
  (`€ {price.toFixed(2)}`), descrizione breve, `AddToCartButton`. Copertina +
  nome sono un `<Link href={/prodotti/${id}}>`.
- **`AddToCartButton.tsx`** (server-rendered, NIENTE `"use client"`): bottone
  stilizzato, `disabled` quando `getStockStatus(stock).available === false`.
  Per ora **non funzionante** (nessun handler). Riusato in card e pagina
  prodotto. Riceve `stock` (e in futuro l'id prodotto).
- **`ImageCarousel.tsx`** (client component — l'unico `"use client"`): riceve la
  lista di URL `[copertina, ...galleria]`; stato della slide corrente, frecce
  prev/next, indicatori (dots). Se c'è una sola immagine, niente frecce.

## Pagine

- **Home** `app/(shop)/(home)/page.tsx`: da `<ul>` a **griglia responsive**
  (Tailwind) di `ProductCard`. Mostra tutti i prodotti attivi
  (`getProducts()`). Stato vuoto gestito con un messaggio.
- **Pagina prodotto** `app/(shop)/prodotti/[id]/page.tsx` (rotta dinamica,
  server component): legge il parametro `id`, chiama `getProductById`; se `null`
  → `notFound()` (404). Layout a due colonne: `ImageCarousel` a sinistra; a
  destra nome, prezzo, descrizione, badge disponibilità (`getStockStatus`),
  `AddToCartButton`.

## Stile

- Riusare i token Tailwind esistenti (`text-ink`, `text-muted`, `text-accent`,
  `bg-card`, `bg-paper`, `bg-accent`, `text-paper`, `font-display`, ecc.) e il
  linguaggio visivo dello shop (bordi `ink/10`, `rounded-*`, tracking, ecc.).
- Immagini con `<img>` semplice (no `next/image`: evita la config dei domini
  remoti in `next.config`). Annotato come ottimizzazione futura.

## Testing

- **Unitario (TDD)**: `getStockStatus` in `tests/lib/availability.test.ts` —
  test-first, copre `stock > 0`, `stock === 0`, `stock < 0`.
- `getProductById` tocca il DB → non testato ora (coerente con la scelta
  corrente: niente test su DB finché non c'è l'infrastruttura dedicata).
- `ImageCarousel` (componente) → non testato (servirebbe RTL/jsdom, fuori
  scope).

## Fuori scope (YAGNI)

- Logica del carrello (stato, persistenza, pagina `/cart` funzionante).
- Gestione immagini multiple nell'admin (`ProductForm`/azioni).
- Ricerca prodotti (la barra in nav resta non funzionante).
- Slug al posto dell'id nell'URL.
- `next/image` e ottimizzazione immagini.
