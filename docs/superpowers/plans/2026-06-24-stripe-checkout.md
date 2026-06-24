# Stripe Checkout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementare il flusso di pagamento Stripe Checkout (hosted) con webhook, creazione ordine nel DB e pagine post-pagamento.

**Architecture:** La pagina `/checkout` è un Server Component che crea la Checkout Session e fa redirect a Stripe. Al pagamento completato, Stripe invia un webhook a `/api/webhooks/stripe` che crea l'Order nel DB e svuota il carrello. La pagina `/checkout/success` recupera i dettagli dell'ordine direttamente dall'API Stripe.

**Tech Stack:** Next.js 16 App Router, Prisma 5 + SQLite, NextAuth v5, Stripe SDK (server-side only, `stripe` npm package)

## Global Constraints

- Solo utenti autenticati: `auth()` → null → `redirect("/login")`
- Nessuna logica Stripe lato client — zero import da `@stripe/stripe-js`
- `apiVersion` Stripe: `"2025-05-28.basil"` (verbatim da spec)
- Palette: `text-ink`, `text-muted`, `text-paper`, `bg-card`, `bg-accent`, `border-ink/10`, `border-ink/20`
- Font display: `font-display` (Fraunces), body default sans (Hanken)
- Bottoni pill: `rounded-full`
- Currency: EUR, prezzi in centesimi per Stripe (`Math.round(price * 100)`)
- `OrderItem.productId` è `Int?` (nullable) — snapshot storico; il prodotto potrebbe essere eliminato in futuro

---

### Task 1: Dipendenze + Schema DB

**Files:**
- Modify: `prisma/schema.prisma`
- Install: pacchetto npm `stripe`

**Interfaces:**
- Produces: modelli Prisma `Order` e `OrderItem`, relazione `User.orders`, client Prisma aggiornato con i nuovi tipi

- [ ] **Step 1: Installare il pacchetto Stripe**

```bash
npm install stripe
```

Output atteso: `added 1 package` (o simile, nessun errore)

- [ ] **Step 2: Aggiungere i modelli a `prisma/schema.prisma`**

Aggiungere `orders Order[]` al modello `User` (dopo il campo `cart Cart?`):

```prisma
model User {
  id            Int     @id @default(autoincrement())
  email         String  @unique
  password      String
  role          String  @default("user")
  firstName     String  @default("")
  lastName      String  @default("")
  acceptedTerms Boolean @default(false)
  cart          Cart?
  orders        Order[]
}
```

Aggiungere i due nuovi modelli in fondo al file:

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
  id        Int     @id @default(autoincrement())
  orderId   Int
  order     Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  productId Int?
  name      String
  price     Float
  quantity  Int
}
```

- [ ] **Step 3: Eseguire la migrazione**

```bash
npx prisma migrate dev --name add_orders
```

Output atteso: `Your database is now in sync with your schema.`

- [ ] **Step 4: Rigenerare il client Prisma**

```bash
npx prisma generate
```

Output atteso: `Generated Prisma Client ... in Xms`

- [ ] **Step 5: Verificare TypeScript**

```bash
npx tsc --noEmit
```

Output atteso: nessun errore

- [ ] **Step 6: Commit**

```bash
git add prisma/schema.prisma prisma/migrations/ package.json package-lock.json
git commit -m "feat: schema Order/OrderItem e dipendenza stripe"
```

---

### Task 2: Infrastruttura — `lib/stripe.ts`, `lib/cart.ts`, `auth.ts`, variabili d'ambiente

**Files:**
- Create: `lib/stripe.ts`
- Modify: `lib/cart.ts`
- Modify: `types/next-auth.d.ts`
- Modify: `auth.ts`
- Modify: `.env.local`

**Interfaces:**
- Consumes: `STRIPE_SECRET_KEY` da env
- Produces:
  - `stripe` (default export da `lib/stripe.ts`) — client Stripe istanziato
  - `clearCart(userId: number): Promise<void>` export da `lib/cart.ts`
  - `session.user.id: string` disponibile in tutti i Server Components

- [ ] **Step 1: Creare `lib/stripe.ts`**

```ts
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-05-28.basil",
});

