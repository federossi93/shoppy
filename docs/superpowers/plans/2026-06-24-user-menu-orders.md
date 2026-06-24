# User Menu Dropdown + Storico Ordini Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sostituire la sezione utente nella navbar con un dropdown interattivo e aggiungere la pagina `/ordini` con lo storico ordini dell'utente.

**Architecture:** `UserMenu` è un Client Component isolato che riceve `name: string` come prop dalla navbar (Server Component); gestisce lo stato open/close localmente. La pagina `/ordini` è un Server Component che legge dal DB tramite Prisma e non richiede stato client.

**Tech Stack:** Next.js 16 App Router, React, Tailwind CSS v4, NextAuth v5, Prisma 5, lucide-react

## Global Constraints

- Palette: `text-ink`, `text-muted`, `text-paper`, `bg-card`, `bg-accent`, `border-ink/10`, `border-ink/20`
- Font display: `font-display` (Fraunces) per heading; body sans default (Hanken)
- Bottoni pill: `rounded-full`
- Nessuna libreria UI esterna per il dropdown
- `app/(shop)/layout.tsx` resta Server Component
- `session.user.id` è `string` → convertire con `parseInt(session.user.id, 10)` nelle query Prisma
- Tutti i file devono terminare con newline

---

## File Map

| File | Operazione |
|------|-----------|
| `app/(shop)/components/UserMenu.tsx` | Creare — Client Component dropdown |
| `app/(shop)/layout.tsx` | Modificare — rimuovere blocco utente inline, usare `<UserMenu>` |
| `app/(shop)/ordini/page.tsx` | Creare — pagina storico ordini (Server Component) |

---

### Task 1: Componente UserMenu + integrazione navbar

**Files:**
- Create: `app/(shop)/components/UserMenu.tsx`
- Modify: `app/(shop)/layout.tsx`

**Interfaces:**
- Produces: `<UserMenu name={string} />` — usato dal layout nella sezione utente autenticato

- [ ] **Step 1: Creare `app/(shop)/components/UserMenu.tsx`**

```tsx
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { logout } from "@/app/actions/auth";

type UserMenuProps = {
  name: string;
};

export default function UserMenu({ name }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        Ciao! {name}
        <ChevronDown
          size={14}
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-2xl border border-ink/10 bg-card shadow-lg"
        >
          <Link
            href="/ordini"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="block px-4 py-3 text-sm text-ink transition-colors hover:bg-ink/5 hover:text-accent"
          >
            I miei ordini
          </Link>
          <div className="border-t border-ink/10" />
          <form action={logout}>
            <button
              type="submit"
              role="menuitem"
              className="w-full px-4 py-3 text-left text-sm text-ink transition-colors hover:bg-ink/5 hover:text-accent"
            >
              Logout
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Modificare `app/(shop)/layout.tsx`**

Sostituire l'intero blocco `{session ? ( <> ... </> ) : ( <Link href="/login">` con:

```tsx
import UserMenu from "./components/UserMenu";
```

E nel JSX, nel blocco `{/* account + cart */}`:

```tsx
{session ? (
  <UserMenu name={session.user.name ?? "Utente"} />
) : (
  <Link
    href="/login"
    className="rounded-full bg-accent px-5 py-1.5 text-xs font-medium uppercase tracking-[0.15em] text-paper transition-colors hover:bg-ink"
  >
    Login
  </Link>
)}
```

Rimuovere l'import di `logout` dal layout (ora importato da `UserMenu`).

Il file completo risultante:

```tsx
import Link from "next/link";
import { auth } from "@/auth";
import CartBadge from "./components/CartBadge";
import UserMenu from "./components/UserMenu";

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div>
      <nav className="sticky top-0 z-50 flex items-center justify-between gap-6 border-b border-ink/10 bg-paper/85 px-6 py-4 backdrop-blur">
        {/* brand */}
        <div className="flex items-center gap-5">
          <Link
            href="/"
            className="font-display text-2xl font-light tracking-tight text-ink"
          >
            Shoppy<span className="text-accent">.</span>
          </Link>
          {session?.user.role === "admin" && (
            <Link href="/dashboard">Dashboard</Link>
          )}
        </div>

        {/* search */}
        <div className="hidden flex-1 items-center justify-center md:flex">
          <div className="flex w-full max-w-md items-center overflow-hidden rounded-full border border-ink/15 bg-card transition-colors focus-within:border-accent">
            <input
              type="text"
              placeholder="Cerca prodotti…"
              className="w-full bg-transparent px-4 py-2 text-sm text-ink outline-none placeholder:text-muted/60"
            />
            <button className="px-4 py-2 text-xs font-medium uppercase tracking-[0.15em] text-muted transition-colors hover:text-accent">
              Cerca
            </button>
          </div>
        </div>

        {/* account + cart */}
        <div className="flex items-center gap-5">
          {session ? (
            <UserMenu name={session.user.name ?? "Utente"} />
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-accent px-5 py-1.5 text-xs font-medium uppercase tracking-[0.15em] text-paper transition-colors hover:bg-ink"
            >
              Login
            </Link>
          )}

          <CartBadge />
        </div>
      </nav>
      {children}
    </div>
  );
}
```

- [ ] **Step 3: Verificare TypeScript**

```bash
npx tsc --noEmit
```

Expected: nessun errore.

- [ ] **Step 4: Verifica manuale**

Avvia il dev server con `npm run dev`. Apri il browser su `http://localhost:3000`.
- Da loggato: compare "Ciao! [nome]" con chevron
- Click sul nome: si apre il dropdown con "I miei ordini" e "Logout"
- Click fuori: si chiude
- Tasto Escape: si chiude
- Da non loggato: compare il bottone "Login"

