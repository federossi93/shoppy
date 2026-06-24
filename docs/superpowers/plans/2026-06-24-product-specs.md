# Product Specs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Aggiungere la sezione "Dettagli e specifiche" al prodotto: modello DB relazionale, inserimento admin via textarea, visualizzazione nella pagina shop.

**Architecture:** Nuovo modello `ProductSpec` (key/value/order) in relazione con `Product`. Il parsing della textarea è estratto in `lib/specs.ts` (funzione pura testabile). Le server actions gestiscono create/delete-recreate. La pagina prodotto visualizza le specs con `dl/dt/dd`.

**Tech Stack:** Next.js 16 App Router, Prisma 5 + SQLite, Tailwind CSS v4, Vitest.

## Global Constraints

- Font display: `font-display` (Fraunces); body: sans (Hanken)
- Palette: `text-ink`, `text-muted`, `bg-card`, `bg-accent`, `border-ink/10`, `border-ink/20`
- Stile label admin: `text-[11px] uppercase tracking-[0.2em] text-muted`
- Stile label sezione shop: `text-[11px] uppercase tracking-[0.3em] text-muted`
- Separatore sezione: `border-t border-ink/10 pt-5`
- Input admin: `w-full rounded-lg border border-ink/15 bg-paper px-3 py-2 text-sm text-ink outline-none transition-colors focus:border-accent`
- Nessuna validazione obbligatoria sulle specs (campo opzionale)
- Delete-and-recreate su update (non upsert)

---

### Task 1: Schema Prisma + migrazione

**Files:**
- Modify: `prisma/schema.prisma`

**Interfaces:**
- Produces: modello `ProductSpec` e relazione `specs` su `Product`, disponibili per Prisma Client

- [ ] **Step 1: Aggiungere `ProductSpec` e relazione a `schema.prisma`**

Aggiungere alla fine del file (dopo `CartItem`):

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

Nel modello `Product`, aggiungere dopo `cartItems CartItem[]`:

```prisma
  specs     ProductSpec[]
```

- [ ] **Step 2: Eseguire la migrazione**

```bash
npx prisma migrate dev --name add_product_specs
```

Output atteso (ultima riga):
```
Your database is now in sync with your schema.
```

- [ ] **Step 3: Verificare che il client sia aggiornato**

```bash
npx prisma generate
```

- [ ] **Step 4: Commit**

```bash
git add prisma/schema.prisma prisma/migrations/
git commit -m "feat: modello ProductSpec con relazione a Product"
```

---

### Task 2: `lib/specs.ts` — helper di parsing + test

**Files:**
- Create: `lib/specs.ts`
- Create: `tests/lib/specs.test.ts`

**Interfaces:**
- Produces: `parseSpecs(raw: string): { key: string; value: string; order: number }[]`
- Consumes: nulla (funzione pura)

- [ ] **Step 1: Scrivere il test**

```ts
// tests/lib/specs.test.ts
import { describe, it, expect } from "vitest";
import { parseSpecs } from "@/lib/specs";

describe("parseSpecs", () => {
  it("parsa una singola specifica", () => {
    expect(parseSpecs("Materiale: Alluminio")).toEqual([
      { key: "Materiale", value: "Alluminio", order: 0 },
    ]);
  });

  it("parsa più specifiche su righe separate", () => {
    expect(parseSpecs("Materiale: Alluminio\nPeso: 1.2 kg")).toEqual([
      { key: "Materiale", value: "Alluminio", order: 0 },
      { key: "Peso", value: "1.2 kg", order: 1 },
    ]);
  });

  it("ignora righe vuote", () => {
    expect(parseSpecs("Materiale: Alluminio\n\nPeso: 1.2 kg")).toEqual([
      { key: "Materiale", value: "Alluminio", order: 0 },
      { key: "Peso", value: "1.2 kg", order: 1 },
    ]);
  });

  it("ignora righe senza due punti", () => {
    expect(parseSpecs("riga invalida\nPeso: 1.2 kg")).toEqual([
      { key: "Peso", value: "1.2 kg", order: 0 },
    ]);
  });

  it("gestisce valori con due punti interni (es. URL)", () => {
    expect(parseSpecs("URL: https://example.com")).toEqual([
      { key: "URL", value: "https://example.com", order: 0 },
    ]);
  });

  it("restituisce array vuoto per stringa vuota", () => {
    expect(parseSpecs("")).toEqual([]);
  });
});
```

