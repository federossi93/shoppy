# CRUD eliminazione prodotto — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Permettere all'admin di disattivare (soft delete) o eliminare definitivamente (hard delete) un prodotto dalla dashboard tramite un modale di conferma con un select, e di riattivare i prodotti disattivati.

**Architecture:** Una nuova funzione dati `getAllProducts()` per la vista admin (lo shop continua con `getProducts()`, solo attivi). Due server action: `removeProduct` legge il campo `mode` del select e dirama tra update `active:false` e `delete`; `reactivateProduct` rimette `active:true`. La UI riusa il `Modal` esistente in un nuovo `DeleteProductButton`; la riattivazione è un semplice form inline nella pagina (server component).

**Tech Stack:** Next.js 16.2.9 (App Router), React 19.2.4, Prisma 5, Zod 4, Tailwind 4, TypeScript 5.

## Global Constraints

- **AGENTS.md:** questa versione di Next ha breaking changes; i pattern usati qui (server actions con `'use server'`, `<form action={...}>`, `useActionState`, `revalidatePath` da `next/cache`) sono già confermati da `node_modules/next/dist/docs/01-app/01-getting-started/07-mutating-data.md` e dal codice esistente. Non introdurre API non verificate.
- **Niente test runner nel progetto.** Verifica di ogni task con `npx tsc --noEmit` e `npm run lint`. La verifica funzionale è manuale (`npm run dev`) ed è raccolta nell'ultimo task.
- **Stile:** riusare le classi Tailwind esistenti (`text-ink`, `text-muted`, `text-accent`, `bg-card`, `bg-paper`, `bg-accent`, `text-paper`, `rounded-full`, `tracking-[0.15em]`, ecc.). Non introdurre nuovi token di design.
- **Lingua:** UI e commenti in italiano, coerenti col codice esistente.
- **Pattern action:** seguire `updateProduct` — id precompilato con `.bind(null, id)`, firma `(id, prevState, formData)`, ritorno con `{ success: true }`, `revalidatePath("/dashboard/prodotti")` + `revalidatePath("/")`.

---

### Task 1: Funzione dati `getAllProducts()` per la vista admin

**Files:**
- Modify: `lib/products.ts`

**Interfaces:**
- Consumes: `prisma` da `@/lib/prisma`.
- Produces: `getAllProducts(): Promise<Product[]>` — tutti i prodotti (attivi e non), `include: { category: true }`, `orderBy: { id: "desc" }`. Stessa forma del ritorno di `getProducts()` ma senza filtro `active`.

- [ ] **Step 1: Aggiungere `getAllProducts` lasciando `getProducts` invariata**

In `lib/products.ts`, dopo la funzione `getProducts` esistente, aggiungere:

```ts
// vista gestionale admin: tutti i prodotti, anche i disattivati
export async function getAllProducts() {
  return await prisma.product.findMany({
    include: { category: true },
    orderBy: { id: "desc" },
  });
}
```

Il file completo risultante:

```ts
import prisma from "@/lib/prisma";

export async function getProducts() {
  return await prisma.product.findMany({
    where: { active: true },
    include: { category: true },
    orderBy: { id: "desc" },
  });
}

// vista gestionale admin: tutti i prodotti, anche i disattivati
export async function getAllProducts() {
  return await prisma.product.findMany({
    include: { category: true },
    orderBy: { id: "desc" },
  });
}
```

- [ ] **Step 2: Verifica typecheck**

Run: `npx tsc --noEmit`
Expected: nessun errore.

- [ ] **Step 3: Commit**

```bash
git add lib/products.ts
git commit -m "feat: getAllProducts per la vista admin (include i disattivati)"
```

---

### Task 2: Server action `removeProduct` e `reactivateProduct`

**Files:**
- Modify: `app/actions/products.ts`

