import { EditorialShell } from "@/components/editorial/editorial-shell";
import { getBillingSubscriptions } from "@/lib/billing/billing-api";
import { requireEditorialSession } from "@/lib/editorial-session";
import { overrideSubscriptionStatus } from "./actions";

export default async function EditorialBillingPage({
  searchParams
}: {
  searchParams?: Promise<{ updated?: string; error?: string }>;
}) {
  const session = await requireEditorialSession();
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const { data: subscriptions, isFallback } = await getBillingSubscriptions();

  return (
    <EditorialShell
      eyebrow="Billing"
      title="Manage subscriptions and manual overrides."
      summary="This admin screen fronts the protected billing management APIs for listing subscriptions and applying overrides."
      currentPath="/editorial/billing"
      user={session}
    >
      {resolvedSearchParams?.updated === "1" ? (
        <div className="mb-6 rounded-[1.5rem] border border-emerald-400/25 bg-emerald-300/10 px-5 py-4 text-sm text-[var(--color-paper)]">
          Subscription updated successfully.
        </div>
      ) : null}

      {resolvedSearchParams?.error ? (
        <div className="mb-6 rounded-[1.5rem] border border-amber-400/25 bg-amber-300/10 px-5 py-4 text-sm text-[var(--color-paper)]">
          The subscription override could not be completed.
        </div>
      ) : null}

      {isFallback ? (
        <div className="mb-6 rounded-[1.5rem] border border-[var(--color-gold)]/25 bg-[rgba(228,182,77,0.08)] px-5 py-4 text-sm text-[var(--color-mist)]">
          Billing management data is not reachable right now, so this panel cannot show live subscriptions.
        </div>
      ) : null}

      <section className="space-y-4">
        {subscriptions.map((subscription) => (
          <article
            key={subscription.id}
            className="rounded-[1.75rem] border border-white/10 bg-[var(--color-panel)] p-6"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                  {subscription.plan.name}
                </p>
                <h2 className="mt-2 text-2xl font-semibold">
                  {subscription.readerName || subscription.readerEmail}
                </h2>
                <p className="mt-2 text-sm text-[var(--color-mist)]">
                  {subscription.readerEmail}
                </p>
                <div className="mt-4 flex flex-wrap gap-3 text-sm text-[var(--color-mist)]">
                  <span className="rounded-full border border-white/10 px-4 py-2">
                    {subscription.status}
                  </span>
                  <span className="rounded-full border border-white/10 px-4 py-2">
                    {subscription.plan.interval}
                  </span>
                  <span className="rounded-full border border-white/10 px-4 py-2">
                    Digest: {subscription.digestFrequency}
                  </span>
                </div>
              </div>

              <form action={overrideSubscriptionStatus} className="w-full max-w-md space-y-3">
                <input type="hidden" name="subscriptionId" value={subscription.id} />
                <select
                  name="status"
                  defaultValue={subscription.status}
                  className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
                >
                  <option value="pending">Pending</option>
                  <option value="active">Active</option>
                  <option value="expired">Expired</option>
                  <option value="canceled">Canceled</option>
                </select>
                <textarea
                  name="notes"
                  rows={3}
                  defaultValue={subscription.notes ?? ""}
                  placeholder="Override notes"
                  className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-gold-soft)]"
                >
                  Save override
                </button>
              </form>
            </div>
          </article>
        ))}
      </section>
    </EditorialShell>
  );
}
