export function PaywallCard({
  message,
  used,
  quota,
  remaining
}: {
  message: string;
  used: number;
  quota: number;
  remaining: number;
}) {
  return (
    <aside className="rounded-[2rem] border border-[var(--color-gold)]/25 bg-[linear-gradient(180deg,rgba(228,182,77,0.14),rgba(23,29,37,0.96))] p-6 lg:p-8">
      <p className="text-sm uppercase tracking-[0.3em] text-[var(--color-gold)]">
        Reader Access
      </p>
      <h2 className="mt-4 text-3xl font-semibold">Continue with a digital membership</h2>
      <p className="mt-4 text-sm leading-7 text-[var(--color-mist)]">{message}</p>

      <div className="mt-6 rounded-3xl border border-white/10 bg-black/20 p-5">
        <p className="text-sm text-[var(--color-mist)]">Monthly premium sample</p>
        <div className="mt-3 flex items-end gap-3">
          <span className="text-4xl font-semibold">{used}</span>
          <span className="pb-1 text-sm text-[var(--color-mist)]">of {quota} used</span>
        </div>
        <p className="mt-3 text-sm text-[var(--color-gold-soft)]">
          {remaining > 0
            ? `${remaining} premium reads still available this month.`
            : "Your free premium reads are exhausted for this month."}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href="/subscribe"
          className="rounded-full bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-gold-soft)]"
        >
          Subscribe now
        </a>
        <a
          href="/#subscription"
          className="rounded-full border border-white/15 px-5 py-3 text-sm font-medium text-white transition hover:border-white/35 hover:bg-white/5"
        >
          View member benefits
        </a>
      </div>
    </aside>
  );
}
