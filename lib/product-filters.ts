export const PRICE_FILTERS = ["under-100", "100-150", "over-150"] as const;
export const SORT_OPTIONS = ["newest", "price-asc", "price-desc"] as const;

export type ProductFilters = {
  query?: string;
  category?: string;
  price?: (typeof PRICE_FILTERS)[number];
  inStock: boolean;
  sort: (typeof SORT_OPTIONS)[number];
};

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export function parseProductFilters(params: SearchParams): ProductFilters {
  const query = first(params.q)?.trim() || undefined;
  const category = first(params.category)?.trim() || undefined;
  const price = first(params.price);
  const sort = first(params.sort);

  return {
    query,
    category,
    price: PRICE_FILTERS.find((value) => value === price),
    inStock: first(params.stock) === "in",
    sort: SORT_OPTIONS.find((value) => value === sort) ?? "newest",
  };
}
