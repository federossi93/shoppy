import { describe, it, expect } from "vitest";
import { addLine, setLine, removeLine, mergeLines } from "@/lib/cart-logic";

describe("addLine", () => {
  it("prodotto nuovo → aggiunto in coda", () => {
    expect(addLine([], 1, 2)).toEqual([{ productId: 1, quantity: 2 }]);
  });

  it("prodotto già presente → somma le quantità", () => {
    expect(addLine([{ productId: 1, quantity: 2 }], 1, 3)).toEqual([
      { productId: 1, quantity: 5 },
    ]);
  });

  it("non muta l'array originale", () => {
    const lines = [{ productId: 1, quantity: 2 }];
    addLine(lines, 1, 1);
    expect(lines).toEqual([{ productId: 1, quantity: 2 }]);
  });
});

describe("setLine", () => {
  it("imposta la quantità di un prodotto esistente", () => {
    expect(setLine([{ productId: 1, quantity: 2 }], 1, 5)).toEqual([
      { productId: 1, quantity: 5 },
    ]);
  });

  it("quantità <= 0 → rimuove la riga", () => {
    expect(setLine([{ productId: 1, quantity: 2 }], 1, 0)).toEqual([]);
  });

  it("prodotto non presente con quantità > 0 → lo aggiunge", () => {
    expect(setLine([], 1, 3)).toEqual([{ productId: 1, quantity: 3 }]);
  });
});

describe("removeLine", () => {
  it("rimuove il prodotto indicato", () => {
    expect(
      removeLine([{ productId: 1, quantity: 2 }, { productId: 2, quantity: 1 }], 1),
    ).toEqual([{ productId: 2, quantity: 1 }]);
  });
});

describe("mergeLines", () => {
  it("somma le quantità dei prodotti coincidenti e unisce i nuovi", () => {
    const base = [{ productId: 1, quantity: 2 }];
    const extra = [{ productId: 1, quantity: 3 }, { productId: 2, quantity: 1 }];
    expect(mergeLines(base, extra)).toEqual([
      { productId: 1, quantity: 5 },
      { productId: 2, quantity: 1 },
    ]);
  });
});
