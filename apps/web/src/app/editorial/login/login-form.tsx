"use client";

import { useActionState, useEffect, useState } from "react";
import { loginEditorialUser } from "./actions";

const initialState = {
  error: undefined as string | undefined
};

export function LoginForm() {
  const [isMounted, setIsMounted] = useState(false);
  const [state, formAction, isPending] = useActionState(loginEditorialUser, initialState);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className="mt-8 space-y-5" suppressHydrationWarning>
        <div>
          <div className="mb-2 h-5 w-16 rounded bg-white/5" />
          <div className="h-[3.25rem] rounded-2xl border border-white/10 bg-black/20" />
        </div>
        <div>
          <div className="mb-2 h-5 w-24 rounded bg-white/5" />
          <div className="h-[3.25rem] rounded-2xl border border-white/10 bg-black/20" />
        </div>
        <div className="h-11 w-40 rounded-full bg-[var(--color-gold)]/60" />
      </div>
    );
  }

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <div>
        <label className="mb-2 block text-sm text-[var(--color-mist)]" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-base text-white outline-none transition focus:border-[var(--color-gold)]"
          placeholder="editor@kumnegermedia.com"
          required
        />
      </div>

      <div>
        <label className="mb-2 block text-sm text-[var(--color-mist)]" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-base text-white outline-none transition focus:border-[var(--color-gold)]"
          placeholder="Enter your password"
          required
        />
      </div>

      {state.error ? (
        <div className="rounded-2xl border border-[var(--color-rust)]/30 bg-[rgba(179,92,58,0.12)] px-4 py-3 text-sm text-[var(--color-rust-soft)]">
          {state.error}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex rounded-full bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-gold-soft)] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Signing in..." : "Sign in to editorial"}
      </button>
    </form>
  );
}
