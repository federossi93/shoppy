# Setup TDD minimale (Vitest) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Introdurre l'infrastruttura di testing con Vitest e coprire con unit test gli schemi di validazione Zod esistenti, in una cartella dedicata `tests/`.

**Architecture:** Vitest come runner (`environment: "node"`, niente DOM perché testiamo solo funzioni pure), alias `@/` risolto via `vite-tsconfig-paths`. Cartella `tests/` che rispecchia il sorgente; primo file `tests/lib/validations.test.ts` con casi su `productSchema` e `registerSchema`.

**Tech Stack:** Vitest, vite-tsconfig-paths, TypeScript 5, Zod 4.

## Global Constraints

- **Runner = Vitest.** Dipendenze dev ESATTAMENTE: `vitest` e `vite-tsconfig-paths`. NON installare jsdom, @vitejs/plugin-react o Testing Library (fuori scope: sono per i test di componenti).
- **Config:** file `vitest.config.mts` alla radice, `plugins: [tsconfigPaths()]`, `test: { environment: "node" }`.
- **Script package.json:** `"test": "vitest"` e `"test:run": "vitest run"`. Mantenere invariati `dev`/`build`/`lint`.
- **Cartella test dedicata `tests/`** speculare al sorgente: il file è `tests/lib/validations.test.ts` (testa `lib/validations.ts`).
- **Import via alias:** usare `import { ... } from "@/lib/validations"` (in `tsconfig.json`: `"paths": { "@/*": ["./*"] }`).
- **Natura dei test:** `productSchema`/`registerSchema` ESISTONO già → sono *characterization test*, non TDD test-first. Quindi al primo run i test devono **passare** (verde), non fallire. Non inventare uno step "verifica che fallisca" sul comportamento.
- **Vitest non fa type-check:** l'errore preesistente in `prisma.config.ts` NON influisce sull'esecuzione dei test. Verificare i test con `npm run test:run`, non con `tsc`.
- Commenti/descrizioni dei test in italiano, coerenti col codice.

---

### Task 1: Setup Vitest + unit test di `productSchema`

**Files:**
- Modify: `package.json` (devDependencies + scripts)
- Create: `vitest.config.mts`
- Create: `tests/lib/validations.test.ts`

**Interfaces:**
- Consumes: `productSchema` da `@/lib/validations` — Zod schema con campi `name` (string, min 1), `price` (coerce number, min 0), `stock` (coerce number, int, min 0), `description?`, `image?`, `categoryId` (preprocess: `""`/null → `undefined`, altrimenti coerce int optional). Si usa con `productSchema.safeParse(input)` → `{ success: boolean; data?; error? }`.
- Produces: il file `tests/lib/validations.test.ts` (a cui il Task 2 aggiunge il blocco `registerSchema`); la toolchain Vitest funzionante.

- [ ] **Step 1: Installare le dipendenze dev**

Run:
```bash
npm install -D vitest vite-tsconfig-paths
```
Expected: installazione senza errori; `vitest` e `vite-tsconfig-paths` compaiono in `devDependencies` di `package.json`.

- [ ] **Step 2: Creare `vitest.config.mts`**

Create `vitest.config.mts`:
```ts
import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: { environment: "node" },
});
```

- [ ] **Step 3: Aggiungere gli script di test a `package.json`**

Nella sezione `"scripts"`, aggiungere `test` e `test:run` lasciando invariati gli altri:
```json
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "test": "vitest",
    "test:run": "vitest run"
  },
```

- [ ] **Step 4: Scrivere il file di test con i casi di `productSchema`**

Create `tests/lib/validations.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { productSchema } from "@/lib/validations";

describe("productSchema", () => {
  it("accetta un prodotto valido e converte price/stock da stringa a number", () => {
    // i form HTML mandano stringhe: z.coerce deve convertirle
    const result = productSchema.safeParse({
      name: "MacBook",
      price: "999.90",
      stock: "5",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.price).toBe(999.9);
      expect(result.data.stock).toBe(5);
    }
  });

  it("rifiuta un prezzo negativo", () => {
    const result = productSchema.safeParse({ name: "X", price: "-1", stock: "0" });
    expect(result.success).toBe(false);
  });

  it("rifiuta il nome vuoto", () => {
    const result = productSchema.safeParse({ name: "", price: "1", stock: "1" });
    expect(result.success).toBe(false);
  });

  it("rifiuta uno stock non intero", () => {
    const result = productSchema.safeParse({ name: "X", price: "1", stock: "1.5" });
    expect(result.success).toBe(false);
  });

  it("trasforma categoryId stringa vuota in undefined", () => {
    const result = productSchema.safeParse({
      name: "X",
      price: "1",
      stock: "1",
      categoryId: "",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.categoryId).toBeUndefined();
    }
  });
});
```

