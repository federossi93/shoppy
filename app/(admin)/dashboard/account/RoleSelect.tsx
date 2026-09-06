"use client";

import { useState, useTransition } from "react";
import { changeUserRole } from "@/app/actions/users";

const ROLES = [
  { value: "user", label: "Utente" },
  { value: "vendor", label: "Vendor" },
  { value: "admin", label: "Admin" },
] as const;

type Props = {
  userId: number;
  currentRole: string;
  disabled: boolean;
  userName: string;
  canAssignAdmin: boolean;
};

export default function RoleSelect({ userId, currentRole, disabled, userName, canAssignAdmin }: Props) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(currentRole);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleConfirm() {
    startTransition(async () => {
      try {
        await changeUserRole(userId, selected);
        setError(null);
        setOpen(false);
      } catch {
        setError("Si è verificato un errore. Riprova.");
      }
    });
  }

  return (
    <>
      <button
        disabled={disabled}
        onClick={() => setOpen(true)}
        className="admin-action normal-case tracking-normal"
      >
        Modifica ruolo
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-display text-xl font-light text-ink">
              Modifica ruolo
            </h2>
            <p className="mt-1 text-sm text-muted">
              Stai modificando il ruolo di <strong>{userName}</strong>.
            </p>

            <select
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              className="mt-4 w-full rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm text-ink outline-none focus:border-accent"
            >
              {currentRole === "recruiter" && (
                <option value="recruiter" disabled>
                  Recruiter
                </option>
              )}
              {ROLES.filter((role) => canAssignAdmin || role.value !== "admin").map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>

            {error && (
              <p className="mt-3 text-xs text-red-600">{error}</p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => { setError(null); setOpen(false); setSelected(currentRole); }}
                className="rounded-full border border-ink/20 px-4 py-1.5 text-sm text-ink transition-colors hover:border-ink"
              >
                Annulla
              </button>
              <button
                onClick={handleConfirm}
                disabled={isPending || selected === currentRole}
                className="rounded-full bg-accent px-4 py-1.5 text-sm text-paper transition-colors hover:bg-accent/80 disabled:opacity-40"
              >
                {isPending ? "Salvataggio…" : "Salva"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
