import { requireAdmin } from "@/lib/auth-guard";
import prisma from "@/lib/prisma";
import { getSearchParam, type SearchParams } from "@/lib/search-params";
import AdminFilters from "../AdminFilters";
import StatusButton from "./StatusButton";

const statusBadge: Record<string, string> = {
  pending: "border border-ink/20 text-muted",
  paid: "bg-accent text-paper",
  spedito: "bg-blue-500 text-white",
  consegnato: "bg-green-600 text-white",
};

const statusLabel: Record<string, string> = {
  pending: "In attesa",
  paid: "Pagato",
  spedito: "Spedito",
  consegnato: "Consegnato",
};

const STATUSES = ["pending", "paid", "spedito", "consegnato"] as const;

export default async function OrdiniAdminPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const query = getSearchParam(params, "q")?.replace(/^#/, "");
  const status = getSearchParam(params, "status", STATUSES);

  const orders = await prisma.order.findMany({
    where: {
      status,
      OR: query
        ? [
            { stripeSessionId: { contains: query } },
            {
              user: {
                OR: [
                  { email: { contains: query } },
                  { firstName: { contains: query } },
                  { lastName: { contains: query } },
                ],
              },
            },
          ]
        : undefined,
    },
    include: { items: true, user: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-muted">Admin</p>
        <h1 className="mt-1 font-display text-3xl font-light text-ink">Ordini</h1>
      </header>

      <AdminFilters
        action="/dashboard/ordini"
        query={query}
        placeholder="Cerca riferimento o cliente…"
        results={`${orders.length} ${orders.length === 1 ? "ordine" : "ordini"}`}
        filters={[
          {
            name: "status",
            label: "Stato ordine",
            value: status,
            options: [
              ["", "Tutti gli stati"],
              ["pending", "In attesa"],
              ["paid", "Pagati"],
              ["spedito", "Spediti"],
              ["consegnato", "Consegnati"],
            ],
          },
        ]}
      />

      <p className="mb-3 text-xs text-muted sm:hidden">
        Scorri la tabella per vedere stato e azioni →
      </p>
      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-card">
        <table className="min-w-[68rem] w-full text-left text-sm">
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
                  {query || status
                    ? "Nessun ordine corrisponde ai filtri."
                    : "Nessun ordine ricevuto."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
