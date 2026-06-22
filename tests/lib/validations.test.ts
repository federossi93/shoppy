import { describe, it, expect } from "vitest";
import { productSchema } from "@/lib/validations";

describe("productSchema", () => {
  it("accetta un prodotto valido e converte price/stock da stringa a number", () => {
    // i form HTML mandano stringhe: z.coerce deve convertirle
    const result = productSchema.safeParse({
      name: "MacBook",
      price: "999.90",
      stock: "5",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.price).toBe(999.9);
      expect(result.data.stock).toBe(5);
    }
  });

  it("rifiuta un prezzo negativo", () => {
    const result = productSchema.safeParse({ name: "X", price: "-1", stock: "0" });
    expect(result.success).toBe(false);
  });

  it("rifiuta il nome vuoto", () => {
    const result = productSchema.safeParse({ name: "", price: "1", stock: "1" });
    expect(result.success).toBe(false);
  });

  it("rifiuta uno stock non intero", () => {
    const result = productSchema.safeParse({ name: "X", price: "1", stock: "1.5" });
    expect(result.success).toBe(false);
  });

  it("trasforma categoryId stringa vuota in undefined", () => {
    const result = productSchema.safeParse({
      name: "X",
      price: "1",
      stock: "1",
      categoryId: "",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.categoryId).toBeUndefined();
    }
  });
});