**Interfaces:**
- Consumes: `prisma` da `@/lib/prisma`, `revalidatePath` da `next/cache`, `requireAdmin` da `@/lib/auth-guard`.
- Produces:
  - `type DeleteProductState = { success?: boolean }`
  - `removeProduct(id: number, prevState: unknown, formData: FormData): Promise<DeleteProductState>` — legge `formData.get("mode")`: `"delete"` → `prisma.product.delete`, qualsiasi altro valore → `update { active: false }`. Da usare con `.bind(null, id)` e `useActionState`.
  - `reactivateProduct(id: number, _formData: FormData): Promise<void>` — `update { active: true }`. Da usare con `.bind(null, id)` come `action` di un `<form>`.

- [ ] **Step 1: Importare `requireAdmin`**

In cima a `app/actions/products.ts`, sotto gli import esistenti, aggiungere:

```ts
import { requireAdmin } from "@/lib/auth-guard";
```

> Nota di sicurezza: le action distruttive sono raggiungibili via POST diretta (vedi warning nella guida `mutating-data.md`), quindi verifichiamo il ruolo admin **dentro** l'action, non solo a livello di pagina. Le `createProduct`/`updateProduct` esistenti dovrebbero ricevere lo stesso trattamento in un secondo momento (fuori scope qui).

- [ ] **Step 2: Aggiungere il tipo di stato e le due action in fondo al file**

```ts
export type DeleteProductState = { success?: boolean };

// removeProduct: il select "mode" decide se disattivare (soft) o eliminare (hard)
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

// reactivateProduct: rimette il prodotto nello shop (active = true)
export async function reactivateProduct(id: number, _formData: FormData) {
  await requireAdmin();

  await prisma.product.update({
    where: { id },
    data: { active: true },
  });

  revalidatePath("/dashboard/prodotti");
  revalidatePath("/");
}
```

