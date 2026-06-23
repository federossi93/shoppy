# Design: Carrello (modello ibrido guest/utente)

Data: 2026-06-23
Stato: approvato, pronto per il piano di implementazione

## Obiettivo

Implementare un carrello "fatto sul serio" per shoppy: l'ospite non loggato può
aggiungere prodotti; al login il suo carrello viene fuso in quello persistito nel
DB. Niente attrito da login obbligatorio, ma persistenza tra dispositivi per gli
utenti registrati.

## Contesto tecnico

- Next.js **16.2.9** (App Router). Le mutazioni si fanno con **Server Actions**
  (`'use server'`). I cookie si leggono/scrivono con `await cookies()` da
  `next/headers`. La UI si rinfresca con `revalidatePath()` / `refresh()` da
  `next/cache` (non più `router.refresh()`).
- Auth.js v5 (NextAuth), provider Credentials, strategia JWT. Login con form custom.
- Prisma su SQLite. Modelli esistenti: `User`, `Category`, `Product`, `ProductImage`.

## Decisioni di fondo

1. **Modello ibrido**: ospite → carrello in cookie; utente → carrello nel DB.
2. **Storage ospite = cookie `httpOnly` leggero**: JSON `[{productId, quantity}]`.
   Nessuna riga DB finché non si fa login. (Scartato: carrello anonimo nel DB con
   token — più potente ma troppo macchinario per ora; volendo si introduce in
   futuro toccando solo `lib/cart.ts`.)
3. **Nessun prezzo nel carrello**: `CartItem`/cookie salvano solo `productId` +
   `quantity`. Il prezzo si legge live dal `Product`. Lo snapshot del prezzo
   avverrà solo alla creazione dell'**Ordine** (fuori scope qui).
4. **Stock insufficiente → si tappa alla quantità disponibile** (non errore bloccante).
5. **Dopo il login → redirect a `/cart`**.

## Architettura

### Modelli Prisma (nuova migration)

```prisma
model Cart {
  id        Int        @id @default(autoincrement())
  userId    Int        @unique
  user      User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  items     CartItem[]
  updatedAt DateTime   @updatedAt
}

model CartItem {
  id        Int     @id @default(autoincrement())
  cartId    Int
  cart      Cart    @relation(fields: [cartId], references: [id], onDelete: Cascade)
  productId Int
  product   Product @relation(fields: [productId], references: [id])
  quantity  Int
  @@unique([cartId, productId])
}
```

- `Cart.userId @unique`: un carrello per utente.
- `@@unique([cartId, productId])`: stesso prodotto = una riga, si aggiorna la
  quantità (no duplicati).
- Aggiungere la relazione inversa su `User` e `Product` come richiesto da Prisma.

### Servizio carrello — `lib/cart.ts` (cuore del design)

Unica porta d'accesso al carrello. Solo questo modulo sa se l'utente è ospite o
loggato e decide se leggere/scrivere su cookie o DB. Il resto dell'app non lo sa.

API esposta:

- `getCart()` → articoli normalizzati con prezzo/stock live + totale.
- `addItem(productId, qty)` → upsert con somma quantità, cap allo stock.
- `updateItem(productId, qty)` → imposta quantità (0 = rimuove), cap allo stock.
- `removeItem(productId)`
- `clearCart()`
- `mergeGuestCartIntoUser(userId, guestItems)`

Regole interne valide per **entrambi** i rami (ospite e utente):

1. **Controllo stock live** prima di scrivere; quantità tappata a `product.stock`.
2. **Prodotto valido**: deve esistere ed essere `active`. Mai fidarsi del
   `productId` dal client.
3. **Upsert**: prodotto già presente → somma alla quantità esistente.

Cookie ospite:

```ts
store.set('guest_cart', JSON.stringify(cart), {
  httpOnly: true,
  sameSite: 'lax',
  maxAge: 60 * 60 * 24 * 30, // 30 giorni
})
```

### Server Actions — `app/(shop)/cart/actions.ts`

Strato sottile: validano input, chiamano il servizio, rinfrescano la UI. Nessuna
logica di carrello qui.

- `addToCartAction`, `updateQtyAction`, `removeFromCartAction`.
- Dopo la mutazione: `revalidatePath('/cart')` + `revalidatePath('/', 'layout')`
  (quest'ultimo perché il badge sta nel layout condiviso).
- **Sicurezza**: una Server Action è raggiungibile via POST diretto, non solo dal
  form. Ogni action e ogni funzione del servizio valida input e permessi da sé.

### Merge al login — nella Server Action di login

```
loginAction(prev, formData):
  guestItems = readGuestCartCookie()        # PRIMA del signIn
  res = await signIn('credentials', { ...creds, redirect: false })
  if !res.ok: return { error }
  user = prisma.user.findUnique({ where: { email } })
  await mergeGuestCartIntoUser(user.id, guestItems)
  cookieStore.delete('guest_cart')
  redirect('/cart')
```

Regola di merge: per ogni prodotto del cookie, somma la quantità a quella già nel
carrello DB (upsert), tappando allo stock. Stesso prodotto in entrambi → un'unica
riga con quantità sommate.

Motivo della scelta: la Server Action di login ha accesso pulito ai cookie e sa
chi sta entrando; evita i problemi di gestione cookie nei callback di Auth.js e il
timing della sessione nello stesso request.

### UI

1. **Pagina carrello** `app/(shop)/cart/page.tsx` — Server Component. Chiama
   `getCart()`, mostra righe (immagine, nome, prezzo live, subtotale) e totale.
   Bottoni +/− e rimuovi come `<form action={...}>`. Funziona anche senza JS.
2. **Bottone "Aggiungi al carrello"** — Client Component nella pagina prodotto.
   `useActionState(addToCartAction)` per spinner e messaggi (es. stock insufficiente).
3. **Badge header** — Server Component nel layout `(shop)` che chiama `getCart()`
   e mostra il conteggio. Reattivo grazie a `revalidatePath('/', 'layout')` nelle
   action.

## Testing

`lib/cart.ts` è logica isolata → test unitari sul cuore:

- aggiungi due volte lo stesso prodotto → quantità sommata;
- richiesta oltre stock → tappata alla disponibilità;
- merge fonde correttamente sommando le quantità;
- prodotto inattivo / inesistente → rifiutato.

## Fuori scope (lavori futuri)

- Creazione dell'**Ordine** e snapshot del prezzo al checkout.
- Carrello anonimo persistito nel DB (evoluzione dello storage ospite).
- Email per carrello abbandonato, analytics.