- [ ] **Step 2: Eseguire il test — deve fallire**

```bash
npx vitest run tests/lib/specs.test.ts
```

Output atteso: FAIL (modulo non trovato)

- [ ] **Step 3: Implementare `lib/specs.ts`**

```ts
export function parseSpecs(
  raw: string,
): { key: string; value: string; order: number }[] {
  const result: { key: string; value: string; order: number }[] = [];
  let order = 0;
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const colonIdx = trimmed.indexOf(":");
    if (colonIdx === -1) continue;
    const key = trimmed.slice(0, colonIdx).trim();
    const value = trimmed.slice(colonIdx + 1).trim();
    if (!key || !value) continue;
    result.push({ key, value, order: order++ });
  }
  return result;
}
```

- [ ] **Step 4: Eseguire il test — deve passare**

```bash
npx vitest run tests/lib/specs.test.ts
```

Output atteso: 6 tests passed

- [ ] **Step 5: Commit**

```bash
git add lib/specs.ts tests/lib/specs.test.ts
git commit -m "feat: parseSpecs helper con unit test"
```

---

### Task 3: `lib/products.ts` — include specs nelle query

**Files:**
- Modify: `lib/products.ts`

**Interfaces:**
- Consumes: `parseSpecs` da `lib/specs.ts` (non usata qui, ma Task 4 la usa)
- Produces:
  - `getProductById` ritorna `Product & { specs: ProductSpec[] }`
  - `getAllProducts` ritorna `Product & { specs: ProductSpec[] }[]`

- [ ] **Step 1: Aggiornare `getProductById` e `getAllProducts`**

Sostituire l'intero contenuto di `lib/products.ts`:

```ts
import prisma from "@/lib/prisma";

export async function getProducts() {
  return await prisma.product.findMany({
    where: { active: true },
    include: { category: true },
    orderBy: { id: "desc" },
  });
}

export async function getAllProducts() {
  return await prisma.product.findMany({
    include: {
      category: true,
      specs: { orderBy: { order: "asc" } },
    },
    orderBy: { id: "desc" },
  });
}

export async function getProductById(id: number) {
  return await prisma.product.findFirst({
    where: { id, active: true },
    include: {
      images: { orderBy: { order: "asc" } },
      category: true,
      specs: { orderBy: { order: "asc" } },
    },
  });
}
```

- [ ] **Step 2: Verificare che TypeScript compili**

```bash
npx tsc --noEmit
```

Output atteso: nessun errore

- [ ] **Step 3: Commit**

```bash
git add lib/products.ts
git commit -m "feat: include specs nelle query prodotto"
```

---

### Task 4: Server actions — parsing e persistenza specs

**Files:**
- Modify: `app/actions/products.ts`

**Interfaces:**
- Consumes: `parseSpecs(raw: string)` da `lib/specs.ts`
- Consumes: `prisma.productSpec.deleteMany`, `prisma.product.create` con `specs: { create: [...] }`

- [ ] **Step 1: Aggiornare `app/actions/products.ts`**

Sostituire l'intero contenuto del file:

