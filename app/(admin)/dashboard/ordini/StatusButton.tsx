"use client";

import { useTransition } from "react";
import { useState } from "react";
import { advanceOrderStatus } from "@/app/actions/orders";

const LABEL: Record<string, string> = {
  paid: "Segna come spedito",
  spedito: "Segna come consegnato",
};

export default function StatusButton({
  orderId,
  status,
}: {
  orderId: number;
  status: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const label = LABEL[status];
  if (!label) return null;

  function handleClick() {
    startTransition(async () => {
      try {
        await advanceOrderStatus(orderId);
        setError(null);
      } catch {
        setError("Errore. Riprova.");
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={handleClick}
        disabled={isPending}
        className="rounded-full border border-ink/20 bg-white px-3 py-1 text-xs text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper disabled:opacity-40"
      >
        {isPending ? "…" : label}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
