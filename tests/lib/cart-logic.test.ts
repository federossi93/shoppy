import { describe, it, expect } from "vitest";
import {
  addLine,
  setLine,
  removeLine,
  mergeLines,
  reconcile,
  cartTotal,
} from "@/lib/cart-logic";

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

describe("reconcile", () => {
  const products = [
    { id: 1, stock: 3, active: true },
    { id: 2, stock: 0, active: true },
    { id: 3, stock: 5, active: false },
  ];

  it("tappa la quantità allo stock disponibile", () => {
    expect(reconcile([{ productId: 1, quantity: 10 }], products)).toEqual([
      { productId: 1, quantity: 3 },
    ]);
  });

  it("scarta i prodotti esauriti (stock 0)", () => {
    expect(reconcile([{ productId: 2, quantity: 1 }], products)).toEqual([]);
  });

  it("scarta i prodotti inattivi", () => {
    expect(reconcile([{ productId: 3, quantity: 1 }], products)).toEqual([]);
  });

  it("scarta i prodotti non esistenti", () => {
    expect(reconcile([{ productId: 99, quantity: 1 }], products)).toEqual([]);
  });

  it("mantiene le righe valide entro lo stock", () => {
    expect(reconcile([{ productId: 1, quantity: 2 }], products)).toEqual([
      { productId: 1, quantity: 2 },
    ]);
  });
});

describe("cartTotal", () => {
  it("somma prezzo * quantità arrotondando ai centesimi", () => {
    const lines = [
      { productId: 1, quantity: 2, price: 10.5 },
      { productId: 2, quantity: 1, price: 4.99 },
    ];
    expect(cartTotal(lines)).toBe(25.99);
  });

  it("carrello vuoto → 0", () => {
    expect(cartTotal([])).toBe(0);
  });
});
