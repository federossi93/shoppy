# Design — Risanamento debito Prisma (config + migrazioni + seed)

Data: 2026-06-22

## Obiettivo

Eliminare il debito Prisma del progetto:
1. `npm run build`/`tsc` falliscono su `prisma.config.ts` (forma Prisma 6 con
   Prisma 5 installato).
2. **Migration drift**: la storia delle migrazioni è incompleta (non crea
   `User` né `Product.active`; gran parte del DB è stata costruita con
   `db push`). Un rebuild da zero dalle migrazioni non riprodurrebbe il DB.

L'utente ha autorizzato la cancellazione dei dati (sono di sviluppo), quindi
si adotta un **reset pulito + seed riproducibile** invece di una riconciliazione
chirurgica. Prisma resta alla versione 5.

## Parte A — Config/versione

- **Eliminare `prisma.config.ts`.** Prisma 5 lo ignora e usa i default: schema
  in `prisma/schema.prisma`, `url` dal blocco `datasource` (`env("DATABASE_URL")`,
  già presente), migrazioni in `prisma/migrations`. Rimuoverlo elimina l'errore
  `Cannot find module 'prisma/config'` da `tsc`/`npm run build`.
- `prisma` e `@prisma/client` restano a `^5.22.0` (nessun upgrade).

## Parte B — Migrazione pulita (baseline via reset)

- Rimuovere le 3 migrazioni incoerenti
  (`20260617150804_init`, `20260617160132_add_category`,
  `20260622150237_add_product_image`), mantenendo `migration_lock.toml`.
- Generare **una sola** migrazione `prisma/migrations/0_init/migration.sql`
  dallo schema attuale:
  `prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script`
  → crea User (+ indice unico email), Category, Product (con `active`),
  ProductImage (con FK cascade).
- `prisma migrate reset --force` → svuota il DB, applica `0_init`, esegue il
  seed (Parte C). Risultato: DB identico alle migrazioni, **drift impossibile**.

## Parte C — Seed riproducibile (`prisma/seed.mjs`)

Sostituisce `prisma/seed-images.mjs` (da **eliminare**). Usa
`import { PrismaClient } from "@prisma/client"` e `bcryptjs` (già dipendenza)
per l'hash password. Idempotente per nome/email dove sensato. Ricrea i dati
catturati dal DB attuale:

- **Admin**: `admin@admin.com`, role `admin`, firstName `Federico`, lastName
  `Rossi`, `acceptedTerms: false`. Password: **`Admin123!`** (hash bcrypt nel
  seed; l'originale era irrecuperabile).
- **Categorie**: `Informatica`, `Giardinaggio`, `Elettrodomestici`.
- **Prodotti** (con categoria):
  - MacBook — price 799.00, stock 4, desc "bello bello", Informatica.
  - Vaso in ceramica — price 5.99, stock 10, desc "Vaso capiente", Giardinaggio.
  - Tostapane — price 20.34, stock 30, desc "tosta il pane", Elettrodomestici.
  - (Nessuna copertina `image`, come nei dati attuali.)
- **Immagini galleria** (ProductImage):
  - MacBook: `picsum.photos/seed/macbook-a/800/800` (order 0),
    `…/macbook-b/800/800` (order 1).
  - Vaso in ceramica: `…/vaso-a/800/800` (order 0).
  - Tostapane: `…/tostapane-a/800/800` (order 0), `…/tostapane-b/800/800` (order 1).

- **Wiring**: in `package.json` aggiungere
  `"prisma": { "seed": "node prisma/seed.mjs" }` così `prisma migrate reset`
  (e `prisma db seed`) eseguono il seed automaticamente.

## Verifica

- **Backup**: copiare `prisma/dev.db` → `prisma/dev.db.bak` prima del reset
  (rete di sicurezza; file locale).
- `prisma migrate reset --force` ricostruisce e seeda senza errori.
- `prisma migrate status` → "up to date"; `prisma migrate diff`
  (migrazioni → schema) → **vuoto** (niente drift).
- `npm run build` → **passa** (era bloccato solo da `prisma.config.ts`).
- App in esecuzione: home mostra i 3 prodotti + carosello; login admin con
  `admin@admin.com` / `Admin123!` raggiunge la dashboard.
- `npm run test:run` → 17/17 (i test unitari non dipendono dal DB).

## Note

- Operazione che cancella i dati di sviluppo (autorizzato). Il backup è la
  rete di sicurezza per un eventuale ripristino.
- `prisma/dev.db` e `prisma/dev.db.bak` restano non tracciati (dati locali).
- Niente test unitari nuovi (è infrastruttura); la verifica è quella sopra.

## Fuori scope (YAGNI)

- Upgrade a Prisma 6.
- Modifiche allo schema dei modelli.
- Gestione immagini/copertine nell'admin.
