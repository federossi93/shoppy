import { describe, expect, it } from "vitest";
import { parseProductFilters } from "@/lib/product-filters";

describe("parseProductFilters", () => {
  it("normalizza i filtri validi e ignora i valori sconosciuti", () => {
    expect(
      parseProductFilters({
        q: "  cuffie  ",
        category: ["Audio", "Casa"],
        price: "100-150",
        stock: "in",
        sort: "price-asc",
      }),
    ).toEqual({
      query: "cuffie",
      category: "Audio",
      price: "100-150",
      inStock: true,
      sort: "price-asc",
    });

    expect(parseProductFilters({ price: "gratis", sort: "random" })).toEqual({
      query: undefined,
      category: undefined,
      price: undefined,
      inStock: false,
      sort: "newest",
    });
  });
});
