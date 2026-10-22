"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/dashboard/prodotti", "Prodotti"],
  ["/dashboard/ordini", "Ordini"],
  ["/dashboard/account", "Utenti"],
] as const;

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigazione amministrazione"
      className="order-3 flex w-full gap-1 overflow-x-auto border-t border-paper/10 pt-2 sm:order-none sm:ml-4 sm:w-auto sm:border-0 sm:pt-0"
    >
      {links.map(([href, label]) => {
        const active = pathname === href || !!pathname?.startsWith(`${href}/`);

        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className="admin-nav-link"
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