```ts
"use server";

import prisma from "@/lib/prisma";
import { z } from "zod";
import { productSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-guard";
import { parseSpecs } from "@/lib/specs";

export type ProductFormState = {
  errors?: {
    name?: string[];
    price?: string[];
    stock?: string[];
    description?: string[];
    image?: string[];
    categoryId?: string[];
  };
  success?: boolean;
};

function parseProductForm(formData: FormData) {
  return productSchema.safeParse({
    name: formData.get("name"),
    price: formData.get("price"),
    stock: formData.get("stock"),
    description: formData.get("description"),
    image: formData.get("image"),
    categoryId: formData.get("categoryId"),
  });
}

export async function createProduct(
  prevState: unknown,
  formData: FormData,
): Promise<ProductFormState> {
  const validatedFields = parseProductForm(formData);

  if (!validatedFields.success) {
    return { errors: z.flattenError(validatedFields.error).fieldErrors };
  }

  const specs = parseSpecs((formData.get("specs") as string | null) ?? "");

  await prisma.product.create({
    data: {
      ...validatedFields.data,
      specs: { create: specs },
    },
  });

  revalidatePath("/dashboard/prodotti");
  revalidatePath("/");

  return { success: true };
}

export async function updateProduct(
  id: number,
  prevState: unknown,
  formData: FormData,
): Promise<ProductFormState> {
  const validatedFields = parseProductForm(formData);

  if (!validatedFields.success) {
    return { errors: z.flattenError(validatedFields.error).fieldErrors };
  }

  const specs = parseSpecs((formData.get("specs") as string | null) ?? "");

  await prisma.$transaction([
    prisma.productSpec.deleteMany({ where: { productId: id } }),
    prisma.product.update({
      where: { id },
      data: {
        ...validatedFields.data,
        specs: { create: specs },
      },
    }),
  ]);

  revalidatePath("/dashboard/prodotti");
  revalidatePath("/");

  return { success: true };
}

export type DeleteProductState = { success?: boolean };

export async function removeProduct(
  id: number,
  prevState: unknown,
  formData: FormData,
): Promise<DeleteProductState> {
  await requireAdmin();

  const mode = formData.get("mode");

  if (mode === "delete") {
    await prisma.product.delete({ where: { id } });
  } else {
    await prisma.product.update({
      where: { id },
      data: { active: false },
    });
  }

  revalidatePath("/dashboard/prodotti");
  revalidatePath("/");

  return { success: true };
}

export async function reactivateProduct(
  id: number,
  _formData: FormData,
): Promise<void> {
  await requireAdmin();

  await prisma.product.update({
    where: { id },
    data: { active: true },
  });

  revalidatePath("/dashboard/prodotti");
  revalidatePath("/");
}
```

- [ ] **Step 2: Verificare che TypeScript compili**

```bash
npx tsc --noEmit
```

Output atteso: nessun errore

- [ ] **Step 3: Commit**

```bash
git add app/actions/products.ts
git commit -m "feat: server actions createProduct/updateProduct gestiscono specs"
```

---

### Task 5: Admin — `EditProductButton.tsx` + `ProductForm.tsx`

**Files:**
- Modify: `app/(admin)/dashboard/prodotti/EditProductButton.tsx`
- Modify: `app/(admin)/dashboard/prodotti/ProductForm.tsx`

**Interfaces:**
- Consumes: `product.specs` da `getAllProducts` (Task 3) — `{ key: string; value: string; order: number }[]`

> Nota: pura UI, nessun test automatico.

- [ ] **Step 1: Aggiornare il tipo `Product` in `EditProductButton.tsx`**

Modificare il tipo `Product` (righe 8-18) aggiungendo `specs`:

```ts
type Product = {
  id: number;
  name: string;
  price: number;
  stock: number;
  description: string | null;
  image: string | null;
  categoryId: number | null;
  specs: { key: string; value: string; order: number }[];
};
```

- [ ] **Step 2: Aggiornare `ProductForm.tsx`**

Sostituire l'intero contenuto:

