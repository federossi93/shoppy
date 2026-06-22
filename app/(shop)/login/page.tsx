import LoginForm from "./LoginForm";
import Link from "next/link";

export default function Login() {
  return (
    <main className="flex min-h-[85vh] w-full items-center justify-center bg-paper px-5 py-12">
      <div className="fade-up grid w-full max-w-4xl overflow-hidden rounded-[28px] border border-ink/10 bg-card shadow-[0_24px_70px_-40px_rgba(26,23,20,0.4)] md:grid-cols-[1.05fr_1fr]">
        {/* brand panel */}
        <aside className="relative hidden flex-col justify-between bg-graphite p-10 md:flex">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-paper/55">
            <span className="h-2 w-2 rounded-full bg-accent" />
            Shoppy — Boutique
          </div>
          <div>
            <h1 className="font-display text-5xl font-light leading-[1.05] text-paper">
              Bentornato<span className="text-accent">.</span>
            </h1>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-paper/70">
              Accedi per ritrovare il tuo carrello, i tuoi ordini e tutto ciò
              che hai messo da parte.
            </p>
          </div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-paper/40">
            01 — Area riservata
          </p>
        </aside>

        {/* form panel */}
        <section className="p-8 sm:p-11">
          <div className="mb-8 flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-muted md:hidden">
            <span className="h-2 w-2 rounded-full bg-accent" />
            Shoppy
          </div>

          <header className="mb-9">
            <p className="text-[11px] uppercase tracking-[0.3em] text-muted">
              Accedi
            </p>
            <h2 className="mt-2 font-display text-3xl font-light text-ink">
              Il tuo account
            </h2>
          </header>

          <LoginForm />

          <p className="mt-8 text-sm text-muted">
            Non hai un account?{" "}
            <Link
              href="/register"
              className="font-medium text-ink underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent"
            >
              Registrati
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
