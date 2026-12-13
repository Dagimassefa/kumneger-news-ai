import { EditorialShell } from "@/components/editorial/editorial-shell";
import { getEditorialAnalyticsDashboard } from "@/lib/editorial-analytics-api";
import { requireEditorialSession } from "@/lib/editorial-session";

export default async function EditorialAnalyticsPage() {
  const session = await requireEditorialSession();
  if (session.role === "writer") {
    return <EditorialShell eyebrow="Analytics" title="Access unavailable" currentPath="/editorial/analytics" user={session}><p role="alert" className="border border-gray-200 bg-white p-5 text-sm text-gray-700">Your editorial role does not have access to this page.</p></EditorialShell>;
  }
  const { data, isFallback } = await getEditorialAnalyticsDashboard();

  const kpis = data?.kpis ?? {
    distinctReaders: 0,
    activeSubscriptions: 0,
    successfulPayments: 0,
    conversionRate: 0,
    churnRate: 0,
    recommendationCtr: 0
  };

  return (
    <EditorialShell
      eyebrow="Analytics"
      title="Conversion, engagement, and content performance in one view."
      currentPath="/editorial/analytics"
      user={session}
    >
      {isFallback ? (
        <div className="mb-6 rounded-3xl border border-[var(--color-gold)]/25 bg-[rgba(228,182,77,0.08)] px-5 py-4 text-sm text-[var(--color-mist)]">
          Analytics data is unavailable right now. Make sure the API is running and your editorial session is valid.
        </div>
      ) : null}

      {!isFallback && data ? <>
      <section className="grid gap-6 lg:grid-cols-3">
        <article className="rounded-[1.75rem] border border-white/10 bg-[var(--color-panel)] p-6">
          <p className="text-sm text-[var(--color-mist)]">Free-to-paid conversion</p>
          <p className="mt-4 text-4xl font-semibold">{kpis.conversionRate}%</p>
          <p className="mt-3 text-sm text-[var(--color-gold-soft)]">
            Based on successful payments versus distinct monthly readers
          </p>
        </article>

        <article className="rounded-[1.75rem] border border-white/10 bg-[var(--color-panel)] p-6">
          <p className="text-sm text-[var(--color-mist)]">Subscriber churn</p>
          <p className="mt-4 text-4xl font-semibold">{kpis.churnRate}%</p>
          <p className="mt-3 text-sm text-[var(--color-gold-soft)]">
            Canceled and expired subscriptions as a share of recorded subscriptions
          </p>
        </article>

        <article className="rounded-[1.75rem] border border-white/10 bg-[var(--color-panel)] p-6">
          <p className="text-sm text-[var(--color-mist)]">Recommendation CTR</p>
          <p className="mt-4 text-4xl font-semibold">{kpis.recommendationCtr}%</p>
          <p className="mt-3 text-sm text-[var(--color-gold-soft)]">
            Clicks divided by recommendation impressions
          </p>
        </article>
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[2rem] border border-white/10 bg-[var(--color-panel)] p-6">
          <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">
            Top-performing content
          </p>
          <div className="mt-5 space-y-4">
            {(data?.topContent ?? []).map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-white/8 bg-black/20 p-4"
              >
                <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                  {item.category} · {item.access.replaceAll("_", " ")} · {item.reads} reads
                </p>
                <h2 className="mt-2 text-xl font-medium leading-tight">{item.headline}</h2>
                <p className="mt-2 text-sm text-[var(--color-mist)]">{item.authorName}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <section className="rounded-[2rem] border border-[var(--color-gold)]/20 bg-[linear-gradient(180deg,rgba(228,182,77,0.12),rgba(23,29,37,0.95))] p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">
              Revenue snapshot
            </p>
            <p className="mt-4 text-3xl font-semibold">
              {data?.revenue.grossEarningsEtb ?? "0.00"} ETB
            </p>
            <p className="mt-3 text-sm text-[var(--color-mist)]">
              {data?.revenue.successfulPayments ?? 0} successful payments recorded
            </p>
          </section>

          <section className="rounded-[2rem] border border-white/10 bg-[var(--color-panel)] p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">
              Reliability
            </p>
            <p className="mt-4 text-2xl font-semibold">
              {data?.uptime.appHealth ?? "unknown"}
            </p>
            <p className="mt-3 text-sm leading-7 text-[var(--color-mist)]">
              {data?.uptime.note ??
                "Monitoring data will appear here once the analytics API is connected."}
            </p>
          </section>
        </div>
      </section>
      </> : null}
    </EditorialShell>
  );
}
