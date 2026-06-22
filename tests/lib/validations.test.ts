import { describe, it, expect } from "vitest";
import { productSchema, registerSchema } from "@/lib/validations";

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

  it("rifiuta uno stock negativo", () => {
    const result = productSchema.safeParse({ name: "X", price: "1", stock: "-1" });
    expect(result.success).toBe(false);
  });

  it("trasforma categoryId null in undefined", () => {
    const result = productSchema.safeParse({
      name: "X",
      price: "1",
      stock: "1",
      categoryId: null,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.categoryId).toBeUndefined();
    }
  });

  it("trimma il nome del prodotto", () => {
    const result = productSchema.safeParse({
      name: "  Vaso ",
      price: "1",
      stock: "1",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("Vaso");
    }
  });
});

describe("registerSchema", () => {
  // oggetto valido di base; ogni test ne cambia un pezzo
  const valid = {
    firstName: "Mario",
    lastName: "Rossi",
    email: "mario@example.com",
    password: "Password1!",
    confirmPassword: "Password1!",
    terms: "on",
  };

  it("accetta una registrazione valida", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it("rifiuta una password troppo corta", () => {
    const result = registerSchema.safeParse({
      ...valid,
      password: "Ab1!",
      confirmPassword: "Ab1!",
    });
    expect(result.success).toBe(false);
  });

  it("rifiuta una password senza maiuscola", () => {
    const result = registerSchema.safeParse({
      ...valid,
      password: "password1!",
      confirmPassword: "password1!",
    });
    expect(result.success).toBe(false);
  });

  it("rifiuta una password senza numero", () => {
    const result = registerSchema.safeParse({
      ...valid,
      password: "Password!",
      confirmPassword: "Password!",
    });
    expect(result.success).toBe(false);
  });

  it("rifiuta password che non coincidono, con errore su confirmPassword", () => {
    const result = registerSchema.safeParse({
      ...valid,
      confirmPassword: "Diversa1!",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const suConfirm = result.error.issues.some((i) =>
        i.path.includes("confirmPassword"),
      );
      expect(suConfirm).toBe(true);
    }
  });

  it("rifiuta se i termini non sono accettati", () => {
    const result = registerSchema.safeParse({ ...valid, terms: "off" });
    expect(result.success).toBe(false);
  });

  it("rifiuta una password senza lettera minuscola", () => {
    const result = registerSchema.safeParse({
      ...valid,
      password: "PASSWORD1!",
      confirmPassword: "PASSWORD1!",
    });
    expect(result.success).toBe(false);
  });

  it("capitalizza nome e cognome", () => {
    const result = registerSchema.safeParse({
      ...valid,
      firstName: "  mARIO ",
      lastName: "rossi",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.firstName).toBe("Mario");
      expect(result.data.lastName).toBe("Rossi");
    }
  });

  it("trimma e abbassa l'email", () => {
    const result = registerSchema.safeParse({
      ...valid,
      email: "  Mario@Example.COM ",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("mario@example.com");
    }
  });
});
