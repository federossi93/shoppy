# Admin Account Management Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Aggiungere la pagina `/dashboard/account` che permette all'admin di visualizzare tutti gli utenti e cambiare il loro ruolo (user / vendor / admin) tramite modale con select, bloccando la modifica del proprio account.

**Architecture:** Server component per il fetch degli utenti, client component `RoleSelect` per la modale interattiva, server action `changeUserRole` protetta da `requireAdmin()` con guard anti-self-edit. Nessuna migrazione DB necessaria: `role` è già una stringa libera.

**Tech Stack:** Next.js 15 App Router, Prisma (SQLite), NextAuth, Tailwind CSS, TypeScript

## Global Constraints

- `params` è una `Promise` in Next.js 15 — va sempre awaited
- Tutte le server actions iniziano con `"use server"` e chiamano `requireAdmin()` come prima operazione
- Stile Tailwind coerente con il resto dell'admin: `bg-card`, `rounded-2xl`, `border-ink/10`, badge `bg-accent` per admin, `bg-indigo-500` per vendor, ghost per user
- Nessuna migrazione Prisma — i valori del ruolo sono stringhe `"user"` | `"vendor"` | `"admin"`
- La propria riga è non modificabile sia lato client (bottone disabilitato) che lato server (guard)

---

### Task 0: Aggiungere `createdAt` al modello User

**Files:**
- Modify: `prisma/schema.prisma` — aggiungere `createdAt DateTime @default(now())` al model User

**Interfaces:**
- Produces: campo `createdAt` disponibile su ogni `User`

- [ ] **Step 1: Aggiorna `prisma/schema.prisma`**

Aggiungere sotto `acceptedTerms Boolean @default(false)`:
```prisma
createdAt DateTime @default(now())
```

- [ ] **Step 2: Crea e applica la migrazione**

```bash
npx prisma migrate dev --name add_user_created_at
```

Expected: migrazione applicata, `prisma/migrations/` aggiornato.

- [ ] **Step 3: Commit**

```bash
git add prisma/schema.prisma prisma/migrations
git commit -m "feat: add createdAt to User model"
```

---

### Task 1: Server action `changeUserRole`

**Files:**
- Create: `app/actions/users.ts`

**Interfaces:**
- Consumes: `requireAdmin()` da `@/lib/auth-guard`, `prisma` da `@/lib/prisma`, `revalidatePath` da `next/cache`
- Produces: `changeUserRole(userId: number, role: string): Promise<void>`

- [ ] **Step 1: Crea `app/actions/users.ts`**

```ts
"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guard";

const VALID_ROLES = ["user", "vendor", "admin"] as const;

export async function changeUserRole(userId: number, role: string) {
  const session = await requireAdmin();

  if (!VALID_ROLES.includes(role as (typeof VALID_ROLES)[number])) {
    throw new Error("Ruolo non valido");
  }

  // guard anti-self-edit lato server
  if (parseInt(session.user.id, 10) === userId) {
    throw new Error("Non puoi modificare il tuo stesso account");
  }

  await prisma.user.update({
    where: { id: userId },
    data: { role },
  });

  revalidatePath("/dashboard/account");
}
```

- [ ] **Step 2: Commit**

```bash
git add app/actions/users.ts
git commit -m "feat: add changeUserRole server action"
```

---

### Task 2: Client component `RoleSelect`

**Files:**
- Create: `app/(admin)/dashboard/account/RoleSelect.tsx`

**Interfaces:**
- Consumes: `changeUserRole(userId: number, role: string)` da `@/app/actions/users`
- Produces: `<RoleSelect userId={number} currentRole={string} disabled={boolean} userName={string} />`

- [ ] **Step 1: Crea `app/(admin)/dashboard/account/RoleSelect.tsx`**

