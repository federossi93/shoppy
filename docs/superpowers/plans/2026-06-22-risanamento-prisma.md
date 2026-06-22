# Risanamento debito Prisma — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eliminare il debito Prisma: rimuovere `prisma.config.ts` (sblocca `npm run build`), sostituire le migrazioni incoerenti con una baseline pulita, e introdurre un seed riproducibile che ricrea admin + categorie + prodotti + immagini.

**Architecture:** Prisma resta alla v5 (usa i default senza `prisma.config.ts`). Le 3 migrazioni incomplete vengono sostituite da una singola `0_init` generata dallo schema; un `prisma migrate reset --force` ricostruisce il DB ed esegue il seed. Dati di sviluppo sacrificabili (autorizzato), con backup del `dev.db` come rete di sicurezza.

**Tech Stack:** Prisma 5 (SQLite), bcryptjs, Node ESM (`.mjs`).

## Global Constraints

- Prisma resta `^5.22.0` (NESSUN upgrade a 6). `prisma.config.ts` va eliminato; Prisma 5 usa i default (schema `prisma/schema.prisma`, `url` da `env("DATABASE_URL")` nel blocco datasource, migrazioni `prisma/migrations`).
- Il seed `prisma/seed.mjs` ricrea ESATTAMENTE: admin `admin@admin.com` (role admin, firstName `Federico`, lastName `Rossi`, acceptedTerms false, password **`Admin123!`** via bcrypt); categorie `Informatica`/`Giardinaggio`/`Elettrodomestici`; prodotti MacBook (799.00, stock 4, "bello bello", Informatica), Vaso in ceramica (5.99, stock 10, "Vaso capiente", Giardinaggio), Tostapane (20.34, stock 30, "tosta il pane", Elettrodomestici), senza copertina `image`; immagini galleria picsum (macbook-a/b, vaso-a, tostapane-a/b con `order` progressivo).
- `prisma/seed-images.mjs` va ELIMINATO (accorpato in `seed.mjs`).
- Wiring seed in `package.json`: `"prisma": { "seed": "node prisma/seed.mjs" }`.
- Backup `prisma/dev.db` → `prisma/dev.db.bak` PRIMA del reset. NON committare `dev.db`/`dev.db.bak` (dati locali, non tracciati).
- Verifica finale: `prisma migrate status` "up to date", `prisma migrate diff` (migrazioni→schema) vuoto, `npm run build` passa, `npm run test:run` 17/17, app con login `admin@admin.com`/`Admin123!`.
- Niente test unitari nuovi (infrastruttura).

---

### Task 1: Seed riproducibile + wiring

**Files:**
- Create: `prisma/seed.mjs`
- Delete: `prisma/seed-images.mjs`
- Modify: `package.json` (chiave `prisma.seed`)

**Interfaces:**
- Consumes: `PrismaClient` da `@prisma/client`, `bcrypt` da `bcryptjs`; modelli `User`, `Category`, `Product`, `ProductImage`.
- Produces: `prisma/seed.mjs` eseguibile con `node prisma/seed.mjs`, idempotente (upsert admin per email, find-or-create categorie per nome, skip prodotti già esistenti per nome). Consumato dal `migrate reset` del Task 2.

- [ ] **Step 1: Creare `prisma/seed.mjs`**

