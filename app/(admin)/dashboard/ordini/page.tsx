import Link from "next/link";
import { requireAdmin } from "@/lib/auth-guard";
import prisma from "@/lib/prisma";
import StatusButton from "./StatusButton";

const statusBadge: Record<string, string> = {
  paid: "bg-accent text-paper",
  spedito: "bg-blue-500 text-white",
  consegnato: "bg-green-600 text-white",
};

const statusLabel: Record<string, string> = {
  paid: "Pagato",
  spedito: "Spedito",
  consegnato: "Consegnato",
};

export default async function OrdiniAdminPage() {
  await requireAdmin();

  const orders = await prisma.order.findMany({
    include: { items: true, user: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Link
        href="/dashboard"
        className="mb-6 inline-flex items-center gap-2 rounded-full border border-ink/20 bg-white px-4 py-1.5 text-sm text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
      >
        ← Dashboard
      </Link>

      <header className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-muted">Admin</p>
        <h1 className="mt-1 font-display text-3xl font-light text-ink">Ordini</h1>
      </header>

      <div className="overflow-hidden rounded-2xl border border-ink/10 bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink/10 text-[11px] uppercase tracking-[0.15em] text-muted">
            <tr>
              <th className="px-5 py-3 font-medium">Rif.</th>
              <th className="px-5 py-3 font-medium">Cliente</th>
              <th className="px-5 py-3 font-medium">Data</th>
              <th className="px-5 py-3 font-medium">Articoli</th>
              <th className="px-5 py-3 font-medium">Totale</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 text-right font-medium">Azioni</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const ref = order.stripeSessionId.slice(-8).toUpperCase();
              const cliente =
                [order.user.firstName, order.user.lastName].filter(Boolean).join(" ") ||
                order.user.email;
              const date = new Date(order.createdAt).toLocaleDateString("it-IT", {
                day: "numeric",
                month: "short",
                year: "numeric",
              });
              const qty = order.items.reduce((s, i) => s + i.quantity, 0);

              return (
                <tr key={order.id} className="border-b border-ink/5 last:border-0">
                  <td className="px-5 py-4 font-mono text-xs text-ink">#{ref}</td>
                  <td className="px-5 py-4 text-ink">{cliente}</td>
                  <td className="px-5 py-4 text-muted">{date}</td>
                  <td className="px-5 py-4 text-muted">{qty}</td>
                  <td className="px-5 py-4 text-ink">€ {order.total.toFixed(2)}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] ${statusBadge[order.status] ?? "border border-ink/20 text-muted"}`}
                    >
                      {statusLabel[order.status] ?? order.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <StatusButton orderId={order.id} status={order.status} />
                  </td>
                </tr>
              );
            })}

            {orders.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-muted">
                  Nessun ordine ricevuto.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
