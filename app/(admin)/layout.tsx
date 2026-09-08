import Link from "next/link";
import AdminNav from "./AdminNav";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-paper/10 bg-graphite text-paper">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 px-4 py-3 sm:px-6">
          <Link href="/dashboard" className="font-display text-xl font-light">
            Shoppy <span className="text-accent">Admin</span>
          </Link>
          <Link
            href="/"
            className="ml-auto inline-flex min-h-11 items-center text-xs uppercase tracking-[0.14em] text-paper/60 transition-colors hover:text-paper"
          >
            Vedi shop ↗
          </Link>
          <AdminNav />
        </div>
      </header>
      {children}
    </div>
  );
}