```js
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // admin (upsert per email: idempotente)
  const password = await bcrypt.hash("Admin123!", 10);
  await prisma.user.upsert({
    where: { email: "admin@admin.com" },
    update: {},
    create: {
      email: "admin@admin.com",
      password,
      role: "admin",
      firstName: "Federico",
      lastName: "Rossi",
      acceptedTerms: false,
    },
  });

  // categorie (name non è unique → find-or-create)
  const categoryNames = ["Informatica", "Giardinaggio", "Elettrodomestici"];
  const categoryId = {};
  for (const name of categoryNames) {
    let cat = await prisma.category.findFirst({ where: { name } });
    if (!cat) cat = await prisma.category.create({ data: { name } });
    categoryId[name] = cat.id;
  }

  // prodotti + immagini di galleria (skip se già presente per nome)
  const products = [
    {
      name: "MacBook",
      price: 799.0,
      stock: 4,
      description: "bello bello",
      category: "Informatica",
      images: [
        "https://picsum.photos/seed/macbook-a/800/800",
        "https://picsum.photos/seed/macbook-b/800/800",
      ],
    },
    {
      name: "Vaso in ceramica",
      price: 5.99,
      stock: 10,
      description: "Vaso capiente",
      category: "Giardinaggio",
      images: ["https://picsum.photos/seed/vaso-a/800/800"],
    },
    {
      name: "Tostapane",
      price: 20.34,
      stock: 30,
      description: "tosta il pane",
      category: "Elettrodomestici",
      images: [
        "https://picsum.photos/seed/tostapane-a/800/800",
        "https://picsum.photos/seed/tostapane-b/800/800",
      ],
    },
  ];

  for (const p of products) {
    const existing = await prisma.product.findFirst({ where: { name: p.name } });
    if (existing) {
      console.log(`(skip) prodotto già presente: ${p.name}`);
      continue;
    }
    await prisma.product.create({
      data: {
        name: p.name,
        price: p.price,
        stock: p.stock,
        description: p.description,
        categoryId: categoryId[p.category],
        images: {
          create: p.images.map((url, i) => ({ url, order: i })),
        },
      },
    });
    console.log(`+ prodotto ${p.name} (${p.images.length} immagini)`);
  }

  console.log("seed completato");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
```

- [ ] **Step 2: Eliminare il vecchio script immagini**

Run: `git rm prisma/seed-images.mjs`

- [ ] **Step 3: Aggiungere la chiave `prisma.seed` in `package.json`**

Aggiungere al `package.json` (es. dopo il blocco `"scripts"`), un campo top-level:
```json
  "prisma": {
    "seed": "node prisma/seed.mjs"
  },
```
(Assicurarsi che il JSON resti valido: la virgola va messa tra i campi.)

- [ ] **Step 4: Eseguire il seed (no-op idempotente sul DB attuale)**

Run: `node prisma/seed.mjs`
Expected: esce 0; sul DB attuale (che ha già i prodotti) stampa righe `(skip) prodotto già presente: …` e `seed completato`, senza errori. (Conferma che lo script è valido; non duplica dati.)

- [ ] **Step 5: Commit**

```bash
git add prisma/seed.mjs package.json
git rm --cached prisma/seed-images.mjs 2>/dev/null; true
git commit -m "chore: seed riproducibile (admin+categorie+prodotti+immagini), rimuove seed-images"
```
(`git rm` allo Step 2 ha già messo in stage la rimozione; verificare con `git status` che `seed-images.mjs` sia in stage come deleted.)

---

### Task 2: Rimuovere prisma.config.ts + baseline migrazioni + reset

**Files:**
- Delete (untracked): `prisma.config.ts`
- Delete: `prisma/migrations/20260617150804_init/`, `prisma/migrations/20260617160132_add_category/`, `prisma/migrations/20260622150237_add_product_image/`
- Create: `prisma/migrations/0_init/migration.sql`

**Interfaces:**
- Consumes: `prisma/seed.mjs` (Task 1) via la chiave `prisma.seed` in `package.json` (eseguito da `migrate reset`).
- Produces: una sola migrazione `0_init` che riflette lo schema; DB ricostruito e seedato; nessun drift.

- [ ] **Step 1: Liberare il DB e fare il backup**

Assicurarsi che nessun dev server tenga aperto il DB:
```bash
lsof -ti tcp:3000 | xargs kill 2>/dev/null; true
cp prisma/dev.db prisma/dev.db.bak
```
Expected: `prisma/dev.db.bak` creato (rete di sicurezza).

- [ ] **Step 2: Eliminare `prisma.config.ts`**

Run: `rm -f prisma.config.ts`
(È untracked: la rimozione non comparirà nei diff git, ma sblocca `tsc`/`npm run build`.)

- [ ] **Step 3: Verificare che `tsc` sia ora pulito**

