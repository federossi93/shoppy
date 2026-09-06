import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import prisma from "@/lib/prisma";
import { clearCart } from "@/lib/cart";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const sig = request.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    const stripe = getStripe();
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch (err) {
    return NextResponse.json(
      { error: `Webhook error: ${err instanceof Error ? err.message : "Unknown"}` },
      { status: 400 },
    );
  }

  if (event.type === "checkout.session.completed") {
    const stripe = getStripe();
    const completedEvent = event as Stripe.CheckoutSessionCompletedEvent;
    const session = completedEvent.data.object;

    const userId = parseInt(session.metadata?.userId ?? "", 10);
    if (isNaN(userId)) {
      return NextResponse.json({ error: "Invalid userId in metadata" }, { status: 400 });
    }

    // Check idempotenza: se l'ordine esiste già, risponde 200 silenziosamente
    const existing = await prisma.order.findUnique({
      where: { stripeSessionId: session.id },
    });
    if (existing) {
      return NextResponse.json({ received: true });
    }

    const expanded = await stripe.checkout.sessions.retrieve(session.id, {
      expand: ["line_items.data.price"],
    });

    const lineItems = expanded.line_items?.data ?? [];
    const shipping = session.collected_information?.shipping_details ?? null;

    await prisma.order.create({
      data: {
        userId,
        stripeSessionId: session.id,
        status: "paid",
        total: (session.amount_total ?? 0) / 100,
        shippingName: shipping?.name ?? null,
        shippingLine1: shipping?.address?.line1 ?? null,
        shippingCity: shipping?.address?.city ?? null,
        shippingPostal: shipping?.address?.postal_code ?? null,
        shippingCountry: shipping?.address?.country ?? null,
        items: {
          create: lineItems.map((item) => ({
            name: item.description ?? "",
            price: (item.price?.unit_amount ?? 0) / 100,
            quantity: item.quantity ?? 1,
          })),
        },
      },
    });

    await clearCart(userId);
  }

  return NextResponse.json({ received: true });
}
