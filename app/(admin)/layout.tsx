import Link from "next/link";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <nav className="relative flex h-16 items-center border-b border-ink/10 bg-graphite px-6">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-sm text-paper/60 transition-colors hover:text-paper"
        >
          ← Torna allo shop
        </Link>
        <span className="absolute left-1/2 -translate-x-1/2 text-sm font-medium uppercase tracking-[0.15em] text-paper">
          Pannello Admin
        </span>
      </nav>
      {children}
    </div>
  );
}
