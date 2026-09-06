"use client";

import Link from "next/link";
import type { ProductFilters as Filters } from "@/lib/product-filters";

type Category = { id: number; name: string };

function ResetFilters() {
  return (
    <Link
      href="/#prodotti"
      className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.14em] text-ink underline decoration-ink/30 underline-offset-4 transition-colors hover:text-accent"
    >
      Azzera filtri
    </Link>
  );
}

function FilterForm({
  categories,
  filters,
}: {
  categories: Category[];
  filters: Filters;
}) {
  return (
    <form
      key={`${filters.query}|${filters.category}|${filters.price}|${filters.inStock}|${filters.sort}`}
      action="/#prodotti"
      className="space-y-7"
      onChange={(event) => event.currentTarget.requestSubmit()}
    >
      {filters.query && <input type="hidden" name="q" value={filters.query} />}
      <fieldset>
        <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink">
          Categoria
        </legend>
        <div className="space-y-1">
          <label className="flex min-h-10 cursor-pointer items-center gap-3 text-sm text-muted hover:text-ink">
            <input
              type="radio"
              name="category"
              value=""
              defaultChecked={!filters.category}
              className="accent-[var(--accent)]"
            />
            Tutte le categorie
          </label>
          {categories.map((category) => (
            <label
              key={category.id}
              className="flex min-h-10 cursor-pointer items-center gap-3 text-sm text-muted hover:text-ink"
            >
              <input
                type="radio"
                name="category"
                value={category.name}
                defaultChecked={filters.category === category.name}
                className="accent-[var(--accent)]"
              />
              {category.name}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="border-t border-ink/10 pt-6">
        <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink">
          Prezzo
        </legend>
        <div className="space-y-1">
          {[
            ["", "Qualsiasi prezzo"],
            ["under-100", "Meno di 100 €"],
            ["100-150", "Da 100 a 150 €"],
            ["over-150", "Oltre 150 €"],
          ].map(([value, label]) => (
            <label
              key={value}
              className="flex min-h-10 cursor-pointer items-center gap-3 text-sm text-muted hover:text-ink"
            >
              <input
                type="radio"
                name="price"
                value={value}
                defaultChecked={(filters.price ?? "") === value}
                className="accent-[var(--accent)]"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="border-t border-ink/10 pt-6">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-muted hover:text-ink">
          <input
            type="checkbox"
            name="stock"
            value="in"
            defaultChecked={filters.inStock}
            className="accent-[var(--accent)]"
          />
          Solo disponibili
        </label>
      </div>

      <label className="block border-t border-ink/10 pt-6 text-xs font-semibold uppercase tracking-[0.14em] text-ink">
        Ordina per
        <select
          name="sort"
          defaultValue={filters.sort}
          className="mt-3 min-h-11 w-full rounded-xl border border-ink/15 bg-card px-3 text-sm font-normal normal-case tracking-normal outline-none focus:border-accent"
        >
          <option value="newest">Più recenti</option>
          <option value="price-asc">Prezzo crescente</option>
          <option value="price-desc">Prezzo decrescente</option>
        </select>
      </label>

    </form>
  );
}

export default function ProductFilters({
  categories,
  filters,
}: {
  categories: Category[];
  filters: Filters;
}) {
  const active =
    Number(Boolean(filters.query)) +
    Number(Boolean(filters.category)) +
    Number(Boolean(filters.price)) +
    Number(filters.inStock);

  return (
    <>
      <details className="rounded-2xl border border-ink/10 bg-card p-5 lg:hidden">
        <summary className="cursor-pointer text-xs font-semibold uppercase tracking-[0.14em] text-ink">
          Filtri e ordinamento{active ? ` · ${active}` : ""}
        </summary>
        <div className="pt-6">
          {active > 0 && (
            <div className="mb-5 flex justify-end">
              <ResetFilters />
            </div>
          )}
          <FilterForm categories={categories} filters={filters} />
        </div>
      </details>
      <aside className="hidden lg:block" aria-label="Filtri prodotti">
        <div className="sticky top-32 rounded-2xl border border-ink/10 bg-card p-5 xl:p-6">
          <div className="mb-7 flex items-center justify-between gap-4">
            <p className="whitespace-nowrap font-display text-2xl font-light text-ink">
              Filtra per
            </p>
            {active > 0 && <ResetFilters />}
          </div>
          <FilterForm categories={categories} filters={filters} />
        </div>
      </aside>
    </>
  );
}
