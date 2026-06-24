# Stripe Checkout — Design Spec

**Data:** 2026-06-24  
**Status:** Approved

## Overview

Implementare il flusso di pagamento con Stripe Checkout (hosted) per l'e-commerce Shoppy. L'utente viene rediretto alla pagina di pagamento ospitata da Stripe, che raccoglie carta di credito e indirizzo di spedizione. Il webhook Stripe conferma il pagamento e crea l'ordine nel DB. Solo utenti autenticati possono procedere al checkout.

## Vincoli

- Solo utenti autenticati: se non loggato, redirect a `/login`
- Pagamenti di test con chiavi `pk_test_...` / `sk_test_...`
- Stack: Next.js 16 App Router, Prisma SQLite, NextAuth v5, Stripe SDK server-side only
- Nessuna logica Stripe lato client (niente `@stripe/stripe-js`)

## Database

Aggiungere a `prisma/schema.prisma`:

```prisma
model Order {
  id              Int         @id @default(autoincrement())
  userId          Int
  user            User        @relation(fields: [userId], references: [id])
  stripeSessionId String      @unique
  status          String      @default("pending")
  total           Float
  shippingName    String?
  shippingLine1   String?
  shippingCity    String?
  shippingPostal  String?
  shippingCountry String?
  createdAt       DateTime    @default(now())
  items           OrderItem[]
}

model OrderItem {
  id        Int    @id @default(autoincrement())
  orderId   Int
  order     Order  @relation(fields: [orderId], references: [id], onDelete: Cascade)
  productId Int
  name      String
  price     Float
  quantity  Int
}
```

Relazione su `User`:
```prisma
orders Order[]
```

`OrderItem.name` e `OrderItem.price` sono snapshot al momento dell'acquisto — immuni da future modifiche al prodotto.

Migrazione: `npx prisma migrate dev --name add_orders`

## Variabili d'ambiente

Aggiungere a `.env.local`:
```
STRIPE_WEBHOOK_SECRET="whsec_..."
```

`NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` e `STRIPE_SECRET_KEY` sono già presenti.

Il `STRIPE_WEBHOOK_SECRET` si ottiene avviando la Stripe CLI:
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```
La CLI stampa `whsec_...` all'avvio — copiarlo in `.env.local`.

## Flusso

```
[Cart] "Procedi all'ordine" → /checkout
         ↓
[/checkout page.tsx] Server Component
  • auth() → null → redirect('/login')
  • getCart() → vuoto → redirect('/cart')
  • stripe.checkout.sessions.create({...})
  • redirect(session.url)
         ↓
[Stripe hosted page] — carta + indirizzo spedizione
         ↓  (due eventi paralleli)
   ┌──────────────────────────┐   ┌─────────────────────────────┐
   │ redirect →               │   │ POST /api/webhooks/stripe   │
   │ /checkout/success        │   │ evento: checkout.session.   │
   │ ?session_id=cs_...       │   │ completed                   │
   │                          │   │ • verifica firma Stripe     │
   │ recupera dettagli da     │   │ • crea Order + OrderItems   │
   │ Stripe API direttamente  │   │ • svuota carrello utente    │
   └──────────────────────────┘   └─────────────────────────────┘
```

## Route API

### `POST /api/webhooks/stripe/route.ts`

- Legge il body raw (`request.text()`) — necessario per la verifica firma
- `stripe.webhooks.constructEvent(body, sig, STRIPE_WEBHOOK_SECRET)`
- Gestisce solo `checkout.session.completed`:
  1. Recupera `userId` da `session.metadata.userId`
  2. Recupera la sessione espansa: `stripe.checkout.sessions.retrieve(id, { expand: ['line_items.data.price'] })`
  3. Crea `Order` in DB con `status: "paid"`, shipping address, items snapshot
  4. Svuota carrello utente: `clearCart(userId)` (funzione pubblica in `lib/cart.ts`)
- Restituisce 200 per tutti gli altri eventi (Stripe riprova in caso di errore)

## `lib/stripe.ts`

Singleton del client Stripe (pattern identico a `lib/prisma.ts`):

```ts
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-05-28.basil",
});

