"use client";

import { useActionState } from "react";
import { login } from "@/app/actions/auth";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, undefined);

  return (
    <form action={formAction} className="space-y-7">
      <div className="space-y-2">
        <label
          htmlFor="email"
          className="block text-[11px] uppercase tracking-[0.2em] text-muted"
        >
          Email
        </label>
        <input
          id="email"
          type="email"
          name="email"
          required
          placeholder="nome@email.com"
          className="w-full border-b border-ink/15 bg-transparent pb-2 text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-accent"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="password"
          className="block text-[11px] uppercase tracking-[0.2em] text-muted"
        >
          Password
        </label>
        <input
          id="password"
          type="password"
          name="password"
          required
          placeholder="••••••••"
          className="w-full border-b border-ink/15 bg-transparent pb-2 text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-accent"
        />
      </div>

      {state?.error && <p className="text-sm text-accent">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="group flex w-full items-center justify-center gap-2 rounded-full bg-accent py-3.5 text-sm font-medium tracking-wide text-paper transition-colors hover:bg-ink disabled:opacity-60"
      >
        {pending ? "Accesso…" : "Accedi"}
        <span className="transition-transform group-hover:translate-x-1">→</span>
      </button>
    </form>
  );
}