```tsx
"use client";

import { useState, useTransition } from "react";
import { changeUserRole } from "@/app/actions/users";

const ROLES = [
  { value: "user", label: "Utente" },
  { value: "vendor", label: "Vendor" },
  { value: "admin", label: "Admin" },
] as const;

type Props = {
  userId: number;
  currentRole: string;
  disabled: boolean;
  userName: string;
};

export default function RoleSelect({ userId, currentRole, disabled, userName }: Props) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(currentRole);
  const [isPending, startTransition] = useTransition();

  function handleConfirm() {
    startTransition(async () => {
      await changeUserRole(userId, selected);
      setOpen(false);
    });
  }

  return (
    <>
      <button
        disabled={disabled}
        onClick={() => setOpen(true)}
        className="rounded-full border border-ink/20 bg-white px-4 py-1.5 text-sm text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:opacity-40"
      >
        Modifica ruolo
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-display text-xl font-light text-ink">
              Modifica ruolo
            </h2>
            <p className="mt-1 text-sm text-muted">
              Stai modificando il ruolo di <strong>{userName}</strong>.
            </p>

            <select
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              className="mt-4 w-full rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm text-ink outline-none focus:border-accent"
            >
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => { setOpen(false); setSelected(currentRole); }}
                className="rounded-full border border-ink/20 px-4 py-1.5 text-sm text-ink transition-colors hover:border-ink"
              >
                Annulla
              </button>
              <button
                onClick={handleConfirm}
                disabled={isPending || selected === currentRole}
                className="rounded-full bg-accent px-4 py-1.5 text-sm text-paper transition-colors hover:bg-accent/80 disabled:opacity-40"
              >
                {isPending ? "Salvataggio…" : "Salva"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/(admin)/dashboard/account/RoleSelect.tsx
git commit -m "feat: add RoleSelect client component with confirm modal"
```

---

### Task 3: Pagina `/dashboard/account`

**Files:**
- Create: `app/(admin)/dashboard/account/page.tsx`

**Interfaces:**
- Consumes: `requireAdmin()` da `@/lib/auth-guard`, `prisma` da `@/lib/prisma`, `<RoleSelect>` da `./RoleSelect`
- Produces: route `/dashboard/account` accessibile solo agli admin

- [ ] **Step 1: Crea `app/(admin)/dashboard/account/page.tsx`**

```tsx
import Link from "next/link";
import { requireAdmin } from "@/lib/auth-guard";
import prisma from "@/lib/prisma";
import RoleSelect from "./RoleSelect";

const roleBadge: Record<string, string> = {
  admin: "bg-accent text-paper",
  vendor: "bg-indigo-500 text-white",
  user: "border border-ink/20 text-muted",
};

const roleLabel: Record<string, string> = {
  admin: "Admin",
  vendor: "Vendor",
  user: "Utente",
};

export default async function AccountPage() {
  const session = await requireAdmin();
  const currentUserId = parseInt(session.user.id, 10);

  const users = await prisma.user.findMany({
    orderBy: { id: "asc" },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <Link
        href="/dashboard"
        className="mb-6 inline-flex items-center gap-2 rounded-full border border-ink/20 bg-white px-4 py-1.5 text-sm text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
      >
        ← Dashboard
      </Link>

      <header className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-muted">Admin</p>
        <h1 className="mt-1 font-display text-3xl font-light text-ink">Account</h1>
      </header>

      <div className="overflow-hidden rounded-2xl border border-ink/10 bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink/10 text-[11px] uppercase tracking-[0.15em] text-muted">
            <tr>
              <th className="px-5 py-3 font-medium">Nome</th>
              <th className="px-5 py-3 font-medium">Email</th>
              <th className="px-5 py-3 font-medium">Ruolo</th>
              <th className="px-5 py-3 font-medium">Registrato il</th>
              <th className="px-5 py-3 text-right font-medium">Azioni</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const isSelf = user.id === currentUserId;
              const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || "—";
              const date = new Date(user.createdAt).toLocaleDateString("it-IT", {
                day: "numeric",
                month: "short",
                year: "numeric",
              });

              return (
                <tr key={user.id} className="border-b border-ink/5 last:border-0">
                  <td className="px-5 py-4 text-ink">
                    <span>{name}</span>
                    {isSelf && (
                      <span className="ml-2 rounded-full border border-ink/20 px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-muted">
                        Tu
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-muted">{user.email}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] ${roleBadge[user.role] ?? roleBadge.user}`}>
                      {roleLabel[user.role] ?? user.role}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-muted">{date}</td>
                  <td className="px-5 py-4 text-right">
                    <RoleSelect
                      userId={user.id}
                      currentRole={user.role}
                      disabled={isSelf}
                      userName={name}
                    />
                  </td>
                </tr>
              );
            })}

            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-muted">
                  Nessun utente registrato.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add "app/(admin)/dashboard/account/page.tsx"
git commit -m "feat: add admin account management page"
```
