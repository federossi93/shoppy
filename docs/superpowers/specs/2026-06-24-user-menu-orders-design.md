# User Menu Dropdown + Storico Ordini — Design Spec

**Data:** 2026-06-24  
**Status:** Approved

## Overview

Sostituire la sezione utente nella navbar con un dropdown interattivo "Ciao! Federico" che contiene le voci "I miei ordini" e "Logout". Aggiungere la pagina `/ordini` con lo storico ordini dell'utente autenticato.

## Vincoli

- Stack: Next.js 16 App Router, Tailwind CSS v4, NextAuth v5, Prisma 5
- Palette: `text-ink`, `text-muted`, `text-paper`, `bg-card`, `bg-accent`, `border-ink/10`, `border-ink/20`
- Font display: `font-display` (Fraunces), body default sans (Hanken)
- La navbar (`app/(shop)/layout.tsx`) resta Server Component
- Nessuna libreria UI esterna per il dropdown

## Componente `UserMenu`

### File
`app/(shop)/components/UserMenu.tsx` — Client Component (`"use client"`)

### Props
```ts
type UserMenuProps = {
  name: string;
};
```

### Comportamento
- Bottone trigger: testo "Ciao! {name}" con icona chevron-down
- Al click: apre/chiude il pannello dropdown
- Click fuori dal pannello: chiude il dropdown (listener su `document` via `useEffect`)
- Tasto Escape: chiude il dropdown
- Il pannello è posizionato in `absolute` sotto il trigger, allineato a destra

### Contenuto dropdown
1. **I miei ordini** — `<Link href="/ordini">` che chiude il dropdown al click
2. **Logout** — `<form action={logout}><button>` con Server Action

### Integrazione in `app/(shop)/layout.tsx`
Sostituire il blocco esistente:
```tsx
{session ? (
  <>
    <span className="hidden text-sm text-muted sm:inline">
      Ciao! {session.user?.name}
    </span>
    <form action={logout}>
      <button ...>Logout</button>
    </form>
  </>
) : (
  <Link href="/login">...</Link>
)}
```

Con:
```tsx
{session ? (
  <UserMenu name={session.user.name ?? "Utente"} />
) : (
  <Link href="/login">...</Link>
)}
```

Il layout non importa più `logout` (lo importa `UserMenu`).

## Pagina Storico Ordini

### File
`app/(shop)/ordini/page.tsx` — Server Component

### Auth guard
```ts
const session = await auth();
if (!session?.user) redirect("/login");
```

### Query DB
```ts
prisma.order.findMany({
  where: { userId: parseInt(session.user.id, 10) },
  include: { items: true },
  orderBy: { createdAt: "desc" },
})
```

### Layout
- Contenitore: `mx-auto max-w-3xl px-6 py-10`
- Heading: "I miei ordini" (`font-display text-3xl font-light text-ink`)
- Lista verticale di card ordini, divisa con `divide-y divide-ink/10`

### Card ordine
Per ogni `Order`:

| Campo | Valore |
|-------|--------|
| Riferimento | `#${order.stripeSessionId.slice(-8).toUpperCase()}` |
| Data | `order.createdAt` formattata in italiano (es. "24 giugno 2026") |
| Articoli | `order.items.map(i => \`${i.name} × ${i.quantity}\`).join(", ")` |
| Totale | `€ ${order.total.toFixed(2)}` |
| Badge stato | `order.status === "paid"` → badge "Pagato" con colore `bg-accent text-paper` |

### Empty state
Se `orders.length === 0`:
```
"Non hai ancora effettuato ordini."
[Link → "Vai allo shop" → "/"]
```

## File coinvolti

| File | Operazione |
|------|-----------|
| `app/(shop)/components/UserMenu.tsx` | Creare — Client Component dropdown |
| `app/(shop)/layout.tsx` | Modificare — usare `<UserMenu>` al posto del blocco utente |
| `app/(shop)/ordini/page.tsx` | Creare — pagina storico ordini |

## Fuori scope

- Pagina dettaglio singolo ordine
- Filtri/ricerca ordini
- Paginazione ordini
- Notifiche email ordine