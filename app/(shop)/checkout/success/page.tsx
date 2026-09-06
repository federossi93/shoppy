import { redirect } from "next/navigation";
import Link from "next/link";
import { getStripe } from "@/lib/stripe";

export default async function CheckoutSuccess({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;
  if (!session_id) redirect("/");

  const session = await (async () => {
    try {
      return await getStripe().checkout.sessions.retrieve(session_id, {
        expand: ["line_items.data.price"],
      });
    } catch {
      return null;
    }
  })();
  if (!session) redirect("/");

  const items = session.line_items?.data ?? [];
  const shipping = session.collected_information?.shipping_details;
  const ref = session_id.slice(-8).toUpperCase();

  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="font-display text-3xl font-light text-ink">
        Ordine confermato
      </h1>
      <p className="mt-2 text-sm text-muted">Riferimento: #{ref}</p>

      {shipping && (
        <div className="mt-8 border-t border-ink/10 pt-6">
          <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-muted">
            Indirizzo di spedizione
          </p>
          <p className="text-sm text-ink">{shipping.name}</p>
          <p className="text-sm text-muted">
            {shipping.address?.line1}
            {shipping.address?.line2 ? `, ${shipping.address.line2}` : ""}
          </p>
          <p className="text-sm text-muted">
            {shipping.address?.city} {shipping.address?.postal_code} —{" "}
            {shipping.address?.country}
          </p>
        </div>
      )}

      <div className="mt-8 border-t border-ink/10 pt-6">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-muted">
          Articoli
        </p>
        <ul className="divide-y divide-ink/10">
          {items.map((item) => (
            <li key={item.id} className="flex justify-between py-3 text-sm">
              <span className="text-ink">
                {item.description} × {item.quantity}
              </span>
              <span className="text-muted">
                € {((item.amount_total ?? 0) / 100).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-ink/10 pt-4">
        <span className="text-sm uppercase tracking-[0.2em] text-muted">
          Totale
        </span>
        <span className="font-display text-2xl font-light text-ink">
          € {((session.amount_total ?? 0) / 100).toFixed(2)}
        </span>
      </div>

      <Link
        href="/"
        className="mt-8 inline-block rounded-full bg-accent px-6 py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-paper transition-colors hover:bg-ink"
      >
        Torna allo shop
      </Link>
    </main>
  );
}
