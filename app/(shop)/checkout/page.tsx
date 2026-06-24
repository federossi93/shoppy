import { createCheckoutSession } from "@/app/actions/checkout";

export default function Checkout() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 text-center">
      <form action={createCheckoutSession}>
        <button
          type="submit"
          className="rounded-full bg-accent px-8 py-3 text-xs font-medium uppercase tracking-[0.15em] text-paper transition-colors hover:bg-ink"
        >
          Procedi al pagamento
        </button>
      </form>
    </main>
  );
}