export default stripe;
```

- [ ] **Step 2: Aggiungere `clearCart` a `lib/cart.ts`**

Aggiungere in fondo al file, dopo le funzioni esistenti dell'API pubblica:

```ts
export async function clearCart(userId: number): Promise<void> {
  await writeUserLines(userId, []);
}
```

- [ ] **Step 3: Aggiornare `types/next-auth.d.ts` per esporre `session.user.id`**

Il file esiste già con il campo `role`. Aggiungere `id: string` all'interfaccia `Session.user` e `sub: string` al JWT:

```ts
import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    role: string;
  }
  interface Session {
    user: {
      id: string;
      role: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: string;
  }
}
```

- [ ] **Step 4: Aggiornare il callback `session` in `auth.ts`**

Nel file `auth.ts`, modificare il blocco `callbacks` aggiungendo `session.user.id = token.sub!`:

```ts
callbacks: {
  jwt({ token, user }) {
    if (user) {
      token.role = user.role;
    }
    return token;
  },
  session({ session, token }) {
    session.user.role = token.role as string;
    session.user.id = token.sub!;
    return session;
  },
},
```

`token.sub` contiene l'`id` dell'utente perché `authorize()` in `auth.ts` restituisce `{ id: String(user.id), ... }` e NextAuth lo mappa automaticamente in `token.sub`.

- [ ] **Step 5: Aggiungere variabili d'ambiente a `.env.local`**

Aggiungere in fondo a `.env.local`:

```
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
STRIPE_WEBHOOK_SECRET="whsec_PLACEHOLDER"
```

**Nota:** `STRIPE_WEBHOOK_SECRET` sarà sostituito con il valore reale nel Task 3 quando si avvia la Stripe CLI. Per ora il placeholder è sufficiente per passare il type check.

- [ ] **Step 6: Verificare TypeScript**

```bash
npx tsc --noEmit
```

Output atteso: nessun errore

- [ ] **Step 7: Commit**

```bash
git add lib/stripe.ts lib/cart.ts types/next-auth.d.ts auth.ts .env.local
git commit -m "feat: singleton stripe, clearCart, session.user.id"
```

---

### Task 3: Webhook `/api/webhooks/stripe/route.ts`

**Files:**
- Create: `app/api/webhooks/stripe/route.ts`

**Interfaces:**
- Consumes:
  - `stripe` da `@/lib/stripe`
  - `prisma` da `@/lib/prisma`
  - `clearCart(userId: number)` da `@/lib/cart`
  - `STRIPE_WEBHOOK_SECRET` da env
- Produces: endpoint `POST /api/webhooks/stripe` che gestisce `checkout.session.completed`

- [ ] **Step 1: Avviare la Stripe CLI e aggiornare il webhook secret**

In un terminale separato (lasciarlo aperto durante lo sviluppo):

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

La CLI stampa una riga tipo:
```
> Ready! Your webhook signing secret is whsec_abc123...
```

Copiare quel valore in `.env.local`:
```
STRIPE_WEBHOOK_SECRET="whsec_abc123..."
```

Riavviare il server dev (`npm run dev`) per caricare la nuova variabile.

- [ ] **Step 2: Creare `app/api/webhooks/stripe/route.ts`**

```ts
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import stripe from "@/lib/stripe";
import prisma from "@/lib/prisma";
import { clearCart } from "@/lib/cart";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const sig = request.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch (err) {
    return NextResponse.json(
      { error: `Webhook error: ${err instanceof Error ? err.message : "Unknown"}` },
      { status: 400 },
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.CheckoutSession;

    const userId = parseInt(session.metadata?.userId ?? "", 10);
    if (isNaN(userId)) {
      return NextResponse.json({ error: "Invalid userId in metadata" }, { status: 400 });
    }

    const expanded = await stripe.checkout.sessions.retrieve(session.id, {
      expand: ["line_items.data.price"],
    });

    const lineItems = expanded.line_items?.data ?? [];
    const shipping = session.shipping_details;

    await prisma.order.create({
      data: {
        userId,
        stripeSessionId: session.id,
        status: "paid",
        total: (session.amount_total ?? 0) / 100,
        shippingName: shipping?.name ?? null,
        shippingLine1: shipping?.address?.line1 ?? null,
        shippingCity: shipping?.address?.city ?? null,
        shippingPostal: shipping?.address?.postal_code ?? null,
        shippingCountry: shipping?.address?.country ?? null,
        items: {
          create: lineItems.map((item) => ({
            name: item.description ?? "",
            price: (item.price?.unit_amount ?? 0) / 100,
            quantity: item.quantity ?? 1,
          })),
        },
      },
    });

    await clearCart(userId);
  }

  return NextResponse.json({ received: true });
}
```

- [ ] **Step 3: Verificare TypeScript**

```bash
npx tsc --noEmit
```

Output atteso: nessun errore

- [ ] **Step 4: Test integrazione con Stripe CLI**

Con la Stripe CLI che ascolta (Step 1), triggerare un evento di test:

```bash
stripe trigger checkout.session.completed
```

Nel terminale della CLI dovresti vedere:
```
2026-06-24 ... [200] POST http://localhost:3000/api/webhooks/stripe
```

Nel terminale del server dev non devono apparire errori. Verificare nel DB che un `Order` sia stato creato:

```bash
npx prisma studio
```

Aprire `http://localhost:5555` e controllare la tabella `Order`.

