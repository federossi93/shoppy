# Design — Setup TDD minimale (Vitest + unit test)

Data: 2026-06-22

## Obiettivo

Introdurre l'infrastruttura di testing nel progetto (oggi assente: gli unici
script sono `dev`/`build`/`lint`) partendo dal livello più semplice e di
maggior valore: **unit test su funzioni pure** con **Vitest**. Stabilire una
cartella dedicata `tests/` che rispecchia la struttura del sorgente, e coprire
gli schemi di validazione Zod esistenti come primo file di test.

## Scelte di fondo

- **Runner: Vitest.** È lo standard moderno per Next/React ed è la guida
  ufficiale bundlata in `node_modules/next/dist/docs/01-app/02-guides/testing/vitest.md`.
- **Cartella dedicata `tests/`** che rispecchia il sorgente (es.
  `tests/lib/validations.test.ts` per `lib/validations.ts`). Scala bene: ogni
  modulo sorgente avrà il suo gemello sotto `tests/`.
- **Solo funzioni pure per ora** → `environment: "node"`, niente jsdom/React
  Testing Library. Deviazione voluta dalla guida Next (che installa anche
  `jsdom` + `@vitejs/plugin-react` + Testing Library): quel toolchain serve ai
  test di *componenti*, fuori scope qui.

## Componenti

### 1. Dipendenze (dev)

```bash
npm install -D vitest vite-tsconfig-paths
```

- `vitest` — runner + API di asserzione (`describe`/`it`/`expect`).
- `vite-tsconfig-paths` — risolve l'alias `@/` (in `tsconfig.json`:
  `"paths": { "@/*": ["./*"] }`) dentro i test.

### 2. Configurazione — `vitest.config.mts` (radice)

```ts
import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: { environment: "node" },
});
```

Estensione `.mts` per forzare ESM (il progetto non ha `"type": "module"` in
`package.json`).

### 3. Script in `package.json`

```json
"test": "vitest",
"test:run": "vitest run"
```

- `test` → watch mode (rilancia ad ogni salvataggio), utile mentre sviluppi.
- `test:run` → esecuzione singola, utile per una futura CI.

### 4. Primo file di test — `tests/lib/validations.test.ts`

Casi su entrambi gli schemi di `lib/validations.ts`:

**`productSchema`:**
- prodotto valido + verifica che `price`/`stock` ricevuti come stringa vengano
  convertiti in number (`z.coerce`);
- prezzo negativo → rifiutato;
- nome vuoto → rifiutato;
- stock non intero → rifiutato;
- `categoryId` stringa vuota → `undefined` (il `preprocess`).

**`registerSchema`:**
- registrazione valida;
- password troppo corta / senza maiuscola / senza numero → rifiutate;
- `password` ≠ `confirmPassword` → rifiutato (la `.refine`, errore su
  `confirmPassword`);
- `terms` diverso da `"on"` → rifiutato.

## Nota di onestà sul "TDD"

`productSchema`/`registerSchema` esistono già: questi sono **characterization
test** (test retrofittati su codice esistente), non TDD in senso stretto. Qui
costruiamo l'infrastruttura e copriamo il codice attuale. Il vero ciclo
test-first (rosso→verde→refactor) si applicherà alla prossima funzione *nuova*.

## Note implementative

- Vitest usa esbuild/vite e **non** fa type-check: l'errore preesistente in
  `prisma.config.ts` (vedi spec eliminazione prodotto / memoria progetto) non
  influenza l'esecuzione dei test.
- I file di test vanno committati.

## Fuori scope (YAGNI)

- Test di componenti React (jsdom + Testing Library).
- Test di integrazione sul DB (Prisma + database di test).
- Test E2E automatizzati (Playwright runner).
- Pipeline CI.
- Soglie di coverage.

Sono i passi successivi naturali, da affrontare uno alla volta.
