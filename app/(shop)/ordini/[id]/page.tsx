import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";

export default async function OrdineDettaglioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { id } = await params;

  const order = await prisma.order.findFirst({
    where: {
      id: parseInt(id, 10),
      userId: parseInt(session.user.id, 10),
    },
    include: { items: true },
  });

  if (!order) notFound();

  const ref = order.stripeSessionId.slice(-8).toUpperCase();
  const date = new Date(order.createdAt).toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const hasShipping =
    order.shippingName ||
    order.shippingLine1 ||
    order.shippingCity;

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <Link
        href="/ordini"
        className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink"
      >
        ← I miei ordini
      </Link>

      <div className="mb-8 flex items-center gap-4">
        <h1 className="font-display text-3xl font-light text-ink">#{ref}</h1>
        {order.status === "paid" && (
          <span className="rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-paper">
            Pagato
          </span>
        )}
        <p className="ml-auto text-sm text-muted">{date}</p>
      </div>

      <div className="space-y-6">
        {/* Articoli */}
        <div className="rounded-xl bg-white px-6 py-5 shadow-sm">
          <h2 className="mb-4 text-xs font-medium uppercase tracking-[0.12em] text-muted">
            Articoli
          </h2>
          <ul className="divide-y divide-ink/10">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm text-ink">{item.name}</p>
                  <p className="text-xs text-muted">Quantità: {item.quantity}</p>
                </div>
                <span className="font-display text-base font-light text-ink">
                  € {(item.price * item.quantity).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-ink/10 pt-4">
            <span className="text-sm font-medium text-ink">Totale</span>
            <span className="font-display text-xl font-light text-ink">
              € {order.total.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Indirizzo spedizione */}
        {hasShipping && (
          <div className="rounded-xl bg-white px-6 py-5 shadow-sm">
            <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.12em] text-muted">
              Indirizzo di spedizione
            </h2>
            <address className="space-y-0.5 not-italic text-sm text-ink">
              {order.shippingName && <p>{order.shippingName}</p>}
              {order.shippingLine1 && <p>{order.shippingLine1}</p>}
              {(order.shippingPostal || order.shippingCity) && (
                <p>
                  {[order.shippingPostal, order.shippingCity]
                    .filter(Boolean)
                    .join(" ")}
                </p>
              )}
              {order.shippingCountry && (
                <p className="text-muted">{order.shippingCountry}</p>
              )}
            </address>
          </div>
        )}

        {/* Azioni */}
        <div className="rounded-xl bg-white px-6 py-5 shadow-sm">
          <h2 className="mb-4 text-xs font-medium uppercase tracking-[0.12em] text-muted">
            Gestisci ordine
          </h2>
          <div className="flex flex-wrap gap-3">
            <button
              disabled
              className="rounded-md bg-accent px-4 py-2 text-xs text-paper transition-colors hover:bg-accent/90 disabled:cursor-default"
            >
              Traccia il pacco
            </button>
            <button
              disabled
              className="rounded-md border border-ink/20 px-4 py-2 text-xs text-ink/70 transition-colors hover:border-ink/50 hover:bg-ink/5 disabled:cursor-default"
            >
              Reso o sostituzione
            </button>
            <button
              disabled
              className="rounded-md border border-ink/20 px-4 py-2 text-xs text-ink/70 transition-colors hover:border-ink/50 hover:bg-ink/5 disabled:cursor-default"
            >
              Scarica la fattura
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
