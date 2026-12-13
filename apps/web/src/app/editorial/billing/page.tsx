import { StatusBadge } from "@/components/editorial/status-badge";
import { EditorialShell } from "@/components/editorial/editorial-shell";
import { getBillingSubscriptions, getReaderDisplayName } from "@/lib/billing/billing-api";
import { requireEditorialSession } from "@/lib/editorial-session";
import { overrideSubscriptionStatus } from "./actions";

const STATUS_OPTIONS = ["pending", "active", "past_due", "expired", "canceled"] as const;

export default async function EditorialBillingPage({
  searchParams
}: {
  searchParams?: Promise<{ updated?: string; error?: string }>;
}) {
  const session = await requireEditorialSession();
  if (session.role !== "admin" && session.role !== "managing_editor") {
    return <EditorialShell eyebrow="Billing" title="Access unavailable" currentPath="/editorial/billing" user={session}><p role="alert" className="border border-gray-200 bg-white p-5 text-sm text-gray-700">Your editorial role does not have access to this page.</p></EditorialShell>;
  }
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

      <section className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-[var(--color-panel)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-[0.15em] text-[var(--color-mist)]">
                <th className="px-6 py-4 font-medium">Reader</th>
                <th className="px-6 py-4 font-medium">Plan</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Digest</th>
                <th className="px-6 py-4 font-medium">Updated</th>
                <th className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {subscriptions.map((subscription) => (
                <tr key={subscription.id} className="border-b border-white/5 last:border-none">
                  <td className="px-6 py-4 align-top">
                    <p className="font-medium text-[var(--color-paper)]">
                      {getReaderDisplayName(subscription) || subscription.readerEmail}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-mist)]">{subscription.readerEmail}</p>
                  </td>
                  <td className="px-6 py-4 align-top">
                    <p className="text-[var(--color-paper)]">{subscription.plan.name}</p>
                    <p className="mt-1 text-xs capitalize text-[var(--color-mist)]">
                      {subscription.plan.interval}
                    </p>
                  </td>
                  <td className="px-6 py-4 align-top">
                    <StatusBadge tone={subscription.status as (typeof STATUS_OPTIONS)[number]}>
                      {subscription.status.replaceAll("_", " ")}
                    </StatusBadge>
                  </td>
                  <td className="px-6 py-4 align-top text-[var(--color-mist)]">
                    {subscription.digestOptIn ? subscription.digestFrequency : "Off"}
                  </td>
                  <td className="px-6 py-4 align-top text-[var(--color-mist)]">
                    {new Date(subscription.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 align-top">
                    <div className="flex flex-col gap-3">
                      <form action={overrideSubscriptionStatus} className="flex items-center gap-2">
                        <input type="hidden" name="subscriptionId" value={subscription.id} />
                        <input type="hidden" name="returnPath" value="/editorial/billing" />
                        <select
                          aria-label={`Status for ${subscription.readerEmail}`}
                          name="status"
                          defaultValue={subscription.status}
                          className="rounded-full border border-white/10 bg-black/20 px-3 py-2 text-xs text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
                        >
                          {STATUS_OPTIONS.map((option) => (
                            <option
                              key={option}
                              className="bg-[var(--color-panel)] text-[var(--color-paper)]"
                              value={option}
                            >
                              {option.replaceAll("_", " ")}
                            </option>
                          ))}
                        </select>
                        <button
                          type="submit"
                          className="rounded-full bg-[var(--color-gold)] px-3 py-2 text-xs font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-gold-soft)]"
                        >
                          Save
                        </button>
                      </form>
                      <a
                        href={`/editorial/billing/${subscription.id}`}
                        className="text-xs font-medium text-[var(--color-gold-soft)] transition hover:text-[var(--color-gold)]"
                      >
                        View details &rarr;
                      </a>
                    </div>
                  </td>
                </tr>
              ))}

              {subscriptions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-sm text-[var(--color-mist)]">
                    No subscriptions yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </EditorialShell>
  );
}
