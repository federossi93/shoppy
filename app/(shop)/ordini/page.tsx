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
        <ul className="divide-y divide-ink/10">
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
              <li key={order.id} className="py-6">
                <div className="flex items-start justify-between gap-4">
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
                    <p className="text-sm text-ink/70">{articlesSummary}</p>
                  </div>
                  <span className="font-display text-xl font-light text-ink">
                    € {order.total.toFixed(2)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
