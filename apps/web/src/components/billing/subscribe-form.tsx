"use client";

import { useActionState } from "react";
import type { BillingPlan } from "@/lib/billing/billing-api";
import { createCheckoutSession } from "@/app/subscribe/actions";

const initialState = {
  error: undefined as string | undefined
};

export function SubscribeForm({ plans }: { plans: BillingPlan[] }) {
  const [state, formAction, isPending] = useActionState(createCheckoutSession, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label className="mb-2 block text-sm text-[var(--color-mist)]" htmlFor="planCode">
          Membership plan
        </label>
        <select
          id="planCode"
          name="planCode"
          className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-base text-white outline-none transition focus:border-[var(--color-gold)]"
          defaultValue={plans[0]?.code}
        >
          {plans.map((plan) => (
            <option key={plan.code} value={plan.code}>
              {plan.name} · {plan.price} {plan.currency}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm text-[var(--color-mist)]" htmlFor="firstName">
            First name
          </label>
          <input
            id="firstName"
            name="firstName"
            className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-base text-white outline-none transition focus:border-[var(--color-gold)]"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-[var(--color-mist)]" htmlFor="lastName">
            Last name
          </label>
          <input
            id="lastName"
            name="lastName"
            className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-base text-white outline-none transition focus:border-[var(--color-gold)]"
          />
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm text-[var(--color-mist)]" htmlFor="referralCode">
          Referral code
        </label>
        <input
          id="referralCode"
          name="referralCode"
          className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-base text-white outline-none transition focus:border-[var(--color-gold)]"
          placeholder="Optional referral code"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm text-[var(--color-mist)]" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-base text-white outline-none transition focus:border-[var(--color-gold)]"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-[var(--color-mist)]" htmlFor="phoneNumber">
            Phone number
          </label>
          <input
            id="phoneNumber"
            name="phoneNumber"
            placeholder="09xxxxxxxx"
            className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-base text-white outline-none transition focus:border-[var(--color-gold)]"
          />
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm text-[var(--color-mist)]" htmlFor="password">
          Create a password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          minLength={8}
          className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-base text-white outline-none transition focus:border-[var(--color-gold)]"
          placeholder="At least 8 characters"
          required
        />
        <p className="mt-2 text-xs text-[var(--color-mist)]">
          You&apos;ll use this to sign in and read subscriber-only stories once your payment is confirmed.
        </p>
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
        {isPending ? "Redirecting to Chapa..." : "Continue to payment"}
      </button>
    </form>
  );
}