- [ ] **Step 3: Verifica typecheck + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: nessun errore. (Se ESLint segnala `_formData` come non usato, va bene: il prefisso `_` è la convenzione per i parametri ignorati; se la regola del progetto lo bloccasse, rimuovere il parametro lasciando solo `(id: number)` — il form passa comunque, l'argomento extra viene ignorato.)

- [ ] **Step 4: Commit**

```bash
git add app/actions/products.ts
git commit -m "feat: action removeProduct (soft/hard delete) e reactivateProduct"
```

---

### Task 3: Componente `DeleteProductButton` con modale di conferma

**Files:**
- Create: `app/(admin)/dashboard/prodotti/DeleteProductButton.tsx`

**Interfaces:**
- Consumes: `Modal` da `./Modal`, `removeProduct` + `DeleteProductState` da `@/app/actions/products`.
- Produces: `default export DeleteProductButton({ product }: { product: { id: number; name: string; active: boolean } })`.

Comportamento: bottone "Elimina" → apre `Modal`. Dentro, un `<form>` collegato a `removeProduct.bind(null, product.id)` via `useActionState`. Se il prodotto è **attivo** il select offre *Disattiva* (default) + *Elimina definitivamente*; se è **disattivato** niente select, solo un `<input hidden name="mode" value="delete">` e testo di conferma. A `state.success` la modale si chiude.

- [ ] **Step 1: Creare il file del componente**

Struttura a due componenti, identica al pattern esistente
`EditProductButton` + `ProductForm`: il genitore possiede lo stato `open`, il
form figlio gestisce `useActionState` e chiama la prop `onSuccess` a operazione
riuscita. Questo evita la regola lint `react-hooks/set-state-in-effect` (vietato
chiamare `setState` direttamente in un `useEffect`) e `react/no-unescaped-entities`
(niente apostrofi grezzi nel JSX).

```tsx
"use client";

import { useActionState, useEffect, useState } from "react";
import Modal from "./Modal";
import { removeProduct } from "@/app/actions/products";

type Product = {
  id: number;
  name: string;
  active: boolean;
};

const selectClass =
  "w-full rounded-lg border border-ink/15 bg-paper px-3 py-2 text-sm text-ink outline-none transition-colors focus:border-accent";

// form interno: gestisce useActionState e chiude la modale a operazione riuscita
function DeleteConfirmForm({
  product,
  onSuccess,
}: {
  product: Product;
  onSuccess: () => void;
}) {
  // .bind precompila l'id: removeWithId(prevState, formData)
  const removeWithId = removeProduct.bind(null, product.id);
  const [state, formAction, pending] = useActionState(removeWithId, undefined);

  // a operazione riuscita: chiudi la modale (tramite la prop, come ProductForm)
  useEffect(() => {
    if (state?.success) onSuccess();
  }, [state, onSuccess]);

  return (
    <form action={formAction} className="space-y-5">
      <p className="text-sm text-muted">
        Cosa vuoi fare con «<span className="text-ink">{product.name}</span>»?
      </p>

      {product.active ? (
        <select name="mode" defaultValue="deactivate" className={selectClass}>
          <option value="deactivate">
            Disattiva — rimuovi dallo shop (recuperabile)
          </option>
          <option value="delete">
            Elimina definitivamente — irreversibile
          </option>
        </select>
      ) : (
        <>
          <input type="hidden" name="mode" value="delete" />
          <p className="text-sm text-ink">
            Il prodotto è già disattivato. Verrà eliminato definitivamente dal
            database e non sarà più recuperabile.
          </p>
        </>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onSuccess}
          className="flex-1 rounded-full border border-ink/15 py-3 text-sm text-ink transition-colors hover:border-accent"
        >
          Annulla
        </button>
        <button
          type="submit"
          disabled={pending}
          className="flex-1 rounded-full bg-accent py-3 text-sm font-medium text-paper transition-colors hover:bg-ink disabled:opacity-60"
        >
          {pending ? "Attendi…" : "Conferma"}
        </button>
      </div>
    </form>
  );
}

export default function DeleteProductButton({
  product,
}: {
  product: Product;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-xs uppercase tracking-[0.15em] text-muted transition-colors hover:text-accent"
      >
        Elimina
      </button>

      {open && (
        <Modal title="Elimina prodotto" onClose={() => setOpen(false)}>
          <DeleteConfirmForm product={product} onSuccess={() => setOpen(false)} />
        </Modal>
      )}
    </>
  );
}
```

> Nota: il bottone "Annulla" usa `onClick={onSuccess}` perché chiudere senza
> aver eseguito l'azione equivale a chiudere la modale — `onSuccess` qui
> significa solo "chiudi". Se preferisci una semantica più esplicita puoi
> passare una prop `onClose` separata, ma per questo caso è equivalente.

- [ ] **Step 2: Verifica typecheck + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: nessun errore.

- [ ] **Step 3: Commit**

```bash
git add "app/(admin)/dashboard/prodotti/DeleteProductButton.tsx"
git commit -m "feat: DeleteProductButton con modale di conferma e select disattiva/elimina"
```

---

### Task 4: Cablaggio nella dashboard prodotti

**Files:**
- Modify: `app/(admin)/dashboard/prodotti/page.tsx`

**Interfaces:**
- Consumes: `getAllProducts` da `@/lib/products`, `reactivateProduct` da `@/app/actions/products`, `DeleteProductButton` da `./DeleteProductButton`, `EditProductButton`, `AddProductButton`.

Comportamento: la pagina usa `getAllProducts()`. Le righe disattivate sono attenuate e mostrano un badge "Disattivato". Riga attiva → `EditProductButton` + `DeleteProductButton`. Riga disattivata → form inline "Riattiva" + `DeleteProductButton`.

- [ ] **Step 1: Aggiornare import e fetch**

Sostituire l'import `getProducts` con `getAllProducts` e aggiungere gli import del nuovo bottone e dell'action:

```tsx
import { requireAdmin } from "@/lib/auth-guard";
import { getAllProducts } from "@/lib/products";
import { getCategories } from "@/lib/categories";
import { reactivateProduct } from "@/app/actions/products";
import AddProductButton from "./AddProductButton";
import EditProductButton from "./EditProductButton";
import DeleteProductButton from "./DeleteProductButton";
```

E nel corpo della funzione, sostituire la riga del fetch:

```tsx
  const products = await getAllProducts();
```

- [ ] **Step 2: Aggiornare la riga della tabella (cella nome + cella azioni)**

Sostituire l'intero blocco `{products.map((product) => ( ... ))}` con:

```tsx
            {products.map((product) => (
              <tr
                key={product.id}
                className={`border-b border-ink/5 last:border-0 ${
                  product.active ? "" : "opacity-50"
                }`}
              >
                <td className="px-5 py-4 text-ink">
                  {product.name}
                  {!product.active && (
                    <span className="ml-2 rounded-full border border-ink/15 px-2 py-0.5 text-[10px] uppercase tracking-[0.15em] text-muted">
                      Disattivato
                    </span>
                  )}
                </td>
                <td className="px-5 py-4 text-ink">
                  € {product.price.toFixed(2)}
                </td>
                <td className="px-5 py-4 text-muted">{product.stock}</td>
                <td className="px-5 py-4 text-muted">
                  {product.category?.name ?? "—"}
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="flex items-center justify-end gap-4">
                    {product.active ? (
                      <EditProductButton
                        product={product}
                        categories={categories}
                      />
                    ) : (
                      <form action={reactivateProduct.bind(null, product.id)}>
                        <button
                          type="submit"
                          className="text-xs uppercase tracking-[0.15em] text-ink transition-colors hover:text-accent"
                        >
                          Riattiva
                        </button>
                      </form>
                    )}
                    <DeleteProductButton product={product} />
                  </div>
                </td>
              </tr>
            ))}
```

- [ ] **Step 3: Verifica typecheck + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: nessun errore.

- [ ] **Step 4: Commit**

```bash
git add "app/(admin)/dashboard/prodotti/page.tsx"
git commit -m "feat: dashboard prodotti con riattiva, badge disattivato ed eliminazione"
```

---

### Task 5: Verifica funzionale manuale

**Files:** nessuno (verifica end-to-end).

- [ ] **Step 1: Avviare l'app**

Run: `npm run dev`
Aprire `http://localhost:3000/dashboard/prodotti` autenticati come admin.

- [ ] **Step 2: Verificare i flussi**

Controllare, uno per uno:
1. Su un prodotto attivo, "Elimina" apre il modale; il select mostra *Disattiva* (default) e *Elimina definitivamente*.
2. Scegliendo *Disattiva* → la modale si chiude, la riga resta in tabella attenuata col badge "Disattivato", e il prodotto **sparisce dallo shop** (`http://localhost:3000/`).
3. Su un prodotto disattivato compare "Riattiva": cliccandolo la riga torna normale e il prodotto **ricompare nello shop**.
4. Su un prodotto disattivato, "Elimina" apre il modale senza select, con testo di eliminazione definitiva; confermando, la riga **sparisce dalla tabella**.
5. `Esc` e click sullo sfondo chiudono il modale (comportamento del `Modal` esistente); "Annulla" chiude senza modifiche.

- [ ] **Step 3: Build di produzione (sanity check)**

Run: `npm run build`
Expected: build completata senza errori.

---

## Self-Review

**Spec coverage:**
- `getProducts` invariata + `getAllProducts` → Task 1. ✓
- `removeProduct` con `mode` + `reactivateProduct` + revalidate → Task 2. ✓
- `DeleteProductButton` modale, select solo sugli attivi, solo elimina sui disattivati → Task 3. ✓
- `page.tsx` usa `getAllProducts`, badge + righe attenuate, Riattiva sui disattivati, Elimina su tutti → Task 4. ✓
- Concetti stock vs active vs delete: catturati nello spec; nessun codice aggiuntivo richiesto.
- Fuori scope (logging motivi, conferma per nome, bulk): non implementati, coerente con lo spec.

**Type consistency:** `removeProduct(id, prevState, formData)` usato in Task 3 via `.bind(null, id)` + `useActionState` (firma `(prevState, formData)`), ritorno `DeleteProductState { success? }` usato per chiudere il modale. `reactivateProduct(id, _formData)` usato in Task 4 via `.bind(null, id)` come `action` del form. `getAllProducts()` (Task 1) consumata in Task 4. Nomi coerenti tra i task. ✓

**Placeholder scan:** nessun TBD/TODO; ogni step contiene codice o comandi reali. ✓
