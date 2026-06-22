# Design — CRUD eliminazione prodotto (dashboard admin)

Data: 2026-06-22

## Obiettivo

Permettere all'admin di rimuovere un prodotto dalla dashboard tramite un modale
di conferma. Il modale contiene un `<select>` che lascia scegliere **come**
rimuovere il prodotto:

- **Disattiva** (soft delete): `active = false`. Il record resta nel database e
  sparisce solo dallo shop pubblico; è recuperabile dalla dashboard.
- **Elimina definitivamente** (hard delete): il record viene cancellato dal DB.

I prodotti disattivati restano visibili nella dashboard admin (con un badge) e
possono essere riattivati. Lo shop pubblico mostra solo i prodotti attivi.

## Concetti chiave (contesto)

Tre stati distinti, da non confondere:

| Concetto | Campo | Significato | Reversibile |
|---|---|---|---|
| Esaurito | `stock = 0` | Temporaneamente finito, ma lo vendo ancora | Sì (rifornisci) |
| Disattivato | `active = false` | Decisione commerciale: non lo vendo più | Sì (riattiva) |
| Eliminato | record assente | Cancellato dal DB (errori/duplicati) | No |

## Componenti

### 1. Livello dati — `lib/products.ts`

- `getProducts()` — **invariata**: filtra `active: true`. È la vetrina pubblica.
- `getAllProducts()` — **nuova**: nessun filtro su `active`, `include: { category: true }`,
  `orderBy: { id: "desc" }`. È la vista gestionale dell'admin.

Due funzioni con nomi espliciti invece di un parametro: rappresentano due intenti
diversi (vetrina vs gestione) ed evitano di passare per sbaglio il flag sbagliato
nello shop.

### 2. Server actions — `app/actions/products.ts`

Seguono il pattern esistente (`.bind(null, id)` + `prevState`/`formData`):

- `removeProduct(id, prevState, formData)` — legge `formData.get("mode")` e dirama:
  - `"deactivate"` → `prisma.product.update({ where: { id }, data: { active: false } })`
  - `"delete"` → `prisma.product.delete({ where: { id } })`
- `reactivateProduct(id)` — `prisma.product.update({ where: { id }, data: { active: true } })`.

Entrambe: `revalidatePath("/dashboard/prodotti")` e `revalidatePath("/")`.

Una sola action con `mode` (invece di due) perché il select è un campo del form:
un'unica action che legge il campo e dirama è il pattern naturale con i form.

### 3. UI — `DeleteProductButton.tsx` (nuovo client component)

Riusa il `Modal` esistente. Bottone "Elimina" → apre il modale con:

- testo di conferma con il nome del prodotto;
- `<form action={removeProduct.bind(null, id)}>` contenente:
  - `<select name="mode">`:
    - prodotto **attivo**: opzioni *Disattiva* (default, consigliata) + *Elimina definitivamente*;
    - prodotto **disattivato**: solo *Elimina definitivamente* (il select "Disattiva" non avrebbe senso);
  - una descrizione che cambia in base alla scelta per spiegare le conseguenze;
  - bottone "Conferma" (submit).

### 4. UI — `app/(admin)/dashboard/prodotti/page.tsx`

- Usa `getAllProducts()` al posto di `getProducts()`.
- Riga **attiva**: come ora; "Elimina" apre il modale (Disattiva/Elimina).
- Riga **disattivata**: riga attenuata + badge "Disattivato"; azioni
  **"Riattiva"** (chiama `reactivateProduct`) + "Elimina" (modale, solo elimina definitiva).

## Note implementative

- AGENTS.md: questa versione di Next ha breaking changes. Prima di scrivere codice,
  leggere le guide pertinenti in `node_modules/next/dist/docs/` (server actions,
  form, revalidate) e rispettare le deprecation.
- Mantenere lo stile/tailwind esistente (classi `text-ink`, `bg-card`, `text-accent`, ecc.).

## Fuori scope (YAGNI)

- Logging dei motivi di eliminazione.
- Conferma "digita il nome per confermare".
- Bulk delete / selezione multipla.
