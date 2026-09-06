import Link from "next/link";
import { requireAdmin } from "@/lib/auth-guard";

export default async function Dashboard() {
  await requireAdmin();

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-[11px] uppercase tracking-[0.3em] text-muted">Admin</p>
      <h1 className="mt-1 font-display text-4xl font-light text-ink">Panoramica</h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
        Gestisci catalogo, ordini e accessi da un unico punto.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/dashboard/prodotti"
          className="group flex min-h-52 flex-col rounded-2xl border border-ink/10 bg-card p-6 transition-all hover:-translate-y-1 hover:border-accent hover:shadow-[0_18px_50px_-30px_rgba(26,23,20,0.55)]"
        >
          <span className="text-[10px] uppercase tracking-[0.2em] text-accent">01</span>
          <h2 className="mt-8 font-display text-xl font-light text-ink">Prodotti</h2>
          <p className="mt-1 text-sm text-muted">
            Aggiungi, modifica ed elimina i prodotti del catalogo.
          </p>
          <span className="mt-auto pt-6 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition-colors group-hover:text-accent">
            Gestisci prodotti →
          </span>
        </Link>

        <Link
          href="/dashboard/ordini"
          className="group flex min-h-52 flex-col rounded-2xl border border-ink/10 bg-card p-6 transition-all hover:-translate-y-1 hover:border-accent hover:shadow-[0_18px_50px_-30px_rgba(26,23,20,0.55)]"
        >
          <span className="text-[10px] uppercase tracking-[0.2em] text-accent">02</span>
          <h2 className="mt-8 font-display text-xl font-light text-ink">Ordini</h2>
          <p className="mt-1 text-sm text-muted">
            Visualizza e gestisci tutti gli ordini ricevuti.
          </p>
          <span className="mt-auto pt-6 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition-colors group-hover:text-accent">
            Gestisci ordini →
          </span>
        </Link>

        <Link
          href="/dashboard/account"
          className="group flex min-h-52 flex-col rounded-2xl border border-ink/10 bg-card p-6 transition-all hover:-translate-y-1 hover:border-accent hover:shadow-[0_18px_50px_-30px_rgba(26,23,20,0.55)]"
        >
          <span className="text-[10px] uppercase tracking-[0.2em] text-accent">03</span>
          <h2 className="mt-8 font-display text-xl font-light text-ink">Utenti</h2>
          <p className="mt-1 text-sm text-muted">
            Gestisci gli utenti registrati e i loro ruoli.
          </p>
          <span className="mt-auto pt-6 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition-colors group-hover:text-accent">
            Gestisci utenti →
          </span>
        </Link>
      </div>
    </main>
  );
}