**Nota:** L'evento sintetico di `stripe trigger` non ha un `userId` reale nel metadata, quindi il webhook ritornerà 400 per `Invalid userId in metadata` — questo è il comportamento atteso per un trigger sintetico. Il test reale avviene nel Task 5 con il flusso completo.

- [ ] **Step 5: Commit**

```bash
git add app/api/webhooks/stripe/route.ts
git commit -m "feat: webhook stripe checkout.session.completed"
```

---

### Task 4: Pagina `/checkout/page.tsx` — redirect a Stripe

**Files:**
- Modify: `app/(shop)/checkout/page.tsx`

**Interfaces:**
- Consumes:
  - `auth()` da `@/auth` → `session.user.id: string`, `session.user.email: string`
  - `getCart()` da `@/lib/cart` → `CartView { items: CartItemView[], total: number }`
  - `stripe` da `@/lib/stripe`
  - `NEXT_PUBLIC_BASE_URL` da env
- Produces: route `/checkout` che redirige a Stripe hosted page

- [ ] **Step 1: Sostituire il contenuto di `app/(shop)/checkout/page.tsx`**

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
    metadata: { userId: session.user.id },
    success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/cancel`,
  });

  redirect(stripeSession.url!);
}
```

- [ ] **Step 2: Verificare TypeScript**

```bash
npx tsc --noEmit
```

Output atteso: nessun errore

- [ ] **Step 3: Test browser**

1. Assicurarsi di essere loggati e di avere almeno un prodotto nel carrello
2. Navigare a `http://localhost:3000/cart`
3. Cliccare "Procedi all'ordine"
4. Verificare il redirect alla pagina Stripe (URL `https://checkout.stripe.com/...`)
5. Verificare che la pagina Stripe mostri gli articoli corretti con prezzi in EUR
6. Verificare che il form richieda indirizzo di spedizione

- [ ] **Step 4: Commit**

```bash
git add app/(shop)/checkout/page.tsx
git commit -m "feat: pagina checkout con redirect a Stripe"
```

---

### Task 5: Pagine `/checkout/success` e `/checkout/cancel`

**Files:**
- Create: `app/(shop)/checkout/success/page.tsx`
- Create: `app/(shop)/checkout/cancel/page.tsx`

**Interfaces:**
- Consumes:
  - `stripe` da `@/lib/stripe`
  - `searchParams: Promise<{ session_id?: string }>` (Next.js 16 — searchParams è una Promise)
- Produces: route `/checkout/success` e `/checkout/cancel`

- [ ] **Step 1: Creare `app/(shop)/checkout/success/page.tsx`**

