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
    <aside className="rounded-[2rem] border border-[var(--color-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.85),rgba(238,230,217,0.96))] p-6 shadow-[var(--shadow-soft)] lg:p-8">
      <p className="text-sm uppercase tracking-[0.3em] text-[var(--color-accent)]">
        Reader Access
      </p>
      <h2 className="display-font mt-4 text-4xl leading-tight text-[var(--color-ink)]">
        Continue with a digital membership
      </h2>
      <p className="mt-4 text-sm leading-7 text-[var(--color-ink-muted)]">{message}</p>

      <div className="mt-6 rounded-3xl border border-[var(--color-line)] bg-white/70 p-5">
        <p className="text-sm text-[var(--color-ink-muted)]">Monthly premium sample</p>
        <div className="mt-3 flex items-end gap-3">
          <span className="display-font text-5xl leading-none text-[var(--color-ink)]">{used}</span>
          <span className="pb-1 text-sm text-[var(--color-ink-soft)]">of {quota} used</span>
        </div>
        <p className="mt-3 text-sm text-[var(--color-accent)]">
          {remaining > 0
            ? `${remaining} premium reads still available this month.`
            : "Your free premium reads are exhausted for this month."}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href="/subscribe"
          className="rounded-full bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--color-accent-strong)]"
        >
          Subscribe now
        </a>
        <a
          href="/#subscription"
          className="rounded-full border border-[var(--color-line-strong)] px-5 py-3 text-sm font-semibold text-[var(--color-ink)] transition hover:bg-white"
        >
          View member benefits
        </a>
      </div>
    </aside>
  );
}
