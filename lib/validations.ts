import { z } from "zod";
import { capitalizeName } from "./format";

export const registerSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(1, "Il nome è obbligatorio")
      .transform(capitalizeName),
    lastName: z
      .string()
      .trim()
      .min(1, "Il cognome è obbligatorio")
      .transform(capitalizeName),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email("Inserisci un'email valida")),
    password: z
      .string()
      .min(8, "La password deve avere almeno 8 caratteri")
      .regex(/[A-Z]/, "Serve almeno una lettera maiuscola")
      .regex(/[a-z]/, "Serve almeno una lettera minuscola")
      .regex(/[0-9]/, "Serve almeno un numero")
      .regex(/[^A-Za-z0-9]/, "Serve almeno un carattere speciale"),
    confirmPassword: z.string(),
    terms: z.literal("on", { error: "Devi accettare i termini e la privacy" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: "Le password non coincidono",
    path: ["confirmPassword"],
  });

  export const productSchema = z.object({
    name: z.string().trim().min(1, "Il nome è obbligatorio"),
    price: z.coerce.number().min(0, "Il prezzo non può essere negativo"),
    stock: z.coerce
      .number()
      .int("Lo stock deve essere un numero intero")
      .min(0, "Lo stock non può essere negativo"),
    description: z.string().trim().optional(),
    image: z.string().trim().optional(),
    categoryId: z.preprocess(
      (v) => (v === "" || v == null ? undefined : v),
      z.coerce.number().int().optional(),
    ),
  });