export default stripe;
```

## Pagine

### `/checkout/page.tsx`

Server Component senza UI — crea la sessione e redirige:

```tsx
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getCart } from "@/lib/cart";
import stripe from "@/lib/stripe";

export default async function Checkout() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const cart = await getCart();
  if (cart.items.length === 0) redirect("/cart");

  const userId = session.user.id; // ricavato dal token JWT

  const stripeSession = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: session.user.email!,
    line_items: cart.items.map((item) => ({
      price_data: {
        currency: "eur",
        unit_amount: Math.round(item.price * 100),
        product_data: { name: item.name },
      },
      quantity: item.quantity,
    })),
    shipping_address_collection: {
      allowed_countries: ["IT", "DE", "FR", "ES", "GB", "NL", "BE", "AT", "CH"],
    },
    metadata: { userId: String(userId) },
    success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/cancel`,
  });

  redirect(stripeSession.url!);
}
```

**Nota su `session.user.id`:** In NextAuth v5 con Credentials, l'`id` restituito da `authorize()` va nell'JWT come `token.sub`. Va esposto nella session callback in `auth.ts`:

```ts
callbacks: {
  jwt({ token, user }) {
    if (user) token.role = user.role;
    return token;
  },
  session({ session, token }) {
    session.user.role = token.role as string;
    session.user.id = token.sub!; // token.sub = id dall'authorize()
    return session;
  },
},
```

### `/checkout/success/page.tsx`

Server Component. Riceve `searchParams.session_id` dall'URL e recupera la sessione Stripe:

```ts
stripe.checkout.sessions.retrieve(sessionId, {
  expand: ["line_items.data.price.product", "shipping_details"],
})
```

Se `session_id` è assente o non corrisponde a una sessione valida → redirect `/`.

Mostra:
- Heading "Ordine confermato"
- Numero di riferimento: ultimi 8 caratteri del `session_id`
- Indirizzo di spedizione (da `session.shipping_details`)
- Lista articoli: nome, quantità, prezzo unitario
- Totale pagato (`session.amount_total / 100`)
- Link "Torna allo shop"

### `/checkout/cancel/page.tsx`

Pagina semplice:
- Heading "Pagamento annullato"
- Messaggio: "Nessun importo è stato addebitato."
- Link "Torna al carrello"

## File coinvolti

| File | Operazione |
|------|-----------|
| `prisma/schema.prisma` | Aggiungere `Order`, `OrderItem`, relazione su `User` |
| `prisma/migrations/` | Generata da `prisma migrate dev` |
| `lib/stripe.ts` | Singleton client Stripe |
| `lib/cart.ts` | Aggiungere funzione pubblica `clearCart(userId: number)` |
| `auth.ts` | Esporre `session.user.id` via `token.sub` nel callback session |
| `app/api/webhooks/stripe/route.ts` | Webhook `checkout.session.completed` |
| `app/(shop)/checkout/page.tsx` | Sostituire placeholder con redirect a Stripe |
| `app/(shop)/checkout/success/page.tsx` | Pagina di conferma ordine |
| `app/(shop)/checkout/cancel/page.tsx` | Pagina pagamento annullato |
| `.env.local` | `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_BASE_URL` |

## Variabile `NEXT_PUBLIC_BASE_URL`

Aggiungere a `.env.local`:
```
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
```

Usata per costruire `success_url` e `cancel_url` nella Checkout Session.

## Fuori scope

- Pagina storico ordini per l'utente
- Gestione rimborsi
- Stock decrement al pagamento (può essere aggiunto dopo)
- Email di conferma ordine
- Dashboard admin per visualizzare ordini