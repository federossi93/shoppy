"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/auth";
import { getCart } from "@/lib/cart";
import { getStripe, normalizeCheckoutBaseUrl } from "@/lib/stripe";

export async function createCheckoutSession(): Promise<never> {
  const session = await auth();
  const userId = Number(session?.user?.id);
  if (!session?.user?.email || !Number.isInteger(userId) || userId <= 0) {
    redirect("/login");
  }

  const cart = await getCart();
  if (cart.items.length === 0) redirect("/cart");

  const requestOrigin = (await headers()).get("origin");
  const baseUrl = normalizeCheckoutBaseUrl(
    process.env.APP_URL ?? process.env.NEXT_PUBLIC_BASE_URL ?? requestOrigin,
  );
  if (!process.env.STRIPE_SECRET_KEY || !baseUrl) {
    redirect("/cart?checkout=unavailable");
  }

  const stripe = getStripe();
  const stripeSession = await stripe.checkout.sessions
    .create({
      mode: "payment",
      customer_email: session.user.email,
      line_items: cart.items.map((item) => ({
        price_data: {
          currency: "eur",
          unit_amount: Math.round(item.price * 100),
          product_data: { name: item.name },
        },
        quantity: item.quantity,
      })),
      shipping_address_collection: {
        allowed_countries: ["IT", "DE", "FR", "ES", "GB", "NL", "BE", "AT", "CH"],
      },
      metadata: { userId: String(userId) },
      success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/checkout/cancel`,
    })
    .catch(() => null);

  if (!stripeSession?.url) redirect("/cart?checkout=unavailable");
  redirect(stripeSession.url);
}
