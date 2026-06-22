import { describe, it, expect } from "vitest";
import { capitalizeName } from "@/lib/format";

describe("capitalizeName", () => {
  it("mette la prima lettera maiuscola e il resto minuscolo", () => {
    expect(capitalizeName("mario")).toBe("Mario");
  });

  it("normalizza una stringa tutta maiuscola", () => {
    expect(capitalizeName("ROSSI")).toBe("Rossi");
  });

  it("capitalizza ogni parola di un nome composto", () => {
    expect(capitalizeName("mARIO rossi")).toBe("Mario Rossi");
  });

  it("trimma e collassa gli spazi multipli", () => {
    expect(capitalizeName("  anna   maria  ")).toBe("Anna Maria");
  });

  it("restituisce stringa vuota per input vuoto", () => {
    expect(capitalizeName("")).toBe("");
  });
});
