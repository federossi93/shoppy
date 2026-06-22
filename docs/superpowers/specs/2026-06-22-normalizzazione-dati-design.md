# Design — Normalizzazione dati (data hygiene)

Data: 2026-06-22

## Obiettivo

Evitare dati "sporchi" nel DB normalizzando gli input al confine di validazione
(schemi Zod), così la pulizia è centralizzata e vale ovunque lo schema è usato.

Distinzione chiave:
- **Nomi di persona** (nome/cognome) → iniziale maiuscola per parola, resto
  minuscolo.
- **Email** → trim + minuscolo (integrità: il campo è `@unique`; senza questo
  `Mario@X.com` e `mario@x.com` creerebbero account duplicati / login che non
  combaciano).
- **Altri campi testo** (nomi prodotto, descrizioni, ecc.) → solo `trim`
  (NIENTE capitalize: "MacBook" non deve diventare "Macbook").
- **Password** → NON toccata (trim/transform su una password è rischioso).

## Componenti

### 1. `lib/format.ts` (nuovo) — helper puro

```ts
capitalizeName(value: string): string
```
Trim della stringa, poi ogni parola (separata da spazi) con la prima lettera
maiuscola e il resto minuscolo. Es.: `"mARIO  rossi"` → `"Mario Rossi"`,
`"  anna maria "` → `"Anna Maria"`, `""` → `""`. Funzione pura → costruita in
**TDD** (test prima).

Limite noto/accettato: non gestisce casi particolari (es. "McDonald",
"d'Angelo", particelle "de"/"van") — fuori scope.

### 2. `lib/validations.ts` — trasformazioni Zod

- `registerSchema`:
  - `firstName`, `lastName`: `.trim()` + validazione `min(1)` + `transform(capitalizeName)`.
  - `email`: trim + minuscolo, mantenendo la validazione email.
  - `password`: invariata.
  - `terms`/`confirmPassword`: invariati.
- `productSchema`:
  - `name`: `.trim()` + `min(1)`.
  - `description`, `image`: `.trim()` (restano opzionali).
  - `price`, `stock`, `categoryId`: invariati.

I valori trasformati finiscono in `validatedFields.data`, quindi le action
(`register`, `createProduct`, `updateProduct`) salvano automaticamente i dati
normalizzati senza modifiche.

### 3. `auth.ts` (authorize) — coerenza email nel login

Normalizzare l'email (trim + minuscolo) **prima** del `findUnique`, così un
login con `Mario@X.com` ritrova l'utente salvato come `mario@x.com`. Senza
questo, la normalizzazione email della registrazione sarebbe monca.

## Testing

- `capitalizeName` → `tests/lib/format.test.ts` (unit, TDD): parola singola,
  multi-parola, input misto maiuscole/minuscole, spazi esterni, stringa vuota.
- Estendere `tests/lib/validations.test.ts`: `registerSchema` capitalizza
  nome/cognome e abbassa+trimma l'email; `productSchema` trimma il nome
  (es. `"  Vaso "` → `"Vaso"`).

## Dati esistenti

Già puliti (admin email minuscola, prodotti coerenti) → nessuna migrazione /
normalizzazione retroattiva necessaria. Vale per i nuovi inserimenti.

## Fuori scope (YAGNI)

- Normalizzazione retroattiva dei record esistenti.
- Gestione avanzata di nomi con particelle/apostrofi/maiuscole interne.
- Normalizzazione di campi non citati.
