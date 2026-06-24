"use server";

import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getCart } from "@/lib/cart";
import stripe from "@/lib/stripe";

export async function createCheckoutSession(): Promise<never> {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const cart = await getCart();
  if (cart.items.length === 0) redirect("/cart");

  const stripeSession = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: session.user.email!,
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
    metadata: { userId: session.user.id },
    success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/cancel`,
  });

  if (!stripeSession.url) redirect("/cart");
  redirect(stripeSession.url);
}