"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { login } from "@/app/actions/auth";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, undefined);

  // input controllati (come RegisterForm)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const passwordRef = useRef<HTMLInputElement>(null);

  // a ogni nuovo errore: svuota la password, mantieni l'email
  const [prevState, setPrevState] = useState(state);
  if (state !== prevState) {
    setPrevState(state);
    if (state?.error) setPassword("");
  }

  // su errore: focus sul campo password
  useEffect(() => {
    if (state?.error) passwordRef.current?.focus();
  }, [state]);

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
          value={email}
          onChange={(e) => setEmail(e.target.value)}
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
        <div className="relative">
          <input
            ref={passwordRef}
            id="password"
            type={showPassword ? "text" : "password"}
            name="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full border-b border-ink/15 bg-transparent pb-2 pr-9 text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-accent"
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? "Nascondi password" : "Mostra password"}
            className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-muted transition-colors hover:text-accent"
          >
            {showPassword ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                <line x1="2" y1="2" x2="22" y2="22" />
              </svg>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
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
