"use client";

import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";

export default function SearchForm() {
  const query = useSearchParams().get("q") ?? "";

  return (
    <form
      action="/#prodotti"
      role="search"
      className="flex min-h-11 w-full min-w-0 items-center rounded-full border border-paper/20 bg-paper/10 pl-4 transition-colors focus-within:border-accent"
    >
      <Search size={17} aria-hidden="true" className="shrink-0 text-paper/55" />
      <label htmlFor="site-search" className="sr-only">
        Cerca prodotti
      </label>
      <input
        key={query}
        id="site-search"
        name="q"
        type="search"
        defaultValue={query}
        placeholder="Cerca prodotti…"
        className="min-w-0 flex-1 bg-transparent px-3 text-sm text-paper outline-none placeholder:text-paper/45"
      />
      <button
        type="submit"
        aria-label="Avvia ricerca"
        className="flex min-h-11 min-w-11 items-center justify-center rounded-full bg-accent text-paper transition-colors hover:bg-paper hover:text-ink"
      >
        <Search size={17} aria-hidden="true" />
      </button>
    </form>
  );
}