```tsx
import { redirect } from "next/navigation";
import Link from "next/link";
import stripe from "@/lib/stripe";

export default async function CheckoutSuccess({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;
  if (!session_id) redirect("/");

  let session: Awaited<ReturnType<typeof stripe.checkout.sessions.retrieve>>;
  try {
    session = await stripe.checkout.sessions.retrieve(session_id, {
      expand: ["line_items.data.price"],
    });
  } catch {
    redirect("/");
  }

  const items = session.line_items?.data ?? [];
  const shipping = session.shipping_details;
  const ref = session_id.slice(-8).toUpperCase();

  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="font-display text-3xl font-light text-ink">
        Ordine confermato
      </h1>
      <p className="mt-2 text-sm text-muted">Riferimento: #{ref}</p>

      {shipping && (
        <div className="mt-8 border-t border-ink/10 pt-6">
          <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-muted">
            Indirizzo di spedizione
          </p>
          <p className="text-sm text-ink">{shipping.name}</p>
          <p className="text-sm text-muted">
            {shipping.address?.line1}
            {shipping.address?.line2 ? `, ${shipping.address.line2}` : ""}
          </p>
          <p className="text-sm text-muted">
            {shipping.address?.city} {shipping.address?.postal_code} —{" "}
            {shipping.address?.country}
          </p>
        </div>
      )}

      <div className="mt-8 border-t border-ink/10 pt-6">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-muted">
          Articoli
        </p>
        <ul className="divide-y divide-ink/10">
          {items.map((item) => (
            <li key={item.id} className="flex justify-between py-3 text-sm">
              <span className="text-ink">
                {item.description} × {item.quantity}
              </span>
              <span className="text-muted">
                € {((item.amount_total ?? 0) / 100).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-ink/10 pt-4">
        <span className="text-sm uppercase tracking-[0.2em] text-muted">
          Totale
        </span>
        <span className="font-display text-2xl font-light text-ink">
          € {((session.amount_total ?? 0) / 100).toFixed(2)}
        </span>
      </div>

      <Link
        href="/"
        className="mt-8 inline-block rounded-full bg-accent px-6 py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-paper transition-colors hover:bg-ink"
      >
        Torna allo shop
      </Link>
    </main>
  );
}
```

- [ ] **Step 2: Creare `app/(shop)/checkout/cancel/page.tsx`**

```tsx
import Link from "next/link";

export default function CheckoutCancel() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 text-center">
      <h1 className="font-display text-3xl font-light text-ink">
        Pagamento annullato
      </h1>
      <p className="mt-4 text-muted">Nessun importo è stato addebitato.</p>
      <Link
        href="/cart"
        className="mt-8 inline-block text-sm text-muted transition-colors hover:text-accent"
      >
        ← Torna al carrello
      </Link>
    </main>
  );
}
```

- [ ] **Step 3: Verificare TypeScript**

```bash
npx tsc --noEmit
```

Output atteso: nessun errore

- [ ] **Step 4: Test E2E completo con carta di test Stripe**

1. Avere la Stripe CLI che ascolta: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`
2. Aggiungere prodotti al carrello da `http://localhost:3000`
3. Cliccare "Procedi all'ordine" → redirect a Stripe
4. Usare la carta di test: `4242 4242 4242 4242`, exp `12/30`, CVC `123`
5. Inserire un indirizzo di spedizione di test (es. Via Roma 1, Milano, 20100, IT)
6. Cliccare "Paga"
7. Verificare redirect a `/checkout/success?session_id=cs_test_...`
8. Verificare che la pagina mostri:
   - Riferimento ordine (8 caratteri)
   - Indirizzo di spedizione inserito
   - Lista articoli con prezzi
   - Totale
9. Verificare che il carrello sia stato svuotato (tornare a `/cart`)
10. Verificare nel DB (`npx prisma studio`) che sia stato creato un `Order` con `status: "paid"` e gli `OrderItem` corrispondenti

- [ ] **Step 5: Test pagina cancel**

1. Avviare un checkout dal carrello
2. Sulla pagina Stripe cliccare "← Back" o chiudere e navigare manualmente a `/checkout/cancel`
3. Verificare heading "Pagamento annullato" e link "← Torna al carrello"

- [ ] **Step 6: Commit**

```bash
git add app/(shop)/checkout/success/page.tsx app/(shop)/checkout/cancel/page.tsx
git commit -m "feat: pagine checkout success e cancel"
```