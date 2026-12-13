import { EditorialShell } from "@/components/editorial/editorial-shell";
import { StatusBadge } from "@/components/editorial/status-badge";
import { getBillingSubscriptionDetail, getReaderDisplayName } from "@/lib/billing/billing-api";
import { requireEditorialSession } from "@/lib/editorial-session";
import { overrideSubscriptionStatus } from "../actions";

const STATUS_OPTIONS = ["pending", "active", "past_due", "expired", "canceled"] as const;

function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleString() : "Not set";
}

export default async function EditorialBillingDetailPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ updated?: string; error?: string }>;
}) {
  const session = await requireEditorialSession();
  if (session.role !== "admin" && session.role !== "managing_editor") {
    return <EditorialShell eyebrow="Billing" title="Access unavailable" currentPath="/editorial/billing" user={session}><p role="alert" className="border border-gray-200 bg-white p-5 text-sm text-gray-700">Your editorial role does not have access to this page.</p></EditorialShell>;
  }
  const { id } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const { data } = await getBillingSubscriptionDetail(id);
  const returnPath = `/editorial/billing/${id}`;

  return (
    <EditorialShell
      eyebrow="Billing"
      title="Subscription details"
      summary="Full subscription record, payment history, and manual override controls."
      currentPath="/editorial/billing"
      user={session}
    >
      <a
        href="/editorial/billing"
        className="mb-6 inline-flex text-sm font-medium text-[var(--color-gold-soft)] transition hover:text-[var(--color-gold)]"
      >
        &larr; Back to all subscriptions
      </a>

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

      {!data ? (
        <div className="rounded-[1.75rem] border border-[var(--color-gold)]/25 bg-[rgba(228,182,77,0.08)] p-6 text-sm text-[var(--color-mist)]">
          Billing management data is not reachable right now.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <article className="rounded-[1.75rem] border border-white/10 bg-[var(--color-panel)] p-6">
              <p className="text-sm uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                {data.subscription.plan.name}
              </p>
              <h2 className="mt-2 text-2xl font-semibold">
                {getReaderDisplayName(data.subscription) || data.subscription.readerEmail}
              </h2>
              <p className="mt-1 text-sm text-[var(--color-mist)]">{data.subscription.readerEmail}</p>
              {data.subscription.readerPhone ? (
                <p className="text-sm text-[var(--color-mist)]">{data.subscription.readerPhone}</p>
              ) : null}

              <div className="mt-4 flex flex-wrap gap-3">
                <StatusBadge tone={data.subscription.status as (typeof STATUS_OPTIONS)[number]}>
                  {data.subscription.status.replaceAll("_", " ")}
                </StatusBadge>
                <span className="rounded-full border border-white/10 px-4 py-2 text-sm text-[var(--color-mist)]">
                  {data.subscription.plan.interval}
                </span>
                <span className="rounded-full border border-white/10 px-4 py-2 text-sm text-[var(--color-mist)]">
                  Digest: {data.subscription.digestOptIn ? data.subscription.digestFrequency : "off"}
                </span>
              </div>

              <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <dt className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                    Transaction ref
                  </dt>
                  <dd className="mt-2 text-sm text-white">{data.subscription.txRef}</dd>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <dt className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                    Chapa reference
                  </dt>
                  <dd className="mt-2 text-sm text-white">{data.subscription.chapaReference ?? "None"}</dd>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <dt className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                    Starts at
                  </dt>
                  <dd className="mt-2 text-sm text-white">{formatDate(data.subscription.startsAt)}</dd>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <dt className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                    Expires at
                  </dt>
                  <dd className="mt-2 text-sm text-white">{formatDate(data.subscription.expiresAt)}</dd>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <dt className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                    Last payment
                  </dt>
                  <dd className="mt-2 text-sm text-white">{formatDate(data.subscription.lastPaymentAt)}</dd>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <dt className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                    Referral code used
                  </dt>
                  <dd className="mt-2 text-sm text-white">{data.subscription.referredByCode ?? "None"}</dd>
                </div>
              </dl>

              {data.subscription.notes ? (
                <div className="mt-6 rounded-2xl border border-white/10 bg-black/20 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">Notes</p>
                  <p className="mt-2 text-sm text-white">{data.subscription.notes}</p>
                </div>
              ) : null}
            </article>

            <article className="rounded-[1.75rem] border border-white/10 bg-[var(--color-panel)] p-6">
              <h3 className="text-lg font-semibold text-[var(--color-paper)]">Payment history</h3>

              {data.transactions.length === 0 ? (
                <p className="mt-3 text-sm text-[var(--color-mist)]">No transactions recorded yet.</p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-xs uppercase tracking-[0.15em] text-[var(--color-mist)]">
                        <th className="py-2 pr-4 font-medium">Tx ref</th>
                        <th className="py-2 pr-4 font-medium">Amount</th>
                        <th className="py-2 pr-4 font-medium">Status</th>
                        <th className="py-2 font-medium">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.transactions.map((transaction) => (
                        <tr key={transaction.id} className="border-b border-white/5 last:border-none">
                          <td className="py-3 pr-4 text-[var(--color-paper)]">{transaction.txRef}</td>
                          <td className="py-3 pr-4 text-[var(--color-mist)]">
                            {transaction.amount} {transaction.currency}
                          </td>
                          <td className="py-3 pr-4 capitalize text-[var(--color-mist)]">
                            {transaction.status}
                          </td>
                          <td className="py-3 text-[var(--color-mist)]">
                            {new Date(transaction.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </article>
          </div>

          <article className="h-fit rounded-[1.75rem] border border-white/10 bg-[var(--color-panel)] p-6">
            <h3 className="text-lg font-semibold text-[var(--color-paper)]">Manual override</h3>
            <p className="mt-2 text-sm text-[var(--color-mist)]">
              Change this subscription&apos;s status directly, bypassing Chapa verification.
            </p>

            <form action={overrideSubscriptionStatus} className="mt-6 space-y-3">
              <input type="hidden" name="subscriptionId" value={data.subscription.id} />
              <input type="hidden" name="returnPath" value={returnPath} />
              <select
                name="status"
                defaultValue={data.subscription.status}
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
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
              <textarea
                name="notes"
                rows={4}
                defaultValue={data.subscription.notes ?? ""}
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
          </article>
        </div>
      )}
    </EditorialShell>
  );
}
