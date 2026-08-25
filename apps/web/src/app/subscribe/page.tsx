import { PublicSiteShell } from "@/components/reader/public-site-shell";
import { SubscribeForm } from "@/components/billing/subscribe-form";
import { getBillingPlans } from "@/lib/billing/billing-api";

const fallbackPlans = [
  {
    id: "monthly",
    code: "digital-monthly",
    name: "Digital Monthly",
    interval: "monthly" as const,
    price: "299.00",
    currency: "ETB",
    features: [
      "Unlimited premium stories",
      "Subscriber-only analysis",
      "Priority editorial updates"
    ],
    isActive: true
  },
  {
    id: "annual",
    code: "digital-annual",
    name: "Digital Annual",
    interval: "annual" as const,
    price: "2990.00",
    currency: "ETB",
    features: [
      "Unlimited premium stories",
      "Annual savings",
      "Priority editorial updates"
    ],
    isActive: true
  }
];

export default async function SubscribePage() {
  const { data: livePlans, isFallback } = await getBillingPlans();
  const plans = livePlans.length > 0 ? livePlans : fallbackPlans;

  return (
    <PublicSiteShell>
      <main className="mx-auto max-w-7xl px-6 pb-14 pt-10 lg:px-10 lg:pt-14">
        <header className="rounded-[2.25rem] border border-[var(--color-line)] bg-[linear-gradient(145deg,rgba(255,255,255,0.88),rgba(244,235,223,0.92))] p-8 shadow-[var(--shadow-strong)] lg:p-10">
          <p className="section-label">Kumneger Media Membership</p>
          <h1 className="display-font mt-4 max-w-3xl text-5xl leading-[0.98] text-[var(--color-ink)] lg:text-7xl">
            Start a subscriber-supported reading plan.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-[var(--color-ink-muted)]">
            Payments are routed through Chapa for mobile money and card support. We verify every
            payment before activating access.
          </p>
          {isFallback ? (
            <div className="mt-5 rounded-2xl border border-[var(--color-line)] bg-[var(--color-warning-soft)] px-4 py-3 text-sm text-[var(--color-ink-muted)]">
              Billing API is unavailable right now, so these plan values are preview defaults until
              the backend is up.
            </div>
          ) : null}
        </header>

        <section className="mt-10 grid gap-8 lg:grid-cols-[1fr_0.9fr]">
          <div className="grid gap-6">
            {plans.map((plan) => (
              <article
                key={plan.code}
                className="rounded-[1.75rem] border border-[var(--color-line)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-soft)]"
              >
                <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-accent)]">
                  {plan.interval}
                </p>
                <h2 className="display-font mt-3 text-3xl text-[var(--color-ink)]">{plan.name}</h2>
                <p className="mt-3 text-lg font-semibold text-[var(--color-accent)]">
                  {plan.price} {plan.currency}
                </p>
                <div className="mt-5 space-y-3 text-sm leading-6 text-[var(--color-ink-muted)]">
                  {(plan.features ?? []).map((feature) => (
                    <p key={feature}>{feature}</p>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <section className="rounded-[2rem] border border-[var(--color-gold)]/20 bg-[linear-gradient(180deg,rgba(83,66,27,0.92),rgba(23,29,37,0.97))] p-7 text-[var(--color-paper)] shadow-[var(--shadow-strong)] lg:p-8">
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">Checkout</p>
            <h2 className="mt-3 text-3xl font-semibold">Reader subscription details</h2>
            <p className="mt-4 text-sm leading-7 text-[var(--color-mist)]">
              After this step, you will be redirected to Chapa checkout. When payment completes, Kumneger verifies the transaction before activating your subscription. Referral codes are supported here too.
            </p>
            <div className="mt-8">
              <SubscribeForm plans={plans} />
            </div>
          </section>
        </section>
      </main>
    </PublicSiteShell>
  );
}
