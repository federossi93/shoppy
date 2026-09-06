# Shoppy

Concept store full-stack pensato come progetto portfolio: catalogo filtrabile,
carrello, checkout Stripe e dashboard per prodotti, ordini e utenti.

## Funzionalità

- catalogo responsive con ricerca, filtri, ordinamento e carosello;
- autenticazione e carrello persistente;
- checkout Stripe in modalità test con ordini creati via webhook;
- dashboard con gestione catalogo, stato degli ordini e ruoli;
- ruolo `recruiter` dimostrativo, senza permessi sugli account admin.

## Stack

Next.js 16, React 19, TypeScript, Tailwind CSS, Prisma, SQLite, NextAuth e Stripe.

## Avvio locale

```bash
npm install
cp .env.example .env
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

Apri [http://localhost:3000](http://localhost:3000).

Genera `AUTH_SECRET` con:

```bash
openssl rand -base64 32
```

Le variabili `RECRUITER_EMAIL` e `RECRUITER_PASSWORD` sono facoltative: se
valorizzate prima del seed, creano l'account dimostrativo.

## Stripe in locale

Usa esclusivamente chiavi sandbox. Inserisci `STRIPE_SECRET_KEY` nel file
ambiente, quindi avvia il forwarding degli eventi:

```bash
stripe login
stripe listen --events checkout.session.completed \
  --forward-to localhost:3000/api/webhooks/stripe
```

Copia il valore `whsec_...` mostrato dalla CLI in `STRIPE_WEBHOOK_SECRET` e
riavvia il server. I file `.env*` reali sono ignorati da Git.

## Verifiche

```bash
npm run test:run
npm run lint
npm run build
```
