import { describe, it, expect } from "vitest";
import { getStockStatus } from "@/lib/availability";

describe("getStockStatus", () => {
  it("stock positivo → disponibile", () => {
    expect(getStockStatus(5)).toEqual({ available: true, label: "Disponibile" });
  });

  it("stock zero → esaurito", () => {
    expect(getStockStatus(0)).toEqual({ available: false, label: "Esaurito" });
  });

  it("stock negativo → esaurito", () => {
    expect(getStockStatus(-3)).toEqual({ available: false, label: "Esaurito" });
  });
});