```tsx
"use client";

import { useActionState, useEffect } from "react";
import type { ProductFormState } from "@/app/actions/products";

type Category = { id: number; name: string };

type Product = {
  name: string;
  price: number;
  stock: number;
  description: string | null;
  image: string | null;
  categoryId: number | null;
  specs?: { key: string; value: string; order: number }[];
};

const inputClass =
  "w-full rounded-lg border border-ink/15 bg-paper px-3 py-2 text-sm text-ink outline-none transition-colors focus:border-accent";
const labelClass =
  "mb-1.5 block text-[11px] uppercase tracking-[0.2em] text-muted";

export default function ProductForm({
  action,
  categories,
  product,
  onSuccess,
}: {
  action: (
    prevState: unknown,
    formData: FormData,
  ) => Promise<ProductFormState>;
  categories: Category[];
  product?: Product;
  onSuccess: () => void;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);

  useEffect(() => {
    if (state?.success) onSuccess();
  }, [state, onSuccess]);

  const specsDefaultValue =
    product?.specs
      ?.slice()
      .sort((a, b) => a.order - b.order)
      .map((s) => `${s.key}: ${s.value}`)
      .join("\n") ?? "";

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="name" className={labelClass}>
          Nome
        </label>
        <input
          id="name"
          name="name"
          type="text"
          defaultValue={product?.name}
          className={inputClass}
        />
        {state?.errors?.name && (
          <p className="mt-1 text-xs text-accent">{state.errors.name[0]}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="price" className={labelClass}>
            Prezzo (€)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            step="0.01"
            defaultValue={product?.price}
            className={inputClass}
          />
          {state?.errors?.price && (
            <p className="mt-1 text-xs text-accent">{state.errors.price[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="stock" className={labelClass}>
            Stock
          </label>
          <input
            id="stock"
            name="stock"
            type="number"
            defaultValue={product?.stock}
            className={inputClass}
          />
          {state?.errors?.stock && (
            <p className="mt-1 text-xs text-accent">{state.errors.stock[0]}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="categoryId" className={labelClass}>
          Categoria
        </label>
        <select
          id="categoryId"
          name="categoryId"
          defaultValue={product?.categoryId ?? ""}
          className={inputClass}
        >
          <option value="">Nessuna categoria</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>
          Descrizione
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={product?.description ?? ""}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="image" className={labelClass}>
          Immagine (URL)
        </label>
        <input
          id="image"
          name="image"
          type="text"
          defaultValue={product?.image ?? ""}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="specs" className={labelClass}>
          Specifiche
        </label>
        <textarea
          id="specs"
          name="specs"
          rows={4}
          defaultValue={specsDefaultValue}
          placeholder={"Materiale: Alluminio\nPeso: 1.2 kg\nColore: Nero"}
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-accent py-3 text-sm font-medium tracking-wide text-paper transition-colors hover:bg-ink disabled:opacity-60"
      >
        {pending ? "Salvataggio…" : "Salva"}
      </button>
    </form>
  );
}
```

- [ ] **Step 3: Verificare TypeScript**

```bash
npx tsc --noEmit
```

Output atteso: nessun errore

- [ ] **Step 4: Commit**

```bash
git add app/(admin)/dashboard/prodotti/EditProductButton.tsx app/(admin)/dashboard/prodotti/ProductForm.tsx
git commit -m "feat: admin form con campo specifiche"
```

---

### Task 6: Shop — sezione "Dettagli e specifiche" nella pagina prodotto

**Files:**
- Modify: `app/(shop)/prodotti/[id]/page.tsx`

**Interfaces:**
- Consumes: `product.specs` da `getProductById` (Task 3) — `{ id: number; key: string; value: string; order: number }[]`

> Nota: pura UI, nessun test automatico.

- [ ] **Step 1: Aggiungere la sezione specs in `page.tsx`**

Dopo il blocco `{product.description && (...)}` e prima del `<div className="mt-2 max-w-xs">`, aggiungere:

```tsx
        {product.specs.length > 0 && (
          <div className="border-t border-ink/10 pt-5">
            <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-muted">
              Dettagli e specifiche
            </p>
            <dl className="space-y-2">
              {product.specs.map((spec) => (
                <div key={spec.id} className="flex justify-between gap-4">
                  <dt className="text-[11px] uppercase tracking-[0.2em] text-muted">
                    {spec.key}
                  </dt>
                  <dd className="text-sm text-right text-ink">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
```

- [ ] **Step 2: Verificare TypeScript**

```bash
npx tsc --noEmit
```

Output atteso: nessun errore

- [ ] **Step 3: Verifica visiva**

1. Aprire `http://localhost:3000/dashboard/prodotti`
2. Modificare un prodotto → aggiungere specs nel formato `Materiale: Alluminio\nPeso: 1.2 kg` → Salva
3. Aprire `http://localhost:3000/prodotti/[id]` → la sezione "DETTAGLI E SPECIFICHE" deve apparire con le coppie chiave-valore
4. Tornare in admin → modificare di nuovo → le specs esistenti devono essere pre-popolate nel textarea

- [ ] **Step 4: Commit**

```bash
git add "app/(shop)/prodotti/[id]/page.tsx"
git commit -m "feat: sezione dettagli e specifiche nella pagina prodotto"
```