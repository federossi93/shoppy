import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";

export default async function OrdiniPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const orders = await prisma.order.findMany({
    where: { userId: parseInt(session.user.id, 10) },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="mb-8 font-display text-3xl font-light text-ink">
        I miei ordini
      </h1>

      {orders.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-muted">Non hai ancora effettuato ordini.</p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-full bg-accent px-6 py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-paper transition-colors hover:bg-ink"
          >
            Vai allo shop
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => {
            const ref = order.stripeSessionId.slice(-8).toUpperCase();
            const date = new Date(order.createdAt).toLocaleDateString("it-IT", {
              day: "numeric",
              month: "long",
              year: "numeric",
            });
            const articlesSummary = order.items
              .map((i) => `${i.name} × ${i.quantity}`)
              .join(", ");

            return (
              <li key={order.id} className="relative rounded-xl bg-white px-6 py-5 shadow-sm">
                <Link href={`/ordini/${order.id}`} className="absolute inset-0 z-0 rounded-xl" aria-label={`Dettaglio ordine #${ref}`} />
                <div className="flex items-start gap-4">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-display text-lg font-light text-ink">
                        #{ref}
                      </span>
                      {order.status === "paid" && (
                        <span className="rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-paper">
                          Pagato
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted">{date}</p>
                    <p className="text-sm text-muted">{articlesSummary}</p>
                  </div>
                  <div className="flex items-start justify-end">
                    <span className="font-display text-xl font-light text-ink">
                      € {order.total.toFixed(2)}
                    </span>
                  </div>
                  <div className="relative z-10 flex w-44 flex-col gap-2">
                    {(["Traccia il pacco", "Reso o sostituzione", "Scarica la fattura"] as const).map((label) => (
                      <button
                        key={label}
                        disabled
                        className={`w-full rounded-md px-3 py-1.5 text-xs transition-colors disabled:cursor-default ${
                          label === "Traccia il pacco"
                            ? "bg-accent text-paper hover:bg-accent/90"
                            : "border border-ink/20 text-ink/70 hover:border-ink/50 hover:bg-ink/5"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
