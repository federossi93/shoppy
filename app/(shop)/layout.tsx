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
      <nav className="sticky top-0 z-50 flex h-16 items-center justify-between gap-6 border-b border-paper/10 bg-graphite px-6 backdrop-blur">
        {/* brand */}
        <div className="flex items-center gap-5">
          <Link
            href="/"
            className="font-display text-2xl font-light tracking-tight text-paper"
          >
            Shoppy<span className="text-accent">.</span>
          </Link>
          {session?.user.role === "admin" && (
            <Link
              href="/dashboard"
              className="rounded-full bg-accent px-4 py-1.5 text-xs font-medium uppercase tracking-[0.15em] text-paper transition-colors hover:bg-accent/80"
            >
              Dashboard
            </Link>
          )}
        </div>

        {/* search */}
        <div className="hidden flex-1 items-center justify-center md:flex">
          <div className="flex w-full max-w-md items-center overflow-hidden rounded-full border border-paper/15 bg-paper/10 transition-colors focus-within:border-accent">
            <input
              type="text"
              placeholder="Cerca prodotti…"
              className="w-full bg-transparent px-4 py-2 text-sm text-paper outline-none placeholder:text-paper/40"
            />
            <button className="px-4 py-2 text-xs font-medium uppercase tracking-[0.15em] text-paper/50 transition-colors hover:text-accent">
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
