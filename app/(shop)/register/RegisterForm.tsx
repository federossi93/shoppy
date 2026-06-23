"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { register } from "@/app/actions/auth";

export default function RegisterForm() {
  const [state, formAction, pending] = useActionState(register, undefined);

  const firstNameRef = useRef<HTMLInputElement>(null);
  const lastNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);

  // valori CONTROLLATI degli input
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [terms, setTerms] = useState(false);

  // quando arriva un nuovo risultato: svuota SOLO i campi con errore
  const [prevState, setPrevState] = useState(state);
  if (state !== prevState) {
    setPrevState(state);
    if (state?.errors?.firstName) setFirstName("");
    if (state?.errors?.lastName) setLastName("");
    if (state?.errors?.email) setEmail("");
    if (state?.errors?.password) setPassword("");
    if (state?.errors?.confirmPassword) setConfirmPassword("");
  }

  // focus sul primo campo sbagliato
  useEffect(() => {
    const e = state?.errors;
    if (!e) return;
    if (e.firstName) firstNameRef.current?.focus();
    else if (e.lastName) lastNameRef.current?.focus();
    else if (e.email) emailRef.current?.focus();
    else if (e.password) passwordRef.current?.focus();
    else if (e.confirmPassword) confirmPasswordRef.current?.focus();
  }, [state]);

  // gli errori si mostrano finché il campo non viene corretto
  const firstNameError = firstName ? undefined : state?.errors?.firstName;
  const lastNameError = lastName ? undefined : state?.errors?.lastName;
  const emailError = email ? undefined : state?.errors?.email;
  const passwordError = password ? undefined : state?.errors?.password;
  const confirmPasswordError = confirmPassword
    ? undefined
    : state?.errors?.confirmPassword;
  const termsError = terms ? undefined : state?.errors?.terms;

  return (
    <form action={formAction} className="space-y-5">
      {/* nome + cognome */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="firstName"
            className="block text-[11px] uppercase tracking-[0.2em] text-muted"
          >
            Nome
          </label>
          <input
            ref={firstNameRef}
            id="firstName"
            type="text"
            name="firstName"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="Mario"
            className="w-full border-b border-ink/15 bg-transparent pb-2 text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-accent"
          />
          {firstNameError && (
            <p className="text-xs text-accent">{firstNameError[0]}</p>
          )}
        </div>

        <div className="space-y-2">
          <label
            htmlFor="lastName"
            className="block text-[11px] uppercase tracking-[0.2em] text-muted"
          >
            Cognome
          </label>
          <input
            ref={lastNameRef}
            id="lastName"
            type="text"
            name="lastName"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Rossi"
            className="w-full border-b border-ink/15 bg-transparent pb-2 text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-accent"
          />
          {lastNameError && (
            <p className="text-xs text-accent">{lastNameError[0]}</p>
          )}
        </div>
      </div>

      {/* email */}
      <div className="space-y-2">
        <label
          htmlFor="email"
          className="block text-[11px] uppercase tracking-[0.2em] text-muted"
        >
          Email
        </label>
        <input
          ref={emailRef}
          id="email"
          type="text"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nome@email.com"
          className="w-full border-b border-ink/15 bg-transparent pb-2 text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-accent"
        />
        {emailError && <p className="text-xs text-accent">{emailError[0]}</p>}
      </div>

      {/* password */}
      <div className="space-y-2">
        <label
          htmlFor="password"
          className="block text-[11px] uppercase tracking-[0.2em] text-muted"
        >
          Password
        </label>
        <input
          ref={passwordRef}
          id="password"
          type="password"
          name="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full border-b border-ink/15 bg-transparent pb-2 text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-accent"
        />
        {passwordError && (
          <p className="text-xs text-accent">{passwordError[0]}</p>
        )}
      </div>

      {/* conferma password */}
      <div className="space-y-2">
        <label
          htmlFor="confirmPassword"
          className="block text-[11px] uppercase tracking-[0.2em] text-muted"
        >
          Conferma password
        </label>
        <input
          ref={confirmPasswordRef}
          id="confirmPassword"
          type="password"
          name="confirmPassword"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full border-b border-ink/15 bg-transparent pb-2 text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-accent"
        />
        {confirmPasswordError && (
          <p className="text-xs text-accent">{confirmPasswordError[0]}</p>
        )}
      </div>

      {/* termini & privacy */}
      <div className="space-y-2">
        <label className="flex items-start gap-3 text-sm leading-relaxed text-muted">
          <input
            type="checkbox"
            name="terms"
            checked={terms}
            onChange={(e) => setTerms(e.target.checked)}
            className="mt-1 h-4 w-4 shrink-0 accent-accent"
          />
          <span>
            Accetto i{" "}
            <Link
              href="/termini"
              className="text-ink underline decoration-accent decoration-2 underline-offset-2 transition-colors hover:text-accent"
            >
              Termini
            </Link>{" "}
            e la{" "}
            <Link
              href="/privacy"
              className="text-ink underline decoration-accent decoration-2 underline-offset-2 transition-colors hover:text-accent"
            >
              Privacy
            </Link>
          </span>
        </label>
        {termsError && <p className="text-xs text-accent">{termsError[0]}</p>}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="group flex w-full items-center justify-center gap-2 rounded-full bg-accent py-3.5 text-sm font-medium tracking-wide text-paper transition-colors hover:bg-ink disabled:opacity-60"
      >
        {pending ? "Creazione…" : "Crea account"}
        <span className="transition-transform group-hover:translate-x-1">→</span>
      </button>
    </form>
  );
}