- [ ] **Step 5: Eseguire i test — devono passare (codice già esistente)**

Run: `npm run test:run`
Expected: PASS, 5 test verdi nel file `tests/lib/validations.test.ts`. (Sono characterization test su codice esistente: il verde è atteso.)

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json vitest.config.mts tests/lib/validations.test.ts
git commit -m "test: setup Vitest + unit test productSchema"
```

---

### Task 2: Unit test di `registerSchema`

**Files:**
- Modify: `tests/lib/validations.test.ts` (aggiunge il blocco `registerSchema`)

**Interfaces:**
- Consumes: `registerSchema` da `@/lib/validations` — Zod schema con `firstName`/`lastName` (string min 1), `email` (email), `password` (min 8 + regex maiuscola/minuscola/numero/speciale), `confirmPassword` (string), `terms` (literal `"on"`), più `.refine` che impone `password === confirmPassword` con errore su path `confirmPassword`. Si usa con `registerSchema.safeParse(input)`.
- Produces: copertura completa di `validations.ts`.

- [ ] **Step 1: Aggiungere l'import di `registerSchema`**

In `tests/lib/validations.test.ts`, modificare la prima riga di import per includere `registerSchema`:
```ts
import { productSchema, registerSchema } from "@/lib/validations";
```

- [ ] **Step 2: Aggiungere il blocco di test `registerSchema` in fondo al file**

Dopo il `describe("productSchema", ...)` esistente, aggiungere:
```ts
describe("registerSchema", () => {
  // oggetto valido di base; ogni test ne cambia un pezzo
  const valid = {
    firstName: "Mario",
    lastName: "Rossi",
    email: "mario@example.com",
    password: "Password1!",
    confirmPassword: "Password1!",
    terms: "on",
  };

  it("accetta una registrazione valida", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it("rifiuta una password troppo corta", () => {
    const result = registerSchema.safeParse({
      ...valid,
      password: "Ab1!",
      confirmPassword: "Ab1!",
    });
    expect(result.success).toBe(false);
  });

  it("rifiuta una password senza maiuscola", () => {
    const result = registerSchema.safeParse({
      ...valid,
      password: "password1!",
      confirmPassword: "password1!",
    });
    expect(result.success).toBe(false);
  });

  it("rifiuta una password senza numero", () => {
    const result = registerSchema.safeParse({
      ...valid,
      password: "Password!",
      confirmPassword: "Password!",
    });
    expect(result.success).toBe(false);
  });

  it("rifiuta password che non coincidono, con errore su confirmPassword", () => {
    const result = registerSchema.safeParse({
      ...valid,
      confirmPassword: "Diversa1!",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const suConfirm = result.error.issues.some((i) =>
        i.path.includes("confirmPassword"),
      );
      expect(suConfirm).toBe(true);
    }
  });

  it("rifiuta se i termini non sono accettati", () => {
    const result = registerSchema.safeParse({ ...valid, terms: "off" });
    expect(result.success).toBe(false);
  });
});
```

- [ ] **Step 3: Eseguire i test — devono passare**

Run: `npm run test:run`
Expected: PASS, 11 test verdi totali (5 `productSchema` + 6 `registerSchema`).

- [ ] **Step 4: Commit**

```bash
git add tests/lib/validations.test.ts
git commit -m "test: unit test registerSchema (validazioni complete)"
```

---

## Self-Review

**Spec coverage:**
- Dipendenze `vitest` + `vite-tsconfig-paths` → Task 1 Step 1. ✓
- `vitest.config.mts` con tsconfigPaths + environment node → Task 1 Step 2. ✓
- Script `test` + `test:run` → Task 1 Step 3. ✓
- Cartella `tests/` speculare, file `tests/lib/validations.test.ts` → Task 1/2. ✓
- Casi `productSchema` (valido+coerce, prezzo negativo, nome vuoto, stock non intero, categoryId vuoto) → Task 1 Step 4. ✓
- Casi `registerSchema` (valido, password corta/senza maiuscola/senza numero, mismatch via refine, termini) → Task 2 Step 2. ✓
- Natura characterization (verde atteso, no step "fallisce") → riflessa negli Step di run. ✓
- Fuori scope (componenti/DB/E2E/CI/coverage) → non presenti. ✓

**Placeholder scan:** nessun TBD/TODO; ogni step ha codice o comando reale con output atteso. ✓

**Type consistency:** `productSchema`/`registerSchema` usati via `safeParse(...)` coerentemente; il file `tests/lib/validations.test.ts` creato nel Task 1 ed esteso nel Task 2 (import aggiornato nel Task 2 Step 1). Conteggi test coerenti (5 → 11). ✓
