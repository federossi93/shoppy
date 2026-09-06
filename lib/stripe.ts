import Stripe from "stripe";

let stripe: Stripe | undefined;

export function normalizeCheckoutBaseUrl(value: string | null | undefined) {
  if (!value) return null;

  try {
    const url = new URL(value);
    if (url.protocol === "https:" || (url.protocol === "http:" && process.env.NODE_ENV !== "production")) {
      return url.origin;
    }
  } catch {}

  return null;
}

export function getStripe(): Stripe {
  const apiKey = process.env.STRIPE_SECRET_KEY;
  if (!apiKey) throw new Error("STRIPE_SECRET_KEY non configurata");

  return (stripe ??= new Stripe(apiKey, {
    apiVersion: "2026-05-27.dahlia",
  }));
}
