"use client";

import { useActionState } from "react";
import { readerLogin } from "@/app/account/login/actions";

const initialState = {
  error: undefined as string | undefined
};

export function ReaderLoginForm({ redirectTo }: { redirectTo: string }) {
  const [state, formAction, isPending] = useActionState(readerLogin, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="redirectTo" value={redirectTo} />

      <div>
        <label className="mb-2 block text-sm text-[var(--color-ink-muted)]" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="w-full rounded-2xl border border-[var(--color-line)] bg-white/70 px-4 py-3 text-base text-[var(--color-ink)] outline-none transition focus:border-[var(--color-accent)]"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm text-[var(--color-ink-muted)]" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={8}
          className="w-full rounded-2xl border border-[var(--color-line)] bg-white/70 px-4 py-3 text-base text-[var(--color-ink)] outline-none transition focus:border-[var(--color-accent)]"
        />
      </div>

      {state.error ? (
        <div role="alert" className="rounded-2xl border border-[rgba(161,76,47,0.25)] bg-[var(--color-warning-soft)] px-4 py-3 text-sm text-[var(--color-accent)]">
          {state.error}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex rounded-full bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--color-accent-strong)] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
