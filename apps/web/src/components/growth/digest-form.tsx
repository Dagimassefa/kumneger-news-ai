"use client";

import { useActionState } from "react";

export function DigestForm({
  action,
  defaultOptIn,
  defaultFrequency
}: {
  action: (
    state: { error?: string; success?: string },
    formData: FormData
  ) => Promise<{ error?: string; success?: string }>;
  defaultOptIn: boolean;
  defaultFrequency: "daily" | "weekly";
}) {
  const [state, formAction, isPending] = useActionState(action, {});

  return (
    <form action={formAction} className="space-y-4">
      <div className="flex items-center gap-3">
        <input
          id="digestOptIn"
          name="digestOptIn"
          type="checkbox"
          value="true"
          defaultChecked={defaultOptIn}
          className="h-4 w-4"
        />
        <label htmlFor="digestOptIn" className="text-sm text-[var(--color-mist)]">
          Send me subscriber digests
        </label>
      </div>

      <div>
        <label className="mb-2 block text-sm text-[var(--color-mist)]" htmlFor="digestFrequency">
          Frequency
        </label>
        <select
          id="digestFrequency"
          name="digestFrequency"
          defaultValue={defaultFrequency}
          className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-base text-white"
        >
          <option value="weekly">Weekly</option>
          <option value="daily">Daily</option>
        </select>
      </div>

      {state.error ? (
        <div className="rounded-2xl border border-[var(--color-rust)]/30 bg-[rgba(179,92,58,0.12)] px-4 py-3 text-sm text-[var(--color-rust-soft)]">
          {state.error}
        </div>
      ) : null}

      {state.success ? (
        <div className="rounded-2xl border border-[rgba(74,140,108,0.35)] bg-[rgba(74,140,108,0.12)] px-4 py-3 text-sm text-[var(--color-mint)]">
          {state.success}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-full bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink)]"
      >
        {isPending ? "Saving..." : "Save preferences"}
      </button>
    </form>
  );
}
