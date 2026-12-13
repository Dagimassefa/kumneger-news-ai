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
        <label htmlFor="digestOptIn" className="text-sm text-[var(--color-ink-muted)]">
          Send me subscriber digests
        </label>
      </div>

      <div>
        <label className="mb-2 block text-sm text-[var(--color-ink-muted)]" htmlFor="digestFrequency">
          Frequency
        </label>
        <select
          id="digestFrequency"
          name="digestFrequency"
          defaultValue={defaultFrequency}
          className="w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-base text-gray-900"
        >
          <option value="weekly">Weekly</option>
          <option value="daily">Daily</option>
        </select>
      </div>

      {state.error ? (
        <div role="alert" className="rounded-2xl border border-[var(--color-rust)]/30 bg-[rgba(179,92,58,0.12)] px-4 py-3 text-sm text-red-800">
          {state.error}
        </div>
      ) : null}

      {state.success ? (
        <div role="status" className="rounded-2xl border border-[rgba(74,140,108,0.35)] bg-[rgba(74,140,108,0.12)] px-4 py-3 text-sm text-green-800">
          {state.success}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-md bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold text-white"
      >
        {isPending ? "Saving..." : "Save preferences"}
      </button>
    </form>
  );
}
