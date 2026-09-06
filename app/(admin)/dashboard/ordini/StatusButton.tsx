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
        className="admin-action normal-case tracking-normal"
      >
        {isPending ? "…" : label}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
