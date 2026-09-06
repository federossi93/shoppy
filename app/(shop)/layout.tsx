import Link from "next/link";
import { Suspense } from "react";
import { auth } from "@/auth";
import CartBadge from "./components/CartBadge";
import SearchForm from "./components/SearchForm";
import UserMenu from "./components/UserMenu";
import { hasDashboardAccess } from "@/lib/roles";

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 border-b border-paper/10 bg-graphite/95 text-paper backdrop-blur-xl">
        <div className="hidden border-b border-paper/10 px-6 py-2 text-center text-[10px] uppercase tracking-[0.24em] text-paper/55 sm:block">
          Spedizione gratuita da 100 € · Resi entro 30 giorni
        </div>
        <nav className="mx-auto grid min-h-16 max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-2 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)_minmax(0,1fr)] lg:gap-x-8 xl:grid-cols-[minmax(0,1fr)_minmax(20rem,28rem)_minmax(0,1fr)]">
          <div className="col-start-1 row-start-1 flex min-w-0 items-center gap-6">
            <Link
              href="/"
              className="font-display text-2xl font-light tracking-tight text-paper sm:text-[1.7rem]"
            >
              Shoppy<span className="text-accent">.</span>
            </Link>
            <Link
              href="/#prodotti"
              className="hidden min-h-11 items-center text-xs uppercase tracking-[0.16em] text-paper/55 transition-colors hover:text-paper md:inline-flex"
            >
              Prodotti
            </Link>
            {hasDashboardAccess(session?.user.role) && (
              <Link
                href="/dashboard"
                className="hidden rounded-full border border-paper/20 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.15em] text-paper transition-colors hover:border-accent hover:text-accent sm:inline-flex"
              >
                Dashboard
              </Link>
            )}
          </div>

          <div className="col-span-2 col-start-1 row-start-2 w-full lg:col-span-1 lg:col-start-2 lg:row-start-1">
            <Suspense fallback={<div className="min-h-11" />}>
              <SearchForm />
            </Suspense>
          </div>

          <div className="col-start-2 row-start-1 flex items-center gap-2 justify-self-end sm:gap-4 lg:col-start-3">
            {session ? (
              <UserMenu name={session.user.name ?? "Utente"} />
            ) : (
              <Link
                href="/login"
                className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-[10px] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-paper hover:text-ink"
              >
                Accedi
              </Link>
            )}

            <CartBadge />
          </div>
        </nav>
      </header>
      {children}
      <footer className="border-t border-ink/10 px-5 py-10 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-display text-2xl font-light text-ink">
              Shoppy<span className="text-accent">.</span>
            </p>
            <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
              Una selezione indipendente di oggetti quotidiani, scelti per forma,
              materia e durata.
            </p>
          </div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted">
            Concept store · Portfolio project · 2026
          </p>
        </div>
      </footer>
    </div>
  );
}