Run: `npx tsc --noEmit`
Expected: **nessun errore** (l'unico errore noto, su `prisma.config.ts`, è sparito).

- [ ] **Step 4: Rimuovere le 3 migrazioni incoerenti**

```bash
rm -rf prisma/migrations/20260617150804_init \
       prisma/migrations/20260617160132_add_category \
       prisma/migrations/20260622150237_add_product_image
```
(Mantenere `prisma/migrations/migration_lock.toml`.)

- [ ] **Step 5: Generare la baseline `0_init` dallo schema**

```bash
mkdir -p prisma/migrations/0_init
npx prisma migrate diff \
  --from-empty \
  --to-schema-datamodel prisma/schema.prisma \
  --script > prisma/migrations/0_init/migration.sql
```
Expected: `prisma/migrations/0_init/migration.sql` contiene CreateTable per `User` (+ indice unico email), `Category`, `Product` (con colonna `active`), `ProductImage` (FK cascade).

- [ ] **Step 6: Reset del DB (applica 0_init + esegue il seed)**

Run: `npx prisma migrate reset --force`
Expected: droppa il DB, applica `0_init`, rigenera il client, esegue il seed (`node prisma/seed.mjs`) stampando `+ prodotto MacBook …` ecc. e `seed completato`. Termina senza errori.

> Se `reset` chiede conferma interattiva o fallisce, FERMATI e segnala BLOCKED con l'output (il backup `dev.db.bak` permette il ripristino).

- [ ] **Step 7: Verificare assenza di drift e dati seedati**

```bash
npx prisma migrate status
npx prisma migrate diff --from-migrations prisma/migrations --to-schema-datamodel prisma/schema.prisma --script
sqlite3 prisma/dev.db "SELECT email, role FROM User;"
sqlite3 prisma/dev.db "SELECT name FROM Product ORDER BY id;"
sqlite3 prisma/dev.db "SELECT COUNT(*) FROM ProductImage;"
```
Expected: `migrate status` → "Database schema is up to date!"; il `migrate diff` stampa `-- This is an empty migration.` (nessun drift); User = `admin@admin.com|admin`; 3 prodotti (MacBook, Vaso in ceramica, Tostapane); ProductImage count = 5.

- [ ] **Step 8: Commit**

```bash
git add prisma/migrations package.json prisma/schema.prisma
git commit -m "fix: baseline migrazioni Prisma (0_init) + rimuove prisma.config.ts"
```
(NON aggiungere `prisma/dev.db` né `prisma/dev.db.bak`. Verificare con `git status` che siano fuori dal commit.)

---

### Task 3: Verifica funzionale

**Files:** nessuno.

- [ ] **Step 1: Build di produzione**

Run: `npm run build`
Expected: **completa senza errori** (il blocco su `prisma.config.ts` è risolto).

- [ ] **Step 2: Test unitari**

Run: `npm run test:run`
Expected: 17/17 verdi.

- [ ] **Step 3: App in esecuzione**

Run: `npm run dev` e aprire `http://localhost:3000/`.
1. La home mostra le 3 card prodotto (MacBook, Vaso in ceramica, Tostapane).
2. Cliccando un prodotto, la pagina `/prodotti/[id]` mostra il carosello con le immagini di galleria.
3. Login da `/login` con `admin@admin.com` / `Admin123!` → si accede e (come admin) la dashboard `/dashboard` è raggiungibile.

- [ ] **Step 4: Pulizia backup (opzionale)**

Una volta confermato che tutto funziona, il backup può restare o essere rimosso: `rm -f prisma/dev.db.bak`.

---

## Self-Review

**Spec coverage:**
- Eliminare `prisma.config.ts` + tsc pulito → Task 2 Step 2-3. ✓
- Prisma resta v5 (nessun upgrade) → Global Constraints (nessuno step di upgrade). ✓
- Baseline `0_init` da schema + rimozione 3 migrazioni → Task 2 Step 4-5. ✓
- `migrate reset` ricostruisce + seeda → Task 2 Step 6. ✓
- Seed `seed.mjs` con admin/categorie/prodotti/immagini esatti → Task 1 Step 1. ✓
- Eliminare `seed-images.mjs` → Task 1 Step 2. ✓
- Wiring `package.json` prisma.seed → Task 1 Step 3. ✓
- Backup dev.db → Task 2 Step 1. ✓
- Verifica status/diff/build/test/app/login → Task 2 Step 7 + Task 3. ✓
- Niente dev.db nei commit → Task 2 Step 8 nota. ✓

**Placeholder scan:** nessun TBD/TODO; ogni step ha codice o comando reale con output atteso. ✓

**Type consistency:** il seed usa i campi esatti dei modelli (User/Category/Product/ProductImage) come da schema; `prisma.seed` in package.json punta a `node prisma/seed.mjs`, lo stesso file creato nel Task 1 e consumato dal reset nel Task 2. Ordine corretto: seed (Task 1) prima del reset che lo esegue (Task 2). ✓
