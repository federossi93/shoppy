import { describe, expect, it } from "vitest";
import { getStripe, normalizeCheckoutBaseUrl } from "@/lib/stripe";

describe("getStripe", () => {
  it("segnala chiaramente quando la chiave non è configurata", () => {
    const previous = process.env.STRIPE_SECRET_KEY;
    delete process.env.STRIPE_SECRET_KEY;

    try {
      expect(() => getStripe()).toThrow("STRIPE_SECRET_KEY non configurata");
    } finally {
      if (previous) process.env.STRIPE_SECRET_KEY = previous;
    }
  });
});

describe("normalizeCheckoutBaseUrl", () => {
  it("accetta HTTPS e rimuove path e query", () => {
    expect(normalizeCheckoutBaseUrl("https://shop.example/checkout?x=1")).toBe(
      "https://shop.example",
    );
  });

  it("rifiuta URL non validi o con protocolli pericolosi", () => {
    expect(normalizeCheckoutBaseUrl("javascript:alert(1)")).toBeNull();
    expect(normalizeCheckoutBaseUrl("non-un-url")).toBeNull();
  });
});
