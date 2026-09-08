import Link from "next/link";
import { Search } from "lucide-react";

type Filter = {
  name: string;
  label: string;
  value?: string;
  options: readonly (readonly [string, string])[];
};

export default function AdminFilters({
  action,
  query,
  placeholder,
  filters,
  results,
}: {
  action: string;
  query?: string;
  placeholder: string;
  filters: Filter[];
  results: string;
}) {
  const active = Boolean(query || filters.some((filter) => filter.value));

  return (
    <section
      aria-label="Filtri"
      className="mb-5 overflow-hidden rounded-2xl border border-ink/10 bg-card shadow-[0_0.75rem_2rem_-1.75rem_rgba(26,23,20,0.35)]"
    >
      <form action={action} className="grid gap-3 p-3 sm:grid-cols-2 lg:flex">
        <label className="flex min-h-12 min-w-0 items-center rounded-xl border border-ink/15 bg-paper/45 px-4 transition-colors focus-within:border-accent sm:col-span-2 lg:flex-1">
          <Search size={18} aria-hidden="true" className="shrink-0 text-muted" />
          <span className="sr-only">Cerca</span>
          <input
            name="q"
            type="search"
            defaultValue={query}
            placeholder={placeholder}
            className="min-w-0 flex-1 bg-transparent px-3 text-base text-ink outline-none placeholder:text-muted/75 lg:text-sm"
          />
        </label>

        {filters.map((filter) => (
          <label key={filter.name} className="min-w-0 lg:w-40">
            <span className="sr-only">{filter.label}</span>
            <select
              name={filter.name}
              defaultValue={filter.value}
              className="min-h-12 w-full rounded-xl border border-ink/15 bg-card px-3 text-base text-ink outline-none transition-colors focus:border-accent lg:text-sm"
            >
              {filter.options.map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
        ))}

        <button
          type="submit"
          className="min-h-12 rounded-xl bg-ink px-5 text-xs font-semibold uppercase tracking-[0.12em] text-paper transition-colors hover:bg-accent"
        >
          Filtra
        </button>
        {active && (
          <Link
            href={action}
            className="inline-flex min-h-12 items-center justify-center rounded-xl px-3 text-xs font-semibold uppercase tracking-[0.1em] text-muted transition-colors hover:text-accent"
          >
            Azzera
          </Link>
        )}
      </form>
      <p className="border-t border-ink/10 px-4 py-2.5 text-xs text-muted" aria-live="polite">
        {results}
      </p>
    </section>
  );
}
