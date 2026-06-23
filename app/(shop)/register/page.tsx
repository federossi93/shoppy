import Link from "next/link";
import RegisterForm from "./RegisterForm";

export default function Register() {
  return (
    <main className="flex min-h-[calc(100dvh-4.5rem)] w-full items-center justify-center bg-paper px-5 py-4">
      <div className="fade-up grid w-full max-w-4xl overflow-hidden rounded-[28px] border border-ink/10 bg-card shadow-[0_24px_70px_-40px_rgba(26,23,20,0.4)] md:grid-cols-[1fr_1.05fr]">
        {/* form panel */}
        <section className="order-2 p-6 sm:p-8 md:order-1">
          <div className="mb-6 flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-muted md:hidden">
            <span className="h-2 w-2 rounded-full bg-accent" />
            Shoppy
          </div>

          <header className="mb-6">
            <p className="text-[11px] uppercase tracking-[0.3em] text-muted">
              Registrati
            </p>
            <h2 className="mt-2 font-display text-3xl font-light text-ink">
              Crea un account
            </h2>
          </header>

          <RegisterForm />

          <p className="mt-6 text-sm text-muted">
            Hai già un account?{" "}
            <Link
              href="/login"
              className="font-medium text-ink underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent"
            >
              Accedi
            </Link>
          </p>
        </section>

        {/* brand panel */}
        <aside className="relative order-1 hidden flex-col justify-between bg-graphite p-10 md:order-2 md:flex">
          <div className="flex items-center justify-end gap-2 text-[11px] uppercase tracking-[0.3em] text-paper/55">
            Shoppy — Boutique
            <span className="h-2 w-2 rounded-full bg-accent" />
          </div>
          <div className="text-right">
            <h1 className="font-display text-5xl font-light leading-[1.05] text-paper">
              Inizia<br />qui<span className="text-accent">.</span>
            </h1>
            <p className="ml-auto mt-5 max-w-xs text-sm leading-relaxed text-paper/70">
              Crea il tuo account per salvare i preferiti, seguire gli ordini e
              completare gli acquisti in un attimo.
            </p>
          </div>
          <p className="text-right text-[11px] uppercase tracking-[0.25em] text-paper/40">
            02 — Nuovo cliente
          </p>
        </aside>
      </div>
    </main>
  );
}
