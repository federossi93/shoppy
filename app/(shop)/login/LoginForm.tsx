"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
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
      <div className="rounded-xl border border-ink/10 bg-sand/60 p-4 text-sm text-ink">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
          Account demo · prova il backoffice
        </p>
        <p className="mt-2">
          Email: <span className="font-medium">test@test.com</span>
        </p>
        <p>
          Password: <span className="font-medium">Test123!</span>
        </p>
        <button
          type="button"
          onClick={() => {
            setEmail("test@test.com");
            setPassword("Test123!");
          }}
          className="mt-3 text-xs text-accent underline-offset-4 hover:underline"
        >
          Compila i campi
        </button>
      </div>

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
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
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
