import { describe, it, expect } from "vitest";
import { parseSpecs } from "@/lib/specs";

describe("parseSpecs", () => {
  it("parsa una singola specifica", () => {
    expect(parseSpecs("Materiale: Alluminio")).toEqual([
      { key: "Materiale", value: "Alluminio", order: 0 },
    ]);
  });

  it("parsa più specifiche su righe separate", () => {
    expect(parseSpecs("Materiale: Alluminio\nPeso: 1.2 kg")).toEqual([
      { key: "Materiale", value: "Alluminio", order: 0 },
      { key: "Peso", value: "1.2 kg", order: 1 },
    ]);
  });

  it("ignora righe vuote", () => {
    expect(parseSpecs("Materiale: Alluminio\n\nPeso: 1.2 kg")).toEqual([
      { key: "Materiale", value: "Alluminio", order: 0 },
      { key: "Peso", value: "1.2 kg", order: 1 },
    ]);
  });

  it("ignora righe senza due punti", () => {
    expect(parseSpecs("riga invalida\nPeso: 1.2 kg")).toEqual([
      { key: "Peso", value: "1.2 kg", order: 0 },
    ]);
  });

  it("gestisce valori con due punti interni (es. URL)", () => {
    expect(parseSpecs("URL: https://example.com")).toEqual([
      { key: "URL", value: "https://example.com", order: 0 },
    ]);
  });

  it("restituisce array vuoto per stringa vuota", () => {
    expect(parseSpecs("")).toEqual([]);
  });
});