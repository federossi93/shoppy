import Link from "next/link";
import { requireAdmin } from "@/lib/auth-guard";

export default async function Dashboard() {
  await requireAdmin();

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <p className="text-[11px] uppercase tracking-[0.3em] text-muted">Admin</p>
      <h1 className="mt-1 font-display text-3xl font-light text-ink">Dashboard</h1>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/dashboard/prodotti"
          className="rounded-2xl border border-ink/10 bg-card p-6 transition-colors hover:border-accent"
        >
          <h2 className="font-display text-xl font-light text-ink">Prodotti</h2>
          <p className="mt-1 text-sm text-muted">
            Aggiungi, modifica ed elimina i prodotti del catalogo.
          </p>
        </Link>

        <Link
          href="/dashboard/ordini"
          className="rounded-2xl border border-ink/10 bg-card p-6 transition-colors hover:border-accent"
        >
          <h2 className="font-display text-xl font-light text-ink">Ordini</h2>
          <p className="mt-1 text-sm text-muted">
            Visualizza e gestisci tutti gli ordini ricevuti.
          </p>
        </Link>

        <Link
          href="/dashboard/account"
          className="rounded-2xl border border-ink/10 bg-card p-6 transition-colors hover:border-accent"
        >
          <h2 className="font-display text-xl font-light text-ink">Account</h2>
          <p className="mt-1 text-sm text-muted">
            Gestisci gli utenti registrati e i loro ruoli.
          </p>
        </Link>
      </div>
    </div>
  );
}
