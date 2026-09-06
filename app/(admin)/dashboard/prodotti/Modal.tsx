"use client";

import { useEffect } from "react";

export default function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  // chiudi con il tasto Esc
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* sfondo: click fuori = chiudi */}
      <div
        className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* pannello */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="relative z-10 w-full max-w-lg rounded-2xl border border-ink/10 bg-card p-7 shadow-[0_30px_80px_-30px_rgba(26,23,20,0.5)]"
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 id="modal-title" className="font-display text-2xl font-light text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi"
            className="grid min-h-11 min-w-11 place-items-center rounded-full text-lg text-muted transition-colors hover:bg-ink/5 hover:text-accent"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
