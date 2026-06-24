# Dettagli e Specifiche Prodotto — Design Spec

**Data:** 2026-06-24  
**Status:** Approved

## Overview

Aggiungere una sezione "Dettagli e specifiche" alla pagina del singolo prodotto. Le specifiche sono coppie chiave-valore (es. "Materiale: Alluminio") inserite dall'admin tramite textarea libera e salvate in una tabella relazionale dedicata.

## Database

Nuovo modello Prisma `ProductSpec`:

```prisma
model ProductSpec {
  id        Int     @id @default(autoincrement())
  key       String
  value     String
  order     Int     @default(0)
  productId Int
  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)
}
```

Relazione su `Product`:
```prisma
specs ProductSpec[]
```

Migrazione: `npx prisma migrate dev --name add_product_specs`

## Admin — ProductForm

### Campo textarea

Aggiungere un campo "Specifiche" in `ProductForm.tsx` sopra il bottone Salva:
- `name="specs"`
- `rows={4}`
- Placeholder: `Materiale: Alluminio\nPeso: 1.2 kg\nColore: Nero`
- In modalità edit: popolato con le specs esistenti ricostruite come `key: value` (una per riga)
- Nessuna validazione obbligatoria — campo opzionale

### Parsing della textarea

La server action esegue il parsing al salvataggio:

1. Split per `\n`
2. Per ogni riga: trim → skip se vuota
3. Split al **primo** `:` → `[key, ...rest]` → `value = rest.join(":").trim()`
4. Skip se `key` o `value` vuoti dopo trim
5. Assegna `order` = indice di riga (0-based)

### Persistenza

Su **create**: dopo aver creato il prodotto, creare i `ProductSpec` in batch (`createMany`).

Su **update**: cancellare tutte le specs esistenti del prodotto (`deleteMany`) e ricrearle (`createMany`). Approccio delete-and-recreate — semplice e corretto per questo caso d'uso.

## Shop — Pagina prodotto

### Query

`getProductById` deve includere `specs` ordinati per `order`:
```ts
include: {
  category: true,
  images: { orderBy: { order: "asc" } },
  specs: { orderBy: { order: "asc" } },
}
```

### Visualizzazione

Sezione sotto la descrizione, visibile solo se `product.specs.length > 0`:

```
[ DETTAGLI E SPECIFICHE ]   ← stesso stile separatore di "Descrizione"

Materiale          Alluminio
Peso               1.2 kg
Colore             Nero
```

Layout: `dl` con righe `flex justify-between`. Etichetta (`dt`): `text-[11px] uppercase tracking-[0.2em] text-muted`. Valore (`dd`): `text-sm text-ink text-right`.

## File coinvolti

| File | Operazione |
|------|-----------|
| `prisma/schema.prisma` | Aggiungere modello `ProductSpec` e relazione su `Product` |
| `prisma/migrations/` | Generata da `prisma migrate dev` |
| `lib/products.ts` | Aggiungere `specs` all'include di `getProductById` |
| `app/actions/products.ts` | Parsing textarea + create/delete-recreate specs |
| `app/(admin)/dashboard/prodotti/ProductForm.tsx` | Campo textarea "Specifiche" |
| `app/(shop)/prodotti/[id]/page.tsx` | Sezione "Dettagli e specifiche" |

## Fuori scope

- Validazione obbligatoria delle specifiche
- Ordinamento drag-and-drop nell'admin
- Filtro/ricerca prodotti per specifica
- Specs su altri modelli (categorie, varianti)