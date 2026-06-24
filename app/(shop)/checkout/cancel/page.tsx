import Link from "next/link";

export default function CheckoutCancel() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 text-center">
      <h1 className="font-display text-3xl font-light text-ink">
        Pagamento annullato
      </h1>
      <p className="mt-4 text-muted">Nessun importo è stato addebitato.</p>
      <Link
        href="/cart"
        className="mt-8 inline-block text-sm text-muted transition-colors hover:text-accent"
      >
        ← Torna al carrello
      </Link>
    </main>
  );
}
