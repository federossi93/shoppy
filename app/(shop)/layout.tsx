import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { auth } from "@/auth";
import { logout } from "@/app/actions/auth";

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
          {session?.user.role === "admin" && (<Link href="/dashboard" >Dashboard</Link>) }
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
            <>
              <span className="hidden text-sm text-muted sm:inline">
                Ciao! {session.user?.name}
              </span>
              <form action={logout}>
                <button className="rounded-full border border-ink/20 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.15em] text-ink transition-colors hover:border-accent hover:text-accent">
                  Logout
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-accent px-5 py-1.5 text-xs font-medium uppercase tracking-[0.15em] text-paper transition-colors hover:bg-ink"
            >
              Login
            </Link>
          )}

          <Link
            href="/cart"
            aria-label="Carrello"
            className="text-ink transition-colors hover:text-accent"
          >
            <ShoppingBag size={22} strokeWidth={1.6} />
          </Link>
        </div>
      </nav>
      {children}
    </div>
  );
}