- [ ] **Step 5: Commit**

```bash
git add app/(shop)/components/UserMenu.tsx app/(shop)/layout.tsx
git commit -m "feat: dropdown utente navbar con I miei ordini e Logout"
```

---

### Task 2: Pagina storico ordini `/ordini`

**Files:**
- Create: `app/(shop)/ordini/page.tsx`

**Interfaces:**
- Consumes:
  - `auth()` da `@/auth` → `session.user.id: string`
  - `prisma.order.findMany` con `include: { items: true }`
  - Modello `Order`: `{ id, stripeSessionId, status, total, createdAt, items: OrderItem[] }`
  - Modello `OrderItem`: `{ id, name, price, quantity }`

- [ ] **Step 1: Creare `app/(shop)/ordini/page.tsx`**

```tsx
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";

export default async function OrdiniPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const orders = await prisma.order.findMany({
    where: { userId: parseInt(session.user.id, 10) },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="mb-8 font-display text-3xl font-light text-ink">
        I miei ordini
      </h1>

      {orders.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-muted">Non hai ancora effettuato ordini.</p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-full bg-accent px-6 py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-paper transition-colors hover:bg-ink"
          >
            Vai allo shop
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-ink/10">
          {orders.map((order) => {
            const ref = order.stripeSessionId.slice(-8).toUpperCase();
            const date = new Date(order.createdAt).toLocaleDateString("it-IT", {
              day: "numeric",
              month: "long",
              year: "numeric",
            });
            const articlesSummary = order.items
              .map((i) => `${i.name} × ${i.quantity}`)
              .join(", ");

            return (
              <li key={order.id} className="py-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-display text-lg font-light text-ink">
                        #{ref}
                      </span>
                      {order.status === "paid" && (
                        <span className="rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-paper">
                          Pagato
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted">{date}</p>
                    <p className="text-sm text-ink/70">{articlesSummary}</p>
                  </div>
                  <span className="font-display text-xl font-light text-ink">
                    € {order.total.toFixed(2)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
```

- [ ] **Step 2: Verificare TypeScript**

```bash
npx tsc --noEmit
```

Expected: nessun errore.

- [ ] **Step 3: Verifica manuale**

Con dev server attivo su `http://localhost:3000`:
- Da loggato con ordini: vai su `/ordini` → lista ordini con riferimento, data, articoli, totale, badge "Pagato"
- Da loggato senza ordini: messaggio "Non hai ancora effettuato ordini." con link allo shop
- Da non loggato: redirect automatico a `/login`
- Dal dropdown navbar: click "I miei ordini" → naviga a `/ordini`

- [ ] **Step 4: Commit**

```bash
git add app/(shop)/ordini/page.tsx
git commit -m "feat: pagina storico ordini /ordini"
```