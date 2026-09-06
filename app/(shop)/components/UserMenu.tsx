"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { logout } from "@/app/actions/auth";

type UserMenuProps = {
  name: string;
};

export default function UserMenu({ name }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm text-paper/60 transition-colors hover:bg-paper/10 hover:text-paper"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        Ciao! {name}
        <ChevronDown
          size={14}
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-2xl border border-ink/10 bg-card shadow-lg"
        >
          <Link
            href="/ordini"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="block px-4 py-3 text-sm text-ink transition-colors hover:bg-ink/5 hover:text-accent"
          >
            I miei ordini
          </Link>
          <div className="border-t border-ink/10" />
          <form action={logout}>
            <button
              type="submit"
              role="menuitem"
              className="w-full px-4 py-3 text-left text-sm text-ink transition-colors hover:bg-ink/5 hover:text-accent"
            >
              Logout
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